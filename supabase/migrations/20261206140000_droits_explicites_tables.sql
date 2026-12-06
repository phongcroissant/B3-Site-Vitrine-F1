-- Droits explicites sur toutes les tables du schéma public.
--
-- Les migrations précédentes comptaient sur les droits que Supabase accordait
-- automatiquement aux rôles anon et authenticated. Selon la version de Supabase,
-- ces droits ne sont plus donnés par défaut : la boutique, le panier et les
-- commentaires échouaient avec "permission denied".
--
-- Principe : chaque rôle reçoit seulement les droits que ses politiques RLS
-- utilisent. La RLS continue de filtrer les lignes (chacun ne voit et ne modifie
-- que les siennes) ; ces GRANT décident quelles opérations sont possibles.
--   anon          : visiteur non connecté, lecture du contenu public
--   authenticated : client connecté
--   service_role  : serveur (Edge Functions, webhook), tous les droits
-- La table cart est traitée dans la migration F1T-101 (20261206130000).

-- users : profil créé par le trigger d'inscription, lu et modifié par son propriétaire
revoke all on public.users from anon, authenticated;
grant select, update on public.users to authenticated;

-- products : catalogue public en lecture seule
revoke all on public.products from anon, authenticated;
grant select on public.products to anon, authenticated;

-- comments : lecture publique, écriture réservée aux clients connectés (auteur)
revoke all on public.comments from anon, authenticated;
grant select on public.comments to anon, authenticated;
grant select, insert, update, delete on public.comments to authenticated;
grant usage, select on sequence public.comments_id_seq to authenticated;

-- carts_products : lignes du panier du client connecté
revoke all on public.carts_products from anon, authenticated;
grant select, insert, update, delete on public.carts_products to authenticated;
grant usage, select on sequence public.carts_products_id_seq to authenticated;

-- Fonction d'ajout au panier : réservée aux clients connectés
revoke execute on function public.upsert_cart_product(int, int) from public, anon;
grant execute on function public.upsert_cart_product(int, int) to authenticated;

-- Serveur : tous les droits
grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;
grant execute on all functions in schema public to service_role;
