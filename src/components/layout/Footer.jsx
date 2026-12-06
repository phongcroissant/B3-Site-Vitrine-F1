import Link from "next/link";
import { legal } from "@/lib/legal";

const links = [
  { href: "/mentions-legales", label: "Mentions légales" },
  { href: "/cgv", label: "Conditions générales de vente" },
  { href: "/cgu", label: "Conditions générales d'utilisation" },
  { href: "/confidentialite", label: "Confidentialité et cookies" },
];

// Pied de page présent sur toutes les pages : documents légaux et mention
// d'indépendance vis-à-vis de la Formule 1, puisque le site utilise le terme « F1 ».
export default function Footer() {
  return (
    <footer className="mt-16 border-t border-white/10 px-4 py-8 text-sm text-white/60">
      <div className="max-w-5xl mx-auto flex flex-col gap-4">
        <nav aria-label="Informations légales">
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            {links.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="hover:text-white underline-offset-4 hover:underline">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <p>
          {legal.siteName} est un site indépendant. Il n'est ni affilié, ni
          approuvé par Formula One Group. F1, FORMULA 1 et les marques associées
          appartiennent à Formula One Licensing B.V.
        </p>
        <p>© 2026 {legal.siteName}. Contact : {legal.email}</p>
      </div>
    </footer>
  );
}
