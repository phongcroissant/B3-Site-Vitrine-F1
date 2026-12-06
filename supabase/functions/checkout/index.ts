// Edge Function : checkout (DÉSACTIVÉE)
// -----------------------------------------------------------------------------
// Cette fonction validait la commande (statut "valide") SANS paiement.
// Depuis l'intégration de Stripe, le paiement passe par le site Next.js :
//   - POST /api/checkout        crée la session de paiement Stripe
//   - POST /api/stripe/webhook  seul endroit qui passe une commande à "payee"
// La laisser active permettrait de valider une commande sans payer : elle
// répond désormais 410 (Gone) à tout appel.
// -----------------------------------------------------------------------------

import { corsHeaders } from "../_shared/cors.ts";

Deno.serve((req) => {
  const cors = corsHeaders(req);
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: cors });
  }
  return new Response(
    JSON.stringify({
      error: "Fonction retirée : le paiement passe par /api/checkout (Stripe).",
    }),
    { status: 410, headers: { ...cors, "Content-Type": "application/json" } },
  );
});
