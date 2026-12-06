// @vitest-environment node
import { describe, it, expect, vi, beforeEach } from "vitest";
import Stripe from "stripe";

const SECRET = "whsec_test_secret";
const stripe = new Stripe("sk_test_factice");

vi.mock("@/lib/server/stripe", () => ({ getStripe: () => stripe }));
const orders = vi.hoisted(() => ({
  getCartForSession: vi.fn(),
  getCartLines: vi.fn(),
  markPaid: vi.fn(),
  reopenCart: vi.fn(),
}));
vi.mock("@/lib/server/orders", async (importOriginal) => ({
  ...(await importOriginal()), // buildOrder réel
  ...orders,
}));

import { POST } from "./route";

function event(type, session) {
  return JSON.stringify({ id: "evt_1", object: "event", type, data: { object: session } });
}
function request(payload, { signed = true, secret = SECRET } = {}) {
  const headers = {};
  if (signed) {
    headers["stripe-signature"] = stripe.webhooks.generateTestHeaderString({ payload, secret });
  }
  return new Request("http://localhost/api/stripe/webhook", { method: "POST", body: payload, headers });
}
const paidSession = {
  id: "cs_test_1",
  metadata: { cart_id: "12" },
  payment_status: "paid",
  amount_total: 9998,
  currency: "eur",
  payment_intent: "pi_1",
};

describe("POST /api/stripe/webhook (F1T-108)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    process.env.STRIPE_WEBHOOK_SECRET = SECRET;
    vi.spyOn(console, "error").mockImplementation(() => {});
    // contenu actuel du panier : 2 × 49,99 € = 99,98 €
    orders.getCartLines.mockResolvedValue([
      { quantite: 2, products: { id: 1, libelle: "T-shirt Ferrari", prix: "49.99" } },
    ]);
  });

  it("refuse un appel sans signature (400)", async () => {
    const res = await POST(request(event("checkout.session.completed", paidSession), { signed: false }));
    expect(res.status).toBe(400);
    expect(orders.markPaid).not.toHaveBeenCalled();
  });

  it("refuse une fausse signature (400)", async () => {
    const res = await POST(
      request(event("checkout.session.completed", paidSession), { secret: "whsec_pirate" }),
    );
    expect(res.status).toBe(400);
    expect(orders.markPaid).not.toHaveBeenCalled();
  });

  it("passe la commande à payée si le montant correspond", async () => {
    orders.getCartForSession.mockResolvedValue({ id: 12, statut: "en_attente_paiement", total: "99.98" });
    const res = await POST(request(event("checkout.session.completed", paidSession)));
    expect(res.status).toBe(200);
    expect(orders.markPaid).toHaveBeenCalledWith(12, "cs_test_1", "pi_1");
  });

  it("ne marque pas payée une commande dont le montant ne correspond pas", async () => {
    orders.getCartForSession.mockResolvedValue({ id: 12, statut: "en_attente_paiement", total: "150.00" });
    const res = await POST(request(event("checkout.session.completed", paidSession)));
    expect(res.status).toBe(200);
    expect(orders.markPaid).not.toHaveBeenCalled();
  });

  it("ne marque pas payée une commande modifiée pendant le paiement", async () => {
    orders.getCartForSession.mockResolvedValue({ id: 12, statut: "en_attente_paiement", total: "99.98" });
    // le client a ajouté un 3e T-shirt dans un autre onglet pendant qu'il payait
    orders.getCartLines.mockResolvedValue([
      { quantite: 3, products: { id: 1, libelle: "T-shirt Ferrari", prix: "49.99" } },
    ]);
    const res = await POST(request(event("checkout.session.completed", paidSession)));
    expect(res.status).toBe(200);
    expect(orders.markPaid).not.toHaveBeenCalled();
  });

  it("ignore un événement déjà traité (webhook reçu deux fois)", async () => {
    orders.getCartForSession.mockResolvedValue({ id: 12, statut: "payee", total: "99.98" });
    await POST(request(event("checkout.session.completed", paidSession)));
    expect(orders.markPaid).not.toHaveBeenCalled();
  });

  it("rouvre le panier quand la session expire", async () => {
    const res = await POST(
      request(event("checkout.session.expired", { ...paidSession, payment_status: "unpaid" })),
    );
    expect(res.status).toBe(200);
    expect(orders.reopenCart).toHaveBeenCalledWith(12, "cs_test_1");
  });
});
