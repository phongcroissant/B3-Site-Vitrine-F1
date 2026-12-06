import LegalPage, { LegalSection } from "@/components/LegalPage";
import { legal } from "@/lib/legal";

export const metadata = {
  title: "Conditions générales d'utilisation",
  description: "Règles d'utilisation du site F1 Tracker : compte, commentaires et responsabilités.",
  alternates: { canonical: "/cgu" },
};

export default function Page() {
  return (
    <LegalPage title="Conditions générales d'utilisation">
      <LegalSection title="1. Objet">
        <p>
          Les présentes conditions encadrent l'utilisation de {legal.siteName} :
          consultation des résultats et classements de Formule 1, création d'un
          compte, publication de commentaires et accès à la boutique. Les achats
          sont régis par les{" "}
          <a href="/cgv" className="underline">conditions générales de vente</a>.
        </p>
      </LegalSection>

      <LegalSection title="2. Accès au site">
        <p>
          Le site est gratuit et sans publicité. Les données sportives proviennent
          d'API publiques et peuvent être temporairement indisponibles ou
          incomplètes, par exemple pendant une séance en direct.
        </p>
      </LegalSection>

      <LegalSection title="3. Compte">
        <p>
          La création d'un compte demande une adresse e-mail, un mot de passe et
          un pseudo unique. L'utilisateur garde son mot de passe confidentiel et
          reste responsable de l'usage de son compte.
        </p>
      </LegalSection>

      <LegalSection title="4. Commentaires">
        <p>
          Les commentaires sont publics et signés du pseudo de leur auteur. Sont
          interdits les propos injurieux, diffamatoires, discriminatoires,
          haineux, publicitaires ou contraires à la loi, ainsi que la divulgation
          de données personnelles de tiers.
        </p>
        <p>
          L'éditeur peut supprimer un commentaire contraire à ces règles et
          suspendre le compte de son auteur. Un contenu illicite peut être signalé
          à {legal.email}.
        </p>
      </LegalSection>

      <LegalSection title="5. Responsabilité">
        <p>
          Les informations sportives sont fournies à titre indicatif. L'éditeur
          ne peut être tenu responsable d'une erreur ou d'un retard dans les
          données fournies par les API externes.
        </p>
      </LegalSection>

      <LegalSection title="6. Modification des conditions">
        <p>
          L'éditeur peut modifier ces conditions. La version en vigueur est celle
          publiée sur cette page, à la date indiquée en haut.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
