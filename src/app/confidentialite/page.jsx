import LegalPage, { LegalSection } from "@/components/LegalPage";
import { legal } from "@/lib/legal";

export const metadata = {
  title: "Confidentialité et cookies",
  description: "Données personnelles collectées par F1 Tracker, durées de conservation, droits RGPD et cookies.",
  alternates: { canonical: "/confidentialite" },
};

const rows = [
  {
    data: "E-mail, mot de passe (haché), pseudo",
    purpose: "Créer et sécuriser le compte",
    basis: "Exécution du contrat (CGU)",
    duration: "Jusqu'à la suppression du compte",
  },
  {
    data: "Commentaires",
    purpose: "Publier l'avis de l'utilisateur sur une course",
    basis: "Exécution du contrat (CGU)",
    duration: "Jusqu'à leur suppression ou celle du compte",
  },
  {
    data: "Paniers et commandes (produits, quantités, montants, identifiant de paiement Stripe)",
    purpose: "Traiter et suivre les commandes",
    basis: "Exécution du contrat (CGV)",
    duration: "10 ans pour les pièces comptables (article L123-22 du Code de commerce)",
  },
];

export default function Page() {
  return (
    <LegalPage title="Confidentialité et cookies">
      <LegalSection title="Responsable du traitement">
        <p>
          {legal.editor}, éditeur de {legal.siteName}, {legal.address}. Contact
          pour toute question sur vos données : {legal.email}.
        </p>
      </LegalSection>

      <LegalSection title="Données collectées">
        <p>
          Le site ne collecte que les données nécessaires au compte, aux
          commentaires et aux commandes. La consultation des résultats, des
          pilotes et des classements ne demande aucune donnée.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <caption className="sr-only">Données personnelles traitées</caption>
            <thead>
              <tr className="text-left text-white">
                <th scope="col" className="border-b border-white/20 p-2">Données</th>
                <th scope="col" className="border-b border-white/20 p-2">Finalité</th>
                <th scope="col" className="border-b border-white/20 p-2">Base légale</th>
                <th scope="col" className="border-b border-white/20 p-2">Conservation</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.data}>
                  <td className="border-b border-white/10 p-2">{row.data}</td>
                  <td className="border-b border-white/10 p-2">{row.purpose}</td>
                  <td className="border-b border-white/10 p-2">{row.basis}</td>
                  <td className="border-b border-white/10 p-2">{row.duration}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          Les données de carte bancaire sont saisies sur la page de paiement de
          Stripe : {legal.siteName} n'y a jamais accès.
        </p>
      </LegalSection>

      <LegalSection title="Destinataires et sous-traitants">
        <p>
          Les données ne sont ni vendues ni utilisées à des fins publicitaires.
          Elles sont traitées par trois prestataires : Vercel (hébergement du
          site), Supabase (base de données et comptes) et Stripe (paiement).
          Lorsque des données sont transférées hors de l'Union européenne, ces
          transferts sont encadrés par les clauses contractuelles types de la
          Commission européenne.
        </p>
      </LegalSection>

      <LegalSection title="Vos droits">
        <p>
          Conformément au RGPD, vous disposez d'un droit d'accès, de
          rectification, d'effacement, de limitation, d'opposition et de
          portabilité de vos données. Pour les exercer, écrivez à {legal.email}.
          La suppression du compte, sur demande à cette adresse, efface le
          profil, les commentaires et les paniers associés ; les justificatifs de
          paiement restent conservés par Stripe et dans la comptabilité de
          l'éditeur, comme la loi l'impose.
        </p>
        <p>
          Vous pouvez introduire une réclamation auprès de la CNIL (cnil.fr).
        </p>
      </LegalSection>

      <LegalSection id="cookies" title="Cookies et stockage local">
        <p>
          {legal.siteName} n'utilise aucun cookie publicitaire ni de mesure
          d'audience. Seuls des éléments strictement nécessaires sont utilisés,
          ce qui ne demande pas de consentement :
        </p>
        <ul className="list-disc pl-6 flex flex-col gap-2">
          <li>
            la session de connexion, enregistrée dans le stockage local du
            navigateur par Supabase, pour rester connecté ;
          </li>
          <li>
            sur la page de paiement, les cookies de Stripe nécessaires à la
            sécurité du paiement et à la lutte contre la fraude.
          </li>
        </ul>
        <p>La déconnexion supprime la session enregistrée dans le navigateur.</p>
      </LegalSection>
    </LegalPage>
  );
}
