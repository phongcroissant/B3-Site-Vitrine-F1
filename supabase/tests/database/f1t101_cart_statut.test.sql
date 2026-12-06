-- Test F1T-101 : un client ne peut pas valider son panier sans passer par le serveur.
-- Lancement : npx supabase test db
begin;
create extension if not exists pgtap with schema extensions;
select plan(4);

-- Données de test : un utilisateur (le trigger crée son profil) et son panier en cours
insert into auth.users (id, email)
values ('10100000-0000-0000-0000-000000000101', 'test-f1t101@example.com');

insert into public.cart (id, id_utilisateur, statut)
values (910101, '10100000-0000-0000-0000-000000000101', 'en_cours');

-- On agit maintenant comme ce client connecté
set local role authenticated;
set local request.jwt.claims = '{"sub": "10100000-0000-0000-0000-000000000101", "role": "authenticated"}';

select is(
  (select count(*)::int from public.cart where id = 910101),
  1,
  'le client voit toujours son propre panier'
);

select throws_ok(
  $$ update public.cart set statut = 'valide' where id = 910101 $$,
  '42501',
  null,
  'le client ne peut pas modifier le statut de son panier (PATCH refusé)'
);

-- Retour au rôle d'administration pour vérifier l'état réel en base
reset role;

select is(
  (select statut::text from public.cart where id = 910101),
  'en_cours',
  'le panier est toujours en cours après la tentative du client'
);

-- Le serveur (service_role) peut toujours valider la commande
set local role service_role;
update public.cart set statut = 'valide' where id = 910101;
reset role;

select is(
  (select statut::text from public.cart where id = 910101),
  'valide',
  'le serveur (service_role) peut valider la commande'
);

select * from finish();
rollback;
