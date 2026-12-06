// Test de charge — pages publiques rendues par Next.js sur la preprod Vercel
// -----------------------------------------------------------------------------
// Même profil que le test de lecture : 50 utilisateurs, puis un pic à 200
// (dimanche de Grand Prix). Chaque utilisateur virtuel enchaîne les pages les
// plus visitées, comme un visiteur réel.
//
// Variables (--env) :
//   BASE_URL       https://b3-site-vitrine-f1-preprod.vercel.app
//   VERCEL_BYPASS  secret « Protection Bypass for Automation » de Vercel
// -----------------------------------------------------------------------------

import http from "k6/http";
import { check, sleep } from "k6";

const BASE_URL = __ENV.BASE_URL;
const BYPASS = __ENV.VERCEL_BYPASS;

if (!BASE_URL || !BYPASS) {
  throw new Error("Variables manquantes : --env BASE_URL et --env VERCEL_BYPASS");
}

export const options = {
  stages: [
    { duration: "30s", target: 50 },
    { duration: "1m", target: 50 },
    { duration: "30s", target: 200 },
    { duration: "1m", target: 200 },
    { duration: "30s", target: 0 },
  ],
  thresholds: {
    http_req_duration: ["p(95)<800"],
    http_req_failed: ["rate<0.01"],
    checks: ["rate>0.99"],
  },
};

const pages = [
  { path: "/", text: "F1" },
  { path: "/driverList", text: "pilotes" },
  { path: "/raceResult/1", text: "Grand Prix" },
  { path: "/shop", text: "Boutique" },
];

const params = { headers: { "x-vercel-protection-bypass": BYPASS } };

export default function () {
  for (const page of pages) {
    const res = http.get(`${BASE_URL}${page.path}`, {
      ...params,
      tags: { name: `GET ${page.path}` },
    });
    check(res, {
      [`${page.path} : 200`]: (r) => r.status === 200,
      [`${page.path} : contenu rendu côté serveur`]: (r) =>
        typeof r.body === "string" && r.body.includes(page.text),
    });
    sleep(1);
  }
}
