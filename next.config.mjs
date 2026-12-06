/** @type {import('next').NextConfig} */
const nextConfig = {
  // Métadonnées (title, description, canonical...) toujours rendues dans le
  // <head>. Par défaut, Next.js les "streame" dans le <body> pour les pages
  // dynamiques, ce qui rend le HTML invalide au sens du W3C.
  htmlLimitedBots: /.*/,

  // En-têtes de sécurité envoyés avec chaque page.
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
