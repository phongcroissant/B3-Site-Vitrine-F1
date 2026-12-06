import { getStripe } from "@/lib/server/stripe";
import { getUserFromRequest } from "@/lib/server/supabaseAdmin";
import {
  findOpenCart,
  releaseStripeSession,
  reopenCart,
} from "@/lib/server/orders";

// POST /api/checkout/cancel : le client revient de Stripe sans payer, ou
// clique sur "Annuler le paiement" dans son panier. Le panier redevient
// modifiable, sauf si Stripe indique que le paiement a en fait abouti.
export async function POST(request) {
  const user = await getUserFromRequest(request);
  if (!user) return Response.json({ error: "Authentification requise" }, { status: 401 });

  try {
    const cart = await findOpenCart(user.id);
    if (!cart || cart.statut !== "en_attente_paiement") {
      return Response.json({ reopened: false });
    }

    const state = await releaseStripeSession(getStripe(), cart.stripe_session_id);
    if (state === "paid") {
      return Response.json({ reopened: false, paid: true });
    }

    const reopened = await reopenCart(cart.id, cart.stripe_session_id);
    return Response.json({ reopened });
  } catch (err) {
    console.error("[checkout/cancel] erreur", err);
    return Response.json({ error: "Annulation impossible, réessayez." }, { status: 500 });
  }
}
