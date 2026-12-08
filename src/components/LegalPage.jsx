import PageHeading from "./ui/PageHeading";
import { legal } from "@/lib/legal";

// Mise en page commune des pages légales : titre, date de mise à jour,
// puis les sections (h2) du texte.
export default function LegalPage({ title, children }) {
  return (
    <div className="max-w-3xl mx-auto mt-10 px-4 pb-16 f1-fade-up">
      <PageHeading>{title}</PageHeading>
      <p className="text-center text-sm text-white/50 mb-10">
        Dernière mise à jour : {legal.lastUpdate}
      </p>
      <div className="legal-text flex flex-col gap-8 text-white/80 leading-relaxed">
        {children}
      </div>
    </div>
  );
}

// Une section : un titre h2 et son contenu. `id` permet d'y faire un lien
// direct (ex. /confidentialite#cookies depuis le pied de page).
export function LegalSection({ id, title, children }) {
  return (
    <section id={id}>
      <h2 className="text-xl font-bold text-white mb-3">{title}</h2>
      <div className="flex flex-col gap-3">{children}</div>
    </section>
  );
}
