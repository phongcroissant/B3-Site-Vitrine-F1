-- Paiement Stripe (partie 7.3) - 2/2 : informations de paiement sur le panier.
--
-- Ces colonnes ne sont écrites que par le serveur (clé service_role) :
-- les clients n'ont pas le droit UPDATE sur cart (F1T-101), et ne peuvent
-- créer qu'un panier en_cours (politique cart_insert_own ci-dessous).
alter table public.cart
  add column if not exists total numeric(10, 2),
  add column if not exists stripe_session_id text unique,
  add column if not exists stripe_payment_intent text,
  add column if not exists paid_at timestamp with time zone;

comment on column public.cart.total is
  'Total recalculé par le serveur au moment du paiement, comparé au montant payé sur Stripe';
comment on column public.cart.stripe_session_id is
  'Session Stripe Checkout en cours ou payée pour ce panier';

-- Recherche du panier ouvert d'un client (en_cours ou en_attente_paiement)
create index if not exists cart_utilisateur_statut_idx
  on public.cart (id_utilisateur, statut, created_at desc);

-- Un client ne peut créer qu'un panier "en_cours" : sans cette règle, il pourrait
-- insérer directement un panier "payee" ou "valide" sans passer par Stripe.
-- (La politique d'origine ne vérifiait que le propriétaire.)
drop policy if exists "cart_insert_own" on public.cart;
create policy "cart_insert_own" on public.cart
  for insert with check (
    auth.uid() = id_utilisateur
    and statut = 'en_cours'
  );
