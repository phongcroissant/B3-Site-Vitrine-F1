import { getStripe } from "@/lib/server/stripe";
import {
  buildOrder,
  getCartForSession,
  getCartLines,
  markPaid,
  reopenCart,
} from "@/lib/server/orders";

// POST /api/stripe/webhook : seule porte qui fait passer une commande à "payee".
// F1T-108 : tout appel dont la signature Stripe est absente ou invalide est
// refusé (400) avant toute lecture du contenu.
export async function POST(request) {
  const signature = request.headers.get("stripe-signature");
  if (!signature || !process.env.STRIPE_WEBHOOK_SECRET) {
    return Response.json({ error: "Signature manquante" }, { status: 400 });
  }

  const stripe = getStripe();
  const payload = await request.text(); // corps brut : nécessaire à la vérification
  let event;
  try {
    event = stripe.webhooks.constructEvent(
      payload,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET,
    );
  } catch {
    return Response.json({ error: "Signature invalide" }, { status: 400 });
  }

  const session = event.data.object;
  const cartId = Number(session.metadata?.cart_id);

  try {
    switch (event.type) {
      case "checkout.session.completed":
      case "checkout.session.async_payment_succeeded": {
        if (session.payment_status !== "paid") break; // paiement différé : on attend

        const cart = await getCartForSession(cartId, session.id);
        if (!cart || cart.statut === "payee") break; // inconnu ou déjà traité

        // Le montant payé doit correspondre :
        //  - au total calculé par le serveur au lancement du paiement ;
        //  - au contenu ACTUEL du panier, recompté maintenant (le client a pu
        //    modifier son panier dans un autre onglet pendant le paiement).
        const expected = Math.round(Number(cart.total) * 100);
        let current = null;
        try {
          current = buildOrder(await getCartLines(cartId)).totalCents;
        } catch {
          // panier vidé ou produit supprimé : current reste null
        }
        if (
          session.currency !== "eur" ||
          session.amount_total !== expected ||
          session.amount_total !== current
        ) {
          console.error(
            `[webhook] montant incohérent pour le panier ${cartId} : payé ` +
              `${session.amount_total} ${session.currency}, attendu ${expected}, ` +
              `panier actuel ${current}`,
          );
          break; // commande laissée en attente, à vérifier dans le tableau de bord Stripe
        }

        await markPaid(cartId, session.id, session.payment_intent);
        break;
      }

      case "checkout.session.expired":
      case "checkout.session.async_payment_failed":
        await reopenCart(cartId, session.id);
        break;

      default:
        // autres événements ignorés
        break;
    }
  } catch (err) {
    console.error(`[webhook] erreur sur ${event.type}`, err);
    // 500 : Stripe renverra l'événement plus tard
    return Response.json({ error: "Erreur de traitement" }, { status: 500 });
  }

  return Response.json({ received: true });
}
