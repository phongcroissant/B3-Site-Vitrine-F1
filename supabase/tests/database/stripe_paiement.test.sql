-- Test paiement Stripe : seul le serveur peut marquer une commande payée.
-- Lancement : npx supabase test db
begin;
create extension if not exists pgtap with schema extensions;
select plan(4);

insert into auth.users (id, email)
values ('30000000-0000-0000-0000-000000000108', 'test-stripe@example.com');

insert into public.cart (id, id_utilisateur, statut, total, stripe_session_id)
values (930801, '30000000-0000-0000-0000-000000000108', 'en_attente_paiement', 49.99, 'cs_test_930801');

insert into public.carts_products (id, id_panier, id_produit, quantite)
values (940801, 930801, (select min(id) from public.products), 1);

set local role authenticated;
set local request.jwt.claims = '{"sub": "30000000-0000-0000-0000-000000000108", "role": "authenticated"}';

select is(
  (select statut::text from public.cart where id = 930801),
  'en_attente_paiement',
  'le client voit que son panier est en attente de paiement'
);

select throws_ok(
  $$ insert into public.cart (id_utilisateur, statut)
     values ('30000000-0000-0000-0000-000000000108', 'payee') $$,
  '42501', null,
  'le client ne peut pas créer une commande déjà payée'
);

select throws_ok(
  $$ update public.cart set statut = 'payee', stripe_payment_intent = 'pi_faux' where id = 930801 $$,
  '42501', null,
  'le client ne peut pas marquer sa commande comme payée'
);

reset role;

-- Le serveur (webhook) marque la commande payée
set local role service_role;
update public.cart
   set statut = 'payee', paid_at = now(), stripe_payment_intent = 'pi_test'
 where id = 930801 and stripe_session_id = 'cs_test_930801' and statut = 'en_attente_paiement';
reset role;

select is(
  (select statut::text from public.cart where id = 930801),
  'payee',
  'le serveur peut marquer la commande payée'
);

select * from finish();
rollback;
