import { supabase } from "./supabase";

// Lecture du catalogue côté serveur (lecture publique autorisée par la RLS).
export async function getProducts() {
  try {
    const { data, error } = await supabase
      .from("products")
      .select("id, libelle, prix")
      .order("id");
    if (error) {
      // Visible dans le terminal de "npm run dev" et dans les logs Vercel
      console.error("[boutique] lecture des produits impossible :", error);
      return { products: [], error: true };
    }
    return { products: data ?? [], error: false };
  } catch (err) {
    console.error("[boutique] Supabase injoignable :", err);
    return { products: [], error: true };
  }
}
