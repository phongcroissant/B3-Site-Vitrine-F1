-- Test F1T-102 : une commande validée ne peut plus être modifiée par le client.
-- Lancement : npx supabase test db
begin;
create extension if not exists pgtap with schema extensions;
select plan(9);

-- Données : un client, une commande validée (1 ligne) et un panier en cours (1 ligne)
insert into auth.users (id, email)
values ('10200000-0000-0000-0000-000000000102', 'test-f1t102@example.com');

insert into public.cart (id, id_utilisateur, statut) values
  (910201, '10200000-0000-0000-0000-000000000102', 'valide'),
  (910202, '10200000-0000-0000-0000-000000000102', 'en_cours');

insert into public.carts_products (id, id_panier, id_produit, quantite) values
  (920201, 910201, (select min(id) from public.products), 1),
  (920202, 910202, (select min(id) from public.products), 1);

set local role authenticated;
set local request.jwt.claims = '{"sub": "10200000-0000-0000-0000-000000000102", "role": "authenticated"}';

-- Commande validée : lecture possible (historique), aucune modification
select is(
  (select count(*)::int from public.carts_products where id_panier = 910201),
  1,
  'le client voit les lignes de sa commande validée (historique)'
);

select throws_ok(
  $$ insert into public.carts_products (id_panier, id_produit, quantite)
     values (910201, (select max(id) from public.products), 1) $$,
  '42501', null,
  'le client ne peut pas ajouter de produit à une commande validée'
);

select throws_ok(
  $$ insert into public.cart (id_utilisateur, statut)
     values ('10200000-0000-0000-0000-000000000102', 'valide') $$,
  '42501', null,
  'le client ne peut pas créer directement une commande validée'
);

select throws_ok(
  $$ update public.carts_products set id_panier = 910201 where id = 920202 $$,
  '42501', null,
  'le client ne peut pas déplacer une ligne vers une commande validée'
);

-- Tentatives de modification et de suppression de la commande validée :
-- la RLS les ignore (0 ligne touchée), l'état réel est vérifié plus bas.
update public.carts_products set quantite = 50 where id = 920201;
delete from public.carts_products where id = 920201;
delete from public.cart where id = 910201;

-- Panier en cours : tout reste possible
update public.carts_products set quantite = 3 where id = 920202;

select is(
  (select quantite from public.carts_products where id = 920202),
  3,
  'le client modifie toujours la quantité dans son panier en cours'
);

select lives_ok(
  $$ select public.upsert_cart_product(910202, (select max(id) from public.products)) $$,
  'le client ajoute toujours un produit à son panier en cours'
);

reset role;

-- Vérification de l'état réel en base
select is(
  (select quantite from public.carts_products where id = 920201),
  1,
  'la quantité de la commande validée n''a pas changé'
);

select is(
  (select count(*)::int from public.carts_products where id_panier = 910201),
  1,
  'aucune ligne n''a été supprimée ni ajoutée dans la commande validée'
);

select is(
  (select count(*)::int from public.cart where id = 910201),
  1,
  'la commande validée n''a pas été supprimée'
);

select * from finish();
rollback;
