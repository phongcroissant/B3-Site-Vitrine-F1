// Adresse publique du site, utilisée pour les balises canonical, le sitemap et
// robots.txt. Ordre : variable NEXT_PUBLIC_SITE_URL, sinon le domaine de
// production fourni automatiquement par Vercel, sinon le serveur local.
export const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000");
