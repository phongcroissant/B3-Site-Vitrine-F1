import LegalPage, { LegalSection } from "@/components/LegalPage";
import { legal } from "@/lib/legal";

export const metadata = {
  title: "Mentions légales",
  description: "Éditeur, hébergeurs et propriété intellectuelle du site F1 Tracker.",
  alternates: { canonical: "/mentions-legales" },
};

export default function Page() {
  return (
    <LegalPage title="Mentions légales">
      <p>
        Informations prévues par l'article 6 de la loi n° 2004-575 du 21 juin
        2004 pour la confiance dans l'économie numérique (LCEN).
      </p>

      <LegalSection title="Éditeur du site">
        {legal.pedagogical ? (
          <p>
            {legal.siteName} ({legal.siteUrl}) est un projet pédagogique réalisé
            par {legal.author} dans le cadre de sa formation. L'entreprise
            cliente et ses représentants sont fictifs : le site n'a aucune
            activité commerciale et la boutique fonctionne en environnement de
            test, sans paiement réel.
          </p>
        ) : (
          <p>
            {legal.siteName} ({legal.siteUrl}) est édité par {legal.editor},{" "}
            {legal.legalForm}, immatriculée sous le numéro {legal.siret}, dont
            le siège est situé {legal.address}.
          </p>
        )}
        <p>Directrice de la publication : {legal.publicationDirector}.</p>
        <p>Contact : {legal.email}.</p>
        <p>Conception et développement : {legal.developer}.</p>
      </LegalSection>

      <LegalSection title="Hébergement">
        <p>
          Site : Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723,
          États-Unis (vercel.com).
        </p>
        <p>
          Base de données et comptes utilisateurs : Supabase Inc. (supabase.com).
        </p>
        <p>
          Paiements : Stripe Payments Europe, Limited, 1 Grand Canal Street
          Lower, Grand Canal Dock, Dublin, D02 H210, Irlande (stripe.com).
        </p>
      </LegalSection>

      <LegalSection title="Propriété intellectuelle">
        <p>
          Les textes, la charte graphique et le code du site appartiennent à
          l'éditeur. Toute reproduction sans autorisation est interdite.
        </p>
        <p>
          Les résultats, classements et fiches pilotes proviennent des API
          publiques Jolpica-Ergast et OpenF1. Les photos des pilotes, lorsqu'elles
          s'affichent, sont fournies par OpenF1.
        </p>
        <p>
          {legal.siteName} est un site indépendant. Il n'est ni affilié, ni
          approuvé par Formula One Group. F1, FORMULA 1, FORMULA ONE et les marques
          associées appartiennent à Formula One Licensing B.V. Les noms des
          écuries sont des marques de leurs propriétaires respectifs.
        </p>
      </LegalSection>

      <LegalSection title="Données personnelles">
        <p>
          Le traitement des données personnelles est décrit dans la page{" "}
          <a href="/confidentialite" className="underline">Confidentialité et cookies</a>.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
