// @vitest-environment node
import { describe, it, expect, vi, beforeEach } from "vitest";

const stripe = vi.hoisted(() => ({
  checkout: { sessions: { create: vi.fn(), retrieve: vi.fn(), expire: vi.fn() } },
}));
vi.mock("@/lib/server/stripe", () => ({ getStripe: () => stripe }));

const auth = vi.hoisted(() => ({ getUserFromRequest: vi.fn() }));
vi.mock("@/lib/server/supabaseAdmin", () => auth);

const db = vi.hoisted(() => ({
  findOpenCart: vi.fn(),
  getCartLines: vi.fn(),
  freezeCart: vi.fn(),
  attachSession: vi.fn(),
  reopenCart: vi.fn(),
}));
vi.mock("@/lib/server/orders", async (importOriginal) => ({
  ...(await importOriginal()), // buildOrder, OrderError et releaseStripeSession réels
  ...db,
}));

import { POST } from "./route";

const req = () => new Request("http://localhost:3000/api/checkout", { method: "POST" });
const user = { id: "u1", email: "fan@example.com" };
const lines = [{ quantite: 2, products: { id: 1, libelle: "T-shirt Ferrari", prix: "49.99" } }];

describe("POST /api/checkout", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    auth.getUserFromRequest.mockResolvedValue(user);
    db.findOpenCart.mockResolvedValue({ id: 7, statut: "en_cours", stripe_session_id: null });
    db.getCartLines.mockResolvedValue(lines);
    db.freezeCart.mockResolvedValue(true);
    stripe.checkout.sessions.create.mockResolvedValue({ id: "cs_1", url: "https://checkout.stripe.com/c/cs_1" });
  });

  it("refuse un visiteur non connecté (401)", async () => {
    auth.getUserFromRequest.mockResolvedValue(null);
    const res = await POST(req());
    expect(res.status).toBe(401);
    expect(stripe.checkout.sessions.create).not.toHaveBeenCalled();
  });

  it("fige le panier avec le total recalculé et renvoie l'URL Stripe", async () => {
    const res = await POST(req());
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ url: "https://checkout.stripe.com/c/cs_1" });
    expect(db.freezeCart).toHaveBeenCalledWith(7, 99.98);

    const params = stripe.checkout.sessions.create.mock.calls[0][0];
    expect(params.mode).toBe("payment");
    expect(params.metadata).toEqual({ cart_id: "7", user_id: "u1" });
    expect(params.line_items[0].price_data.unit_amount).toBe(4999);
    expect(params.success_url).toBe("http://localhost:3000/orders?paiement=succes");
    expect(db.attachSession).toHaveBeenCalledWith(7, "cs_1");
  });

  it("refuse un panier vide (422)", async () => {
    db.getCartLines.mockResolvedValue([]);
    const res = await POST(req());
    expect(res.status).toBe(422);
    expect(db.freezeCart).not.toHaveBeenCalled();
  });

  it("rouvre le panier si Stripe est indisponible (502)", async () => {
    stripe.checkout.sessions.create.mockRejectedValue(new Error("Stripe down"));
    vi.spyOn(console, "error").mockImplementation(() => {});
    const res = await POST(req());
    expect(res.status).toBe(502);
    expect(db.reopenCart).toHaveBeenCalledWith(7);
  });

  it("ne relance pas un paiement déjà abouti (409)", async () => {
    db.findOpenCart.mockResolvedValue({ id: 7, statut: "en_attente_paiement", stripe_session_id: "cs_old" });
    stripe.checkout.sessions.retrieve.mockResolvedValue({ status: "complete" });
    const res = await POST(req());
    expect(res.status).toBe(409);
    expect(stripe.checkout.sessions.create).not.toHaveBeenCalled();
  });

  it("expire l'ancienne session ouverte avant d'en créer une nouvelle", async () => {
    db.findOpenCart.mockResolvedValue({ id: 7, statut: "en_attente_paiement", stripe_session_id: "cs_old" });
    stripe.checkout.sessions.retrieve.mockResolvedValue({ status: "open" });
    const res = await POST(req());
    expect(res.status).toBe(200);
    expect(stripe.checkout.sessions.expire).toHaveBeenCalledWith("cs_old");
  });

  it("supporte deux paiements simultanés sur le même panier (session déjà fermée)", async () => {
    db.findOpenCart.mockResolvedValue({ id: 7, statut: "en_attente_paiement", stripe_session_id: "cs_old" });
    stripe.checkout.sessions.retrieve
      .mockResolvedValueOnce({ status: "open" }) // lue avant que l'autre requête la ferme
      .mockResolvedValueOnce({ status: "expired" }); // relue après le refus de Stripe
    stripe.checkout.sessions.expire.mockRejectedValue(new Error("Only Checkout Sessions with a status of open can be expired"));
    const res = await POST(req());
    expect(res.status).toBe(200);
    expect(stripe.checkout.sessions.create).toHaveBeenCalled();
  });
});
