import { siteUrl } from "@/lib/siteUrl";

// robots.txt : les pages privées ne sont pas explorées.
export default function robots() {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/shopCart", "/orders", "/login", "/register"],
    },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
