-- F1T-102 : une commande validée ne doit plus pouvoir être modifiée.
--
-- Les politiques sur carts_products vérifiaient le propriétaire du panier, mais
-- pas son statut : après validation, un client pouvait encore envoyer
--   PATCH /rest/v1/carts_products?id=eq.{id}  {"quantite": 50}
-- et falsifier l'historique de ses commandes.
--
-- Correctif : ajouter la condition cart.statut = 'en_cours' aux politiques
-- insert, update et delete de carts_products. La lecture reste possible pour
-- afficher l'historique des commandes (/orders).
--
-- Deux failles du même type sont fermées au passage :
--   - cart_delete_own permettait de supprimer une commande validée (et ses
--     lignes, par la suppression en cascade) ;
--   - cart_insert_own permettait de créer directement un panier "valide",
--     ce qui contournait F1T-101.

-- ---------- carts_products ----------
drop policy if exists "carts_products_insert_own" on public.carts_products;
create policy "carts_products_insert_own" on public.carts_products
  for insert with check (
    exists (
      select 1 from public.cart
      where cart.id = carts_products.id_panier
        and cart.id_utilisateur = auth.uid()
        and cart.statut = 'en_cours'
    )
  );

drop policy if exists "carts_products_update_own" on public.carts_products;
create policy "carts_products_update_own" on public.carts_products
  for update
  using (
    exists (
      select 1 from public.cart
      where cart.id = carts_products.id_panier
        and cart.id_utilisateur = auth.uid()
        and cart.statut = 'en_cours'
    )
  )
  -- empêche aussi de déplacer une ligne vers un panier validé
  with check (
    exists (
      select 1 from public.cart
      where cart.id = carts_products.id_panier
        and cart.id_utilisateur = auth.uid()
        and cart.statut = 'en_cours'
    )
  );

drop policy if exists "carts_products_delete_own" on public.carts_products;
create policy "carts_products_delete_own" on public.carts_products
  for delete using (
    exists (
      select 1 from public.cart
      where cart.id = carts_products.id_panier
        and cart.id_utilisateur = auth.uid()
        and cart.statut = 'en_cours'
    )
  );

-- ---------- cart ----------
drop policy if exists "cart_insert_own" on public.cart;
create policy "cart_insert_own" on public.cart
  for insert with check (
    auth.uid() = id_utilisateur
    and statut = 'en_cours'
  );

drop policy if exists "cart_delete_own" on public.cart;
create policy "cart_delete_own" on public.cart
  for delete using (
    auth.uid() = id_utilisateur
    and statut = 'en_cours'
  );
