import LegalPage, { LegalSection } from "@/components/LegalPage";
import { legal } from "@/lib/legal";

export const metadata = {
  title: "Déclaration d'accessibilité",
  description: "État de conformité de F1 Tracker au RGAA 4.1, contenus non accessibles et recours.",
  alternates: { canonical: "/accessibilite" },
};

// Déclaration d'accessibilité selon le modèle RGAA 4.1. Le site n'a pas
// encore fait l'objet d'un audit complet : il est déclaré « partiellement
// conforme » sur la base des tests automatiques et d'un contrôle manuel.
export default function Page() {
  return (
    <LegalPage title="Déclaration d'accessibilité">
      <p>
        {legal.editor} s'engage à rendre son site accessible, conformément à
        l'article 47 de la loi n° 2005-102 du 11 février 2005. Cette déclaration
        s'applique au site {legal.siteUrl}.
      </p>

      <LegalSection title="État de conformité">
        <p>
          {legal.siteName} est <strong>partiellement conforme</strong> avec le
          référentiel général d'amélioration de l'accessibilité (RGAA), version
          4.1, en raison des non-conformités listées ci-dessous.
        </p>
      </LegalSection>

      <LegalSection title="Résultats des tests">
        <p>
          Aucun audit complet des 106 critères du RGAA n'a encore été réalisé.
          Les pages publiques sont contrôlées automatiquement avec axe-core
          (règles RGAA) à chaque mise à jour du site, sans erreur détectée, et
          ont été vérifiées manuellement au clavier.
        </p>
      </LegalSection>

      <LegalSection title="Contenus non accessibles">
        <ul className="list-disc pl-6 flex flex-col gap-2">
          <li>
            Sur la page Circuits, le globe interactif ne s'utilise qu'à la
            souris ou au doigt. La liste des Grands Prix, à côté du globe, donne
            les mêmes informations et reste utilisable au clavier.
          </li>
          <li>
            Sur la même page, la sélection d'un circuit dans la liste se fait au
            clic seulement ; le lien « Voir le résultat » de chaque course reste
            accessible au clavier.
          </li>
          <li>
            Les photos des pilotes, fournies par une API externe, ne sont pas
            toujours disponibles.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="Établissement de cette déclaration">
        <p>Cette déclaration a été établie le 8 décembre 2026.</p>
        <p>
          Technologies utilisées : HTML, CSS, JavaScript (Next.js). Outils de
          vérification : axe-core avec Playwright, navigation au clavier,
          validateur du W3C.
        </p>
      </LegalSection>

      <LegalSection title="Retour d'information et contact">
        <p>
          Si vous n'arrivez pas à accéder à un contenu ou à un service, écrivez
          à {legal.email} pour être orienté vers une alternative accessible ou
          obtenir le contenu sous une autre forme.
        </p>
      </LegalSection>

      <LegalSection title="Voies de recours">
        <p>
          Si vous avez signalé un défaut d'accessibilité sans obtenir de réponse
          satisfaisante, vous pouvez saisir le Défenseur des droits : par le
          formulaire en ligne sur defenseurdesdroits.fr, auprès de son délégué
          dans votre région, ou par courrier gratuit à Défenseur des droits,
          Libre réponse 71120, 75342 Paris CEDEX 07.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
