-- F1T-101 : un client ne doit pas pouvoir passer son panier à "valide" lui-même.
--
-- La politique cart_update_own autorisait le propriétaire à modifier toutes les
-- colonnes de son panier, y compris statut : un simple
--   PATCH /rest/v1/cart?id=eq.{id}  {"statut": "valide"}
-- validait la commande sans passer par la fonction checkout (ni par le paiement).
--
-- Correctif : plus aucune politique UPDATE sur cart pour les clients.
-- Seul le serveur (Edge Function checkout, puis webhook Stripe) change le
-- statut, avec la clé service_role qui n'est pas soumise à la RLS.
drop policy if exists "cart_update_own" on public.cart;

-- Ceinture et bretelles : même si une politique UPDATE était recréée par
-- erreur, les rôles côté client n'ont plus le privilège UPDATE sur la table.
revoke update on public.cart from anon, authenticated;
