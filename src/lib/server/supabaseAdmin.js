import { createClient } from "@supabase/supabase-js";

// Client Supabase "administrateur" (clé service_role, non soumise à la RLS).
// Réservé au serveur : routes /api/checkout et webhook Stripe. Seul ce client
// peut changer le statut d'un panier (F1T-101).
let admin;

export function getSupabaseAdmin() {
  if (!admin) {
    if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
      throw new Error("SUPABASE_SERVICE_ROLE_KEY manquante");
    }
    admin = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.SUPABASE_SERVICE_ROLE_KEY,
      { auth: { persistSession: false, autoRefreshToken: false } },
    );
  }
  return admin;
}

// Identifie l'utilisateur à partir du jeton envoyé par le navigateur
// (en-tête Authorization: Bearer <access_token>). Supabase vérifie le jeton.
export async function getUserFromRequest(request) {
  const header = request.headers.get("authorization") ?? "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) return null;

  const { data, error } = await getSupabaseAdmin().auth.getUser(token);
  if (error || !data?.user) return null;
  return data.user;
}
