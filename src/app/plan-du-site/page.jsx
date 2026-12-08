import Link from "next/link";
import PageHeading from "@/components/ui/PageHeading";

export const metadata = {
  title: "Plan du site",
  description: "Toutes les pages de F1 Tracker : résultats, classements, pilotes, circuits, boutique et informations légales.",
  alternates: { canonical: "/plan-du-site" },
};

// Plan du site (RGAA, critère 12.1 : au moins deux systèmes de navigation).
const groups = [
  {
    title: "La saison",
    links: [
      { href: "/", label: "Accueil" },
      { href: "/driverList", label: "Pilotes" },
      { href: "/circuit", label: "Circuits et calendrier" },
      { href: "/standings", label: "Classement pilotes" },
      { href: "/standings/constructorsStanding", label: "Classement écuries" },
    ],
  },
  {
    title: "Boutique et compte",
    links: [
      { href: "/shop", label: "Boutique" },
      { href: "/premium", label: "Offre Premium" },
      { href: "/register", label: "Inscription" },
      { href: "/login", label: "Connexion" },
      { href: "/shopCart", label: "Panier (connexion requise)" },
      { href: "/orders", label: "Mes commandes (connexion requise)" },
    ],
  },
  {
    title: "Informations",
    links: [
      { href: "/mentions-legales", label: "Mentions légales" },
      { href: "/cgu", label: "Conditions générales d'utilisation" },
      { href: "/cgv", label: "Conditions générales de vente" },
      { href: "/confidentialite", label: "Confidentialité et cookies" },
      { href: "/accessibilite", label: "Déclaration d'accessibilité" },
      { href: "/contact", label: "Contact" },
    ],
  },
];

export default function Page() {
  return (
    <div className="max-w-3xl mx-auto mt-10 px-4 pb-16 f1-fade-up">
      <PageHeading>Plan du site</PageHeading>
      <div className="flex flex-col gap-10">
        {groups.map((group) => (
          <section key={group.title}>
            <h2 className="text-xl font-bold text-white mb-3">{group.title}</h2>
            <ul className="flex flex-col gap-2 list-disc pl-6">
              {group.links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="f1-link">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
