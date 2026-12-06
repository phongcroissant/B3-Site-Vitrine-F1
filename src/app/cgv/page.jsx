import LegalPage, { LegalSection } from "@/components/LegalPage";
import { legal } from "@/lib/legal";

export const metadata = {
  title: "Conditions générales de vente",
  description: "Conditions de vente de la boutique F1 Tracker : prix, paiement, livraison, rétractation et garanties.",
  alternates: { canonical: "/cgv" },
};

export default function Page() {
  return (
    <LegalPage title="Conditions générales de vente">
      {legal.testMode && (
        <p role="note" className="f1-card p-4 text-amber-300">
          Boutique en environnement de test : le paiement passe par Stripe en mode
          test. Aucune carte réelle n'est débitée et aucune commande n'est
          expédiée.
        </p>
      )}

      <LegalSection title="1. Objet">
        <p>
          Les présentes conditions s'appliquent aux ventes de produits dérivés
          réalisées sur la boutique de {legal.siteName}, entre {legal.editor} (le
          vendeur) et toute personne physique agissant comme consommateur (le
          client). Toute commande vaut acceptation de ces conditions.
        </p>
      </LegalSection>

      <LegalSection title="2. Produits et prix">
        <p>
          Les produits sont décrits sur la page Boutique. Les prix sont indiqués
          en euros, toutes taxes comprises, hors frais de livraison éventuels
          précisés avant le paiement. Le prix applicable est celui affiché au
          moment de la commande.
        </p>
      </LegalSection>

      <LegalSection title="3. Commande">
        <p>
          Le client doit disposer d'un compte. Il ajoute les produits à son
          panier, vérifie son contenu et le total, puis clique sur « Payer la
          commande ». Il est alors redirigé vers la page de paiement sécurisée de
          Stripe. La commande est ferme dès que Stripe confirme le paiement ; elle
          apparaît alors comme payée dans « Mes commandes ».
        </p>
      </LegalSection>

      <LegalSection title="4. Paiement">
        <p>
          Le paiement se fait par carte bancaire ou par les autres moyens
          proposés sur la page Stripe. Les données de paiement sont saisies chez
          Stripe : le vendeur n'y a jamais accès. Le total est recalculé par le
          serveur à partir des prix en vigueur ; le compte n'est débité qu'une
          fois, même en cas de double clic.
        </p>
      </LegalSection>

      <LegalSection title="5. Livraison">
        <p>
          Les produits sont livrés à l'adresse indiquée lors de la commande, en
          France métropolitaine, sous 30 jours au plus après la confirmation du
          paiement, sauf délai plus court annoncé avant la commande. En cas de
          retard, le client peut demander l'annulation de la commande dans les
          conditions de l'article L216-6 du Code de la consommation.
        </p>
      </LegalSection>

      <LegalSection title="6. Droit de rétractation">
        <p>
          Le client dispose de 14 jours à compter de la réception des produits
          pour se rétracter sans donner de motif (articles L221-18 et suivants du
          Code de la consommation), en écrivant à {legal.email}. Les produits
          sont retournés dans leur état d'origine, à ses frais. Le vendeur
          rembourse la totalité des sommes versées dans les 14 jours suivant la
          réception de la demande, par le même moyen de paiement ; il peut
          différer le remboursement jusqu'à la récupération des produits.
        </p>
      </LegalSection>

      <LegalSection title="7. Garanties">
        <p>
          Les produits bénéficient de la garantie légale de conformité (articles
          L217-3 et suivants du Code de la consommation), pendant 2 ans à compter
          de la livraison, et de la garantie contre les vices cachés (articles
          1641 et suivants du Code civil).
        </p>
      </LegalSection>

      <LegalSection title="8. Réclamations et médiation">
        <p>
          Toute réclamation est à adresser à {legal.email}. En l'absence de
          solution amiable, le client peut recourir gratuitement au médiateur de
          la consommation : {legal.mediator}.
        </p>
      </LegalSection>

      <LegalSection title="9. Droit applicable">
        <p>
          Les présentes conditions sont soumises au droit français. Les données
          personnelles liées aux commandes sont traitées comme indiqué dans la
          page <a href="/confidentialite" className="underline">Confidentialité et cookies</a>.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
