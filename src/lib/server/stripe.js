import Stripe from "stripe";

// Client Stripe côté serveur uniquement : la clé secrète ne doit jamais être
// importée dans un composant client (pas de préfixe NEXT_PUBLIC_).
let stripe;

export function getStripe() {
  if (!stripe) {
    if (!process.env.STRIPE_SECRET_KEY) {
      throw new Error("STRIPE_SECRET_KEY manquante");
    }
    stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
  }
  return stripe;
}
