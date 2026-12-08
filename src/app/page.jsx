import Home from "@/components/pages/Home";
import { getLastRace, getSeasonRaces, findNextRace } from "@/lib/f1";
import { getProducts } from "@/lib/products";
import { siteUrl } from "@/lib/siteUrl";
import { legal } from "@/lib/legal";

// Page régénérée au plus toutes les heures (ISR).
export const revalidate = 3600;

const title = "F1 Tracker – Résultats, classements et boutique Formule 1";
const description =
  "Résultats du dernier Grand Prix, classements pilotes et écuries, fiches pilotes et boutique F1. Gratuit et sans publicité.";

export const metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "fr_FR",
    siteName: legal.siteName,
    url: "/",
    title,
    description,
  },
};

// Données structurées : le site (WebSite) et son éditeur (Organization).
const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${siteUrl}/#website`,
      url: siteUrl,
      name: legal.siteName,
      description,
      inLanguage: "fr-FR",
      publisher: { "@id": `${siteUrl}/#organization` },
    },
    {
      "@type": "Organization",
      "@id": `${siteUrl}/#organization`,
      name: legal.siteName,
      url: siteUrl,
      logo: `${siteUrl}/img/tracker.webp`,
    },
  ],
};

export default async function Page() {
  // Les trois sources sont lues en parallèle ; chacune peut échouer sans
  // empêcher l'affichage des autres zones.
  const [{ race }, { races }, { products, error: productsError }] = await Promise.all([
    getLastRace(),
    getSeasonRaces(),
    getProducts(),
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        // Contenu fixe construit côté serveur, sans donnée saisie par un utilisateur.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Home
        race={race}
        nextRace={findNextRace(races)}
        raceCount={races.length}
        products={products}
        productsError={productsError}
      />
    </>
  );
}
