// Test de charge — paiement Stripe sur la preprod (route /api/checkout)
// -----------------------------------------------------------------------------
// Chaque itération appelle POST /api/checkout comme le bouton « Payer la
// commande » : le serveur vérifie le jeton Supabase, relit les prix en base,
// fige le panier et crée une vraie session Stripe Checkout (environnement de
// test). La réponse attendue est 200 avec l'URL de la page de paiement Stripe.
//
// Ce que le test n'inclut pas : la saisie de la carte, qui se passe sur les
// serveurs de Stripe et ne charge pas le site.
//
// ATTENTION :
//   - utiliser un compte de test dédié, avec au moins un produit dans le panier ;
//   - la preprod partage aujourd'hui la base de production : seul le panier de
//     ce compte de test est modifié ;
//   - Stripe limite l'API en mode test (environ 25 requêtes par seconde) et
//     chaque itération fait jusqu'à 3 appels Stripe : la charge reste à 5
//     utilisateurs virtuels qui patientent 1 s entre deux paiements ;
//   - après le test, le panier reste « en attente de paiement » : ouvrir le
//     panier sur la preprod et cliquer sur « Annuler le paiement ».
//
// Variables (--env) :
//   BASE_URL       https://b3-site-vitrine-f1-preprod.vercel.app
//   VERCEL_BYPASS  secret « Protection Bypass for Automation » de Vercel
//   JWT            jeton Supabase du compte de test (voir README)
// -----------------------------------------------------------------------------

import http from "k6/http";
import { check, sleep } from "k6";
import { Trend } from "k6/metrics";

const BASE_URL = __ENV.BASE_URL;
const JWT = __ENV.JWT;
const BYPASS = __ENV.VERCEL_BYPASS;

if (!BASE_URL || !JWT || !BYPASS) {
  throw new Error("Variables manquantes : --env BASE_URL, --env VERCEL_BYPASS et --env JWT");
}

// Durée de /api/checkout seule (vérification, base de données, Stripe)
const checkoutDuration = new Trend("checkout_duration", true);

export const options = {
  stages: [
    { duration: "20s", target: 5 },
    { duration: "60s", target: 5 },
    { duration: "20s", target: 0 },
  ],
  thresholds: {
    // Jusqu'à 3 appels à l'API Stripe par requête : seuil plus large qu'en lecture
    checkout_duration: ["p(95)<3000"],
    http_req_failed: ["rate<0.01"],
    checks: ["rate>0.99"],
  },
};

const params = {
  headers: {
    Authorization: `Bearer ${JWT}`,
    "x-vercel-protection-bypass": BYPASS,
  },
  tags: { name: "POST /api/checkout" },
};

export default function () {
  const res = http.post(`${BASE_URL}/api/checkout`, null, params);
  checkoutDuration.add(res.timings.duration);

  check(res, {
    "200 : session de paiement créée": (r) => r.status === 200,
    "URL de paiement Stripe renvoyée": (r) => {
      try {
        return r.json("url").startsWith("https://checkout.stripe.com/");
      } catch {
        return false;
      }
    },
    "pas d'erreur serveur 5xx": (r) => r.status < 500,
  });

  sleep(1);
}
