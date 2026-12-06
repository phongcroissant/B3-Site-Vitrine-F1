import { getStripe } from "@/lib/server/stripe";
import { getUserFromRequest } from "@/lib/server/supabaseAdmin";
import {
  OrderError,
  attachSession,
  buildOrder,
  findOpenCart,
  freezeCart,
  getCartLines,
  releaseStripeSession,
  reopenCart,
} from "@/lib/server/orders";

// POST /api/checkout : démarre le paiement du panier du client connecté.
// 1. identifie le client grâce à son jeton Supabase
// 2. relit le panier et les prix EN BASE, recalcule le total
// 3. fige le panier (en_attente_paiement)
// 4. crée la session Stripe Checkout et renvoie son URL
// Le statut "payee" n'est posé que par le webhook signé (/api/stripe/webhook).
export async function POST(request) {
  const user = await getUserFromRequest(request);
  if (!user) return json({ error: "Authentification requise" }, 401);

  const stripe = getStripe();
  let cart;

  try {
    cart = await findOpenCart(user.id);
    if (!cart) return json({ error: "Aucun panier en cours" }, 404);

    // Un paiement précédent n'a pas abouti (onglet fermé, retour arrière...)
    if (cart.statut === "en_attente_paiement") {
      const state = await releaseStripeSession(stripe, cart.stripe_session_id);
      if (state === "paid") {
        return json(
          { error: "Ce panier est déjà payé, la confirmation arrive." },
          409,
        );
      }
    }

    const order = buildOrder(await getCartLines(cart.id));

    if (!(await freezeCart(cart.id, order.total))) {
      return json({ error: "Le panier a changé, réessayez." }, 409);
    }

    const origin = new URL(request.url).origin;
    let session;
    try {
      session = await stripe.checkout.sessions.create({
        mode: "payment",
        line_items: order.lineItems,
        customer_email: user.email,
        client_reference_id: String(cart.id),
        metadata: { cart_id: String(cart.id), user_id: user.id },
        success_url: `${origin}/orders?paiement=succes`,
        cancel_url: `${origin}/shopCart?paiement=annule`,
        // 30 min : durée minimale acceptée par Stripe. Passé ce délai, le
        // webhook checkout.session.expired rouvre le panier.
        expires_at: Math.floor(Date.now() / 1000) + 30 * 60,
      });
    } catch (err) {
      await reopenCart(cart.id);
      console.error("[checkout] création de la session Stripe impossible", err);
      return json({ error: "Le paiement est indisponible, réessayez." }, 502);
    }

    await attachSession(cart.id, session.id);
    return json({ url: session.url });
  } catch (err) {
    if (err instanceof OrderError) return json({ error: err.message }, err.status);
    console.error("[checkout] erreur", err);
    return json({ error: "Erreur lors de la préparation du paiement" }, 500);
  }
}

function json(body, status = 200) {
  return Response.json(body, { status });
}
