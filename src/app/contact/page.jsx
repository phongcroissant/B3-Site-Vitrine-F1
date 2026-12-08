import LegalPage, { LegalSection } from "@/components/LegalPage";
import { legal } from "@/lib/legal";

export const metadata = {
  title: "Contact",
  description: "Contacter l'équipe F1 Tracker : question, commande, données personnelles ou accessibilité.",
  alternates: { canonical: "/contact" },
};

export default function Page() {
  return (
    <LegalPage title="Contact">
      <LegalSection title="Nous écrire">
        <p>
          Pour toute question sur le site, une commande, vos données personnelles
          ou un problème d'accessibilité, écrivez à {legal.email}.
        </p>
        <p>
          Précisez la page concernée et, pour une commande, son numéro : cela
          nous aide à vous répondre plus vite.
        </p>
      </LegalSection>

      <LegalSection title="Éditeur">
        <p>
          {legal.editor}, {legal.address}. Les informations complètes figurent
          dans les{" "}
          <a href="/mentions-legales" className="underline">
            mentions légales
          </a>
          .
        </p>
      </LegalSection>
    </LegalPage>
  );
}
