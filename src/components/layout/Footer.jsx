import Link from "next/link";
import Image from "next/image";
import { legal } from "@/lib/legal";

// Pied de page présent sur toutes les pages (zone Z8 de la maquette) :
// documents légaux, données personnelles, aide, et mention d'indépendance
// vis-à-vis de la Formule 1, puisque le site utilise le terme « F1 ».
const columns = [
  {
    title: "Informations légales",
    links: [
      { href: "/mentions-legales", label: "Mentions légales" },
      { href: "/cgu", label: "Conditions générales d'utilisation" },
      { href: "/cgv", label: "Conditions générales de vente" },
    ],
  },
  {
    title: "Vos données",
    links: [
      { href: "/confidentialite", label: "Confidentialité et cookies" },
      { href: "/confidentialite#cookies", label: "Gestion des cookies" },
      { href: "/accessibilite", label: "Accessibilité : partiellement conforme" },
    ],
  },
  {
    title: "Aide",
    links: [
      { href: "/plan-du-site", label: "Plan du site" },
      { href: "/contact", label: "Contact" },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-white/10 pt-10 pb-8 text-sm text-[var(--f1-muted)]">
      <div className="max-w-6xl mx-auto px-4">
        <div className="grid gap-8 md:grid-cols-4">
          <div>
            <Image
              src="/img/tracker.webp"
              alt={legal.siteName}
              width={382}
              height={24}
              className="h-4 w-auto"
            />
            <p className="mt-4 max-w-xs">
              La Formule 1 gratuite et sans publicité, pour les fans.
            </p>
          </div>

          <nav aria-label="Informations légales et aide" className="md:col-span-3">
            <div className="grid gap-8 sm:grid-cols-3">
              {columns.map((column) => (
                <div key={column.title}>
                  <h2 className="text-sm font-bold text-white">{column.title}</h2>
                  <ul className="mt-3 flex flex-col gap-2">
                    {column.links.map((link) => (
                      <li key={link.href}>
                        <Link
                          href={link.href}
                          className="hover:text-white underline-offset-4 hover:underline"
                        >
                          {link.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </nav>
        </div>

        <div className="mt-10 border-t border-white/10 pt-6 flex flex-col gap-2">
          <p>
            {legal.siteName} est un site indépendant. Il n'est ni affilié, ni
            approuvé par Formula One Group. F1, FORMULA 1 et les marques associées
            appartiennent à Formula One Licensing B.V.
          </p>
          <p>© 2026 {legal.siteName}</p>
        </div>
      </div>
    </footer>
  );
}
