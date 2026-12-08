import Link from "next/link";
import PageHeading from "@/components/ui/PageHeading";
import { legal } from "@/lib/legal";

export const metadata = {
  title: "Offre Premium",
  description:
    "Comparez l'offre gratuite et l'offre Premium de F1 Tracker : alertes de course, statistiques avancées et remise en boutique.",
  alternates: { canonical: "/premium" },
};

// Comparatif de l'offre (dossier, partie 2 : « Offre premium présentée sur
// l'accueil »). Les fonctions Premium arrivent avec la V2 : la page présente
// l'offre sans permettre de souscrire.
const rows = [
  { feature: "Prix", free: "0 €", premium: "2,99 € par mois ou 24,99 € par an" },
  { feature: "Résultats, classements, pilotes, circuits", free: "Oui", premium: "Oui" },
  { feature: "Commentaires sur les courses", free: "Oui (avec compte)", premium: "Oui" },
  { feature: "Publicité", free: "Aucune", premium: "Aucune" },
  { feature: "Alertes de course (départ, résultats) par email", free: "Non", premium: "Oui" },
  {
    feature: "Statistiques avancées (temps au tour, comparaison de pilotes)",
    free: "Non",
    premium: "Oui",
  },
  { feature: "Remise boutique", free: "Non", premium: "10 %" },
];

export default function Page() {
  return (
    <div className="max-w-4xl mx-auto mt-10 px-4 f1-fade-up">
      <PageHeading>Offre Premium</PageHeading>

      <p className="text-center text-white/80 max-w-2xl mx-auto mb-10">
        {legal.siteName} reste gratuit et sans publicité. Premium ajoute des
        alertes, des statistiques avancées et une remise en boutique pour les
        fans qui veulent aller plus loin.
      </p>

      <div className="overflow-x-auto home-card">
        <table className="min-w-full border-collapse text-left">
          <caption className="sr-only">Comparaison des offres Gratuit et Premium</caption>
          <thead>
            <tr className="border-b-2 border-[var(--f1-red)]">
              <th scope="col" className="p-4 text-sm font-bold text-white">
                Fonction
              </th>
              <th scope="col" className="p-4 text-sm font-bold text-white">
                Gratuit
              </th>
              <th scope="col" className="p-4 text-sm font-bold text-[var(--f1-red-text)]">
                Premium
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.feature} className="border-b border-white/5">
                <th scope="row" className="p-4 font-normal text-white/90">
                  {row.feature}
                </th>
                <td className="p-4 text-[var(--f1-muted)]">{row.free}</td>
                <td className="p-4 text-white">{row.premium}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <section aria-labelledby="disponibilite" className="home-card mt-8 p-6">
        <h2 id="disponibilite" className="text-xl font-bold text-white">
          Quand Premium sera-t-il disponible ?
        </h2>
        <p className="mt-3 text-white/80">
          Les fonctions Premium arrivent avec la prochaine version du site, en
          2027. D'ici là, toutes les données de la saison restent accessibles
          gratuitement. Pour être prévenu de l'ouverture, écrivez-nous depuis la
          page{" "}
          <Link href="/contact" className="f1-link">
            Contact
          </Link>
          .
        </p>
        <Link href="/register" className="home-btn mt-6">
          Créer un compte gratuit
        </Link>
      </section>
    </div>
  );
}
