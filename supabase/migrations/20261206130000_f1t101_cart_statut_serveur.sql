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

-- Droits explicites sur cart, sans dépendre des droits accordés par défaut
-- par Supabase (qui varient selon les versions) :
--   - anon (visiteur non connecté) : aucun accès ;
--   - authenticated (client connecté) : lire, créer et supprimer son panier,
--     mais jamais le modifier (UPDATE), donc jamais changer son statut ;
--   - service_role (serveur) : tous les droits.
-- La RLS (cart_select_own, cart_insert_own, cart_delete_own) limite toujours
-- chaque client à ses propres paniers.
revoke all on public.cart from anon, authenticated;
grant select, insert, delete on public.cart to authenticated;
grant all on public.cart to service_role;
grant usage, select on sequence public.cart_id_seq to authenticated, service_role;
