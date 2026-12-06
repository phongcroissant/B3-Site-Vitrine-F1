-- Paiement Stripe (partie 7.3) - 1/2 : nouveaux statuts de commande.
--
-- Cycle de vie d'un panier :
--   en_cours            le client remplit son panier
--   en_attente_paiement le client est sur la page de paiement Stripe ; le site
--                       n'affiche plus les boutons de modification, et le webhook
--                       vérifie que le contenu correspond toujours au montant payé
--   payee               Stripe a confirmé le paiement (webhook signé)
--   valide              ancien statut, utilisé avant Stripe (commandes sans paiement)
--
-- Postgres interdit d'utiliser une valeur d'enum dans la transaction qui la
-- crée : les colonnes et le reste sont dans la migration suivante.
alter type public.cart_statut add value if not exists 'en_attente_paiement';
alter type public.cart_statut add value if not exists 'payee';
