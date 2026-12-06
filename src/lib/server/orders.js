import { getSupabaseAdmin } from "./supabaseAdmin";

// Accès aux paniers pour le paiement. Toutes ces fonctions tournent côté
// serveur avec la clé service_role ; chaque mise à jour vérifie le statut
// attendu et l'identifiant de session Stripe pour éviter les doubles
// traitements (deux clics, webhook reçu deux fois, ancienne session...).

export const OPEN_STATUSES = ["en_cours", "en_attente_paiement"];

// Calcule la commande à partir des lignes lues EN BASE : le navigateur
// n'envoie jamais de prix (OWASP A04/A08).
export function buildOrder(lines) {
  if (!Array.isArray(lines) || lines.length === 0) {
    throw new OrderError("Panier vide", 422);
  }

  let totalCents = 0;
  const lineItems = lines.map((line) => {
    const prix = Number(line.products?.prix);
    if (!line.products || !Number.isFinite(prix) || prix <= 0) {
      throw new OrderError("Produit introuvable dans le panier", 422);
    }
    if (!Number.isInteger(line.quantite) || line.quantite < 1) {
      throw new OrderError("Quantité invalide dans le panier", 422);
    }
    const unitAmount = Math.round(prix * 100); // Stripe compte en centimes
    totalCents += unitAmount * line.quantite;
    return {
      quantity: line.quantite,
      price_data: {
        currency: "eur",
        unit_amount: unitAmount,
        product_data: { name: line.products.libelle },
      },
    };
  });

  return { lineItems, totalCents, total: totalCents / 100 };
}

export class OrderError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

export async function findOpenCart(userId) {
  const { data, error } = await getSupabaseAdmin()
    .from("cart")
    .select("id, statut, stripe_session_id")
    .eq("id_utilisateur", userId)
    .in("statut", OPEN_STATUSES)
    .order("created_at", { ascending: false })
    .limit(1);
  if (error) throw error;
  return data?.[0] ?? null;
}

export async function getCartLines(cartId) {
  const { data, error } = await getSupabaseAdmin()
    .from("carts_products")
    .select("quantite, products(id, libelle, prix)")
    .eq("id_panier", cartId);
  if (error) throw error;
  return data ?? [];
}

// Fige le panier pendant le paiement : plus aucune modification possible
// côté client (politiques F1T-102 limitées aux paniers en_cours).
export async function freezeCart(cartId, total) {
  const { data, error } = await getSupabaseAdmin()
    .from("cart")
    .update({ statut: "en_attente_paiement", total, stripe_session_id: null })
    .eq("id", cartId)
    .in("statut", OPEN_STATUSES)
    .select("id");
  if (error) throw error;
  return data?.length === 1;
}

export async function attachSession(cartId, sessionId) {
  const { error } = await getSupabaseAdmin()
    .from("cart")
    .update({ stripe_session_id: sessionId })
    .eq("id", cartId)
    .eq("statut", "en_attente_paiement");
  if (error) throw error;
}

// Rouvre le panier (paiement annulé, refusé ou expiré). Si sessionId est
// fourni, on ne touche au panier que s'il correspond encore à cette session.
export async function reopenCart(cartId, sessionId) {
  let query = getSupabaseAdmin()
    .from("cart")
    .update({ statut: "en_cours", stripe_session_id: null })
    .eq("id", cartId)
    .eq("statut", "en_attente_paiement");
  query = sessionId ? query.eq("stripe_session_id", sessionId) : query;
  const { data, error } = await query.select("id");
  if (error) throw error;
  return data?.length === 1;
}

export async function getCartForSession(cartId, sessionId) {
  const { data, error } = await getSupabaseAdmin()
    .from("cart")
    .select("id, statut, total")
    .eq("id", cartId)
    .eq("stripe_session_id", sessionId)
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function markPaid(cartId, sessionId, paymentIntent) {
  const { data, error } = await getSupabaseAdmin()
    .from("cart")
    .update({
      statut: "payee",
      paid_at: new Date().toISOString(),
      stripe_payment_intent: paymentIntent,
    })
    .eq("id", cartId)
    .eq("stripe_session_id", sessionId)
    .eq("statut", "en_attente_paiement")
    .select("id");
  if (error) throw error;
  return data?.length === 1;
}

// Libère une session Stripe encore ouverte avant d'en créer une nouvelle ou
// d'annuler. Renvoie "paid" si le client a en fait déjà payé : dans ce cas,
// on ne rouvre surtout pas le panier (le webhook va le passer à "payee").
export async function releaseStripeSession(stripe, sessionId) {
  if (!sessionId) return "released";
  const session = await stripe.checkout.sessions.retrieve(sessionId);
  if (session.status === "complete") return "paid";
  if (session.status === "open") {
    try {
      await stripe.checkout.sessions.expire(sessionId);
    } catch (err) {
      // Deux requêtes simultanées (double clic, deux onglets) peuvent vouloir
      // fermer la même session : la seconde est refusée par Stripe car la
      // session n'est plus ouverte. On relit son état au lieu d'échouer.
      const latest = await stripe.checkout.sessions.retrieve(sessionId);
      if (latest.status === "complete") return "paid";
      if (latest.status === "open") throw err; // vrai problème avec Stripe
    }
  }
  return "released";
}
