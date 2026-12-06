"use client";

import { useEffect, useState } from "react";
import { supabase } from "../../../lib/supabase";
import { callPaymentApi, getOrCreateOpenCart } from "../../../lib/cart";

export default function ShopCart() {
  const [cart, setCart] = useState(null);
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [message, setMessage] = useState(null);
  const [paying, setPaying] = useState(false);

  useEffect(() => {
    init();
  }, []);

  async function init() {
    // Retour de Stripe sans paiement (cancel_url) : on rouvre le panier
    const params = new URLSearchParams(window.location.search);
    if (params.get("paiement") === "annule") {
      window.history.replaceState(null, "", "/shopCart");
      try {
        const res = await callPaymentApi("/api/checkout/cancel");
        setMessage(
          res.paid
            ? { type: "success", text: "Votre paiement a bien été reçu." }
            : { type: "info", text: "Paiement annulé. Votre panier est de nouveau modifiable." },
        );
      } catch (err) {
        setMessage({ type: "error", text: err.message });
      }
    }
    await fetchCart();
  }

  async function fetchCart() {
    setLoading(true);
    setError(null);

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;

      const openCart = await getOrCreateOpenCart(user.id);
      setCart(openCart);

      const { data, error } = await supabase
        .from("carts_products")
        .select("id, quantite, products(id, libelle, prix)")
        .eq("id_panier", openCart.id)
        .order("id");

      if (error) throw error;
      setCartItems(data);
    } catch (err) {
      setError(err.message ?? "Impossible de charger le panier.");
    } finally {
      setLoading(false);
    }
  }

  const locked = cart?.statut === "en_attente_paiement";

  async function updateQuantity(itemId, newQuantite) {
    if (newQuantite < 1) return removeItem(itemId);

    const { error } = await supabase
      .from("carts_products")
      .update({ quantite: newQuantite })
      .eq("id", itemId);
    if (error) return setMessage({ type: "error", text: error.message });

    setCartItems((prev) =>
      prev.map((item) =>
        item.id === itemId ? { ...item, quantite: newQuantite } : item,
      ),
    );
  }

  async function removeItem(itemId) {
    const { error } = await supabase.from("carts_products").delete().eq("id", itemId);
    if (error) return setMessage({ type: "error", text: error.message });
    setCartItems((prev) => prev.filter((item) => item.id !== itemId));
  }

  async function clearCart() {
    if (!cart) return;
    const { error } = await supabase
      .from("carts_products")
      .delete()
      .eq("id_panier", cart.id);
    if (error) return setMessage({ type: "error", text: error.message });
    setCartItems([]);
  }

  // Le serveur recalcule le total à partir des prix en base, fige le panier
  // et renvoie l'adresse de la page de paiement Stripe. Le front n'envoie
  // aucun prix, et seul le webhook Stripe signé marque la commande payée.
  async function handlePay() {
    setPaying(true);
    setMessage(null);
    try {
      const { url } = await callPaymentApi("/api/checkout");
      window.location.assign(url);
    } catch (err) {
      setMessage({ type: "error", text: err.message });
      setPaying(false);
    }
  }

  async function handleCancelPayment() {
    setMessage(null);
    try {
      const res = await callPaymentApi("/api/checkout/cancel");
      if (res.paid) {
        setMessage({ type: "success", text: "Ce panier est déjà payé : retrouvez-le dans vos commandes." });
      }
      await fetchCart();
    } catch (err) {
      setMessage({ type: "error", text: err.message });
    }
  }

  const total = cartItems.reduce(
    (sum, item) => sum + item.products.prix * item.quantite,
    0,
  );

  if (loading)
    return <p className="text-slate-100 text-center mt-10">Chargement...</p>;

  if (error)
    return <p className="text-red-400 text-center mt-10">Erreur : {error}</p>;

  return (
    <div className="max-w-3xl mx-auto mt-10 px-4 f1-fade-up">
      <div className="f1-section-head">
        <p className="f1-eyebrow">Formula 1</p>
        <h1 className="f1-title text-4xl md:text-6xl mb-4">Mon panier</h1>
        <div className="f1-accent-line max-w-xs mx-auto" />
      </div>

      {message && (
        <p
          role={message.type === "error" ? "alert" : "status"}
          className={`text-center mb-6 ${
            message.type === "error"
              ? "text-red-400"
              : message.type === "success"
                ? "text-green-400"
                : "text-white/70"
          }`}
        >
          {message.text}
        </p>
      )}

      {locked && (
        <div role="status" className="f1-card p-4 mb-6 text-center">
          <p className="text-amber-300 font-semibold">Un paiement est en cours pour ce panier.</p>
          <p className="text-sm text-white/60 mt-1">
            Il n'est plus modifiable pendant le paiement. Vous pouvez reprendre
            le paiement ou l'annuler pour modifier votre panier.
          </p>
          <div className="flex justify-center gap-3 mt-3">
            <button onClick={handlePay} disabled={paying} className="f1-btn cursor-pointer disabled:opacity-50">
              {paying ? "Redirection..." : "Reprendre le paiement"}
            </button>
            <button
              onClick={handleCancelPayment}
              className="text-white/70 hover:text-red-500 text-sm border border-white/15 hover:border-red-500 px-3 py-1.5 rounded-lg transition cursor-pointer"
            >
              Annuler le paiement
            </button>
          </div>
        </div>
      )}

      {cartItems.length === 0 ? (
        <p className="text-white/60 text-center mt-10">
          Votre panier est vide.
        </p>
      ) : (
        <div>
          <ul className="flex flex-col gap-4 mb-6">
            {cartItems.map((item) => (
              <li
                key={item.id}
                className="f1-card p-4 flex items-center justify-between gap-4"
              >
                <div className="flex-1 min-w-0">
                  <h2 className="font-semibold text-white truncate">
                    {item.products.libelle}
                  </h2>
                  <p className="text-sm text-white/50">
                    {item.products.prix} € / unité
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  {!locked && (
                    <button
                      onClick={() => updateQuantity(item.id, item.quantite - 1)}
                      aria-label={`Retirer un ${item.products.libelle}`}
                      className="w-8 h-8 bg-white/10 hover:bg-white/20 text-white rounded-lg text-lg font-bold transition"
                    >
                      −
                    </button>
                  )}
                  <span className="w-6 text-center text-white">
                    {item.quantite}
                  </span>
                  {!locked && (
                    <button
                      onClick={() => updateQuantity(item.id, item.quantite + 1)}
                      aria-label={`Ajouter un ${item.products.libelle}`}
                      className="w-8 h-8 bg-white/10 hover:bg-white/20 text-white rounded-lg text-lg font-bold transition"
                    >
                      +
                    </button>
                  )}
                </div>

                <p className="w-24 text-right font-bold text-red-500">
                  {(item.products.prix * item.quantite).toFixed(2)} €
                </p>

                {!locked && (
                  <button
                    onClick={() => removeItem(item.id)}
                    className="text-white/40 hover:text-red-500 text-sm transition"
                  >
                    Supprimer
                  </button>
                )}
              </li>
            ))}
          </ul>

          <div className="f1-card flex justify-between items-center p-4">
            {!locked ? (
              <button
                onClick={clearCart}
                className="text-white/60 hover:text-red-500 text-sm border border-white/15 hover:border-red-500 px-3 py-1.5 rounded-lg transition"
              >
                Vider le panier
              </button>
            ) : (
              <span />
            )}
            <p className="text-xl font-bold text-white">
              Total : <span className="text-red-500">{total.toFixed(2)} €</span>
            </p>
          </div>

          {!locked && (
            <div className="mt-4 flex flex-col items-end gap-2">
              <button
                onClick={handlePay}
                disabled={paying}
                className="f1-btn disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              >
                {paying ? "Redirection vers le paiement..." : "Payer la commande"}
              </button>
              <p className="text-xs text-white/40 text-right">
                En payant, vous acceptez les{" "}
                <a href="/cgv" className="underline hover:text-white">
                  conditions générales de vente
                </a>
                . Paiement sécurisé par Stripe. Mode test : carte 4242 4242 4242 4242.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
