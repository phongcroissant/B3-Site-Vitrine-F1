// Informations légales de l'éditeur, utilisées par le pied de page et les
// pages légales.
// Le site est un projet pédagogique : l'entreprise cliente est fictive et le
// site n'a aucune activité commerciale. Avant une vraie ouverture, passer
// `pedagogical` à false et remplacer ces valeurs par les informations réelles
// (raison sociale, SIRET, adresse, médiateur de la consommation...).
export const legal = {
  pedagogical: true,
  author: "Phong Nguyen",
  siteName: "F1 Tracker",
  siteUrl: "https://b3-site-vitrine-f1.vercel.app",
  editor: "F1 Tracker (entreprise fictive, projet pédagogique)",
  legalForm: "sans objet",
  siret: "sans objet",
  address: "adresse non communiquée (projet pédagogique)",
  publicationDirector: "Amélie Reverdy (cliente fictive)",
  email: "contact@f1tracker.fr (adresse fictive, projet pédagogique)",
  developer: "DevSphere",
  mediator:
    "aucun médiateur n'est désigné, le site n'ayant pas d'activité commerciale (projet pédagogique)",
  lastUpdate: "6 décembre 2026",
  // Tant que la boutique est en environnement de test Stripe, aucune commande
  // n'est réellement facturée ni expédiée : le bandeau des CGV le signale.
  testMode: true,
};
