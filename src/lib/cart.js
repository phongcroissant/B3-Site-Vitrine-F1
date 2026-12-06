import { supabase } from "./supabase";

// Panier "ouvert" du client : en cours de remplissage, ou figé pendant le
// paiement Stripe. Un client n'en a qu'un à la fois.
export async function getOpenCart(userId) {
  const { data, error } = await supabase
    .from("cart")
    .select("id, statut")
    .eq("id_utilisateur", userId)
    .in("statut", ["en_cours", "en_attente_paiement"])
    .order("created_at", { ascending: false })
    .limit(1);
  if (error) throw error;
  return data?.[0] ?? null;
}

export async function getOrCreateOpenCart(userId) {
  const cart = await getOpenCart(userId);
  if (cart) return cart;

  const { data, error } = await supabase
    .from("cart")
    .insert({ id_utilisateur: userId })
    .select("id, statut")
    .single();
  if (error) throw error;
  return data;
}

// Appelle une route /api du site en s'identifiant avec le jeton Supabase.
export async function callPaymentApi(path) {
  const {
    data: { session },
  } = await supabase.auth.getSession();
  if (!session) throw new Error("Vous devez être connecté.");

  const res = await fetch(path, {
    method: "POST",
    headers: { Authorization: `Bearer ${session.access_token}` },
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body.error ?? "Erreur inattendue.");
  return body;
}
