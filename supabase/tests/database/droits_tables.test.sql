-- Test des droits : chaque rôle peut faire ce dont le site a besoin, et rien de plus.
-- Lancement : npx supabase test db
begin;
create extension if not exists pgtap with schema extensions;
select plan(10);

insert into auth.users (id, email)
values ('20000000-0000-0000-0000-000000000001', 'test-droits@example.com');

-- ---------- Visiteur non connecté (anon) ----------
set local role anon;
set local request.jwt.claims = '{"role": "anon"}';

select ok(
  (select count(*) from public.products) > 0,
  'anon : lit le catalogue de la boutique'
);
select lives_ok(
  $$ select count(*) from public.comments $$,
  'anon : lit les commentaires'
);
select throws_ok(
  $$ insert into public.comments (id_utilisateur, commentaire, id_course)
     values ('20000000-0000-0000-0000-000000000001', 'spam', '2026_1') $$,
  '42501', null,
  'anon : ne peut pas écrire de commentaire'
);
select throws_ok(
  $$ select count(*) from public.cart $$,
  '42501', null,
  'anon : n''a aucun accès aux paniers'
);
reset role;

-- ---------- Client connecté (authenticated) ----------
set local role authenticated;
set local request.jwt.claims = '{"sub": "20000000-0000-0000-0000-000000000001", "role": "authenticated"}';

select is(
  (select username from public.users),
  'test-droits_2000',
  'authenticated : lit son profil'
);
select lives_ok(
  $$ insert into public.cart (id_utilisateur)
     values ('20000000-0000-0000-0000-000000000001') $$,
  'authenticated : crée son panier'
);
select lives_ok(
  $$ select public.upsert_cart_product(
       (select id from public.cart limit 1),
       (select min(id) from public.products)) $$,
  'authenticated : ajoute un produit au panier'
);
select is(
  (select quantite from public.carts_products limit 1),
  1,
  'authenticated : lit les lignes de son panier'
);
select lives_ok(
  $$ insert into public.comments (id_utilisateur, commentaire, id_course)
     values ('20000000-0000-0000-0000-000000000001', 'Belle course', '2026_1') $$,
  'authenticated : écrit un commentaire'
);
select throws_ok(
  $$ insert into public.products (libelle, prix) values ('Faux produit', 0) $$,
  '42501', null,
  'authenticated : ne peut pas modifier le catalogue'
);
reset role;

select * from finish();
rollback;
