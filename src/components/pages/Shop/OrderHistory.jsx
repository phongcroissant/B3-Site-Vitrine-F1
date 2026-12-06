"use client";

import { useEffect, useState } from "react";
import { supabase } from "../../../lib/supabase";

const STATUS_LABELS = {
  payee: "Payée",
  valide: "Validée",
  en_attente_paiement: "Confirmation du paiement…",
};

export default function OrderHistory() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [justPaid, setJustPaid] = useState(false);

  useEffect(() => {
    // Retour de Stripe après paiement (success_url)
    setJustPaid(
      new URLSearchParams(window.location.search).get("paiement") === "succes",
    );
    fetchOrders();
  }, []);

  // Au retour de Stripe, la confirmation (webhook) peut arriver quelques
  // secondes après le client : on relit les commandes jusqu'à ce qu'elle soit
  // payée, sans que le client ait besoin d'actualiser la page.
  const pending = orders.some((order) => order.statut === "en_attente_paiement");
  useEffect(() => {
    if (!justPaid || !pending) return;
    let tries = 0;
    const timer = setInterval(() => {
      tries += 1;
      fetchOrders({ silent: true });
      if (tries >= 10) clearInterval(timer); // 20 secondes au maximum
    }, 2000);
    return () => clearInterval(timer);
  }, [justPaid, pending]);

  async function fetchOrders({ silent = false } = {}) {
    if (!silent) setLoading(true);

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      setLoading(false);
      return;
    }

    const { data, error } = await supabase
      .from("cart")
      .select(
        "id, created_at, statut, total, paid_at, carts_products(id, quantite, products(libelle, prix))",
      )
      .eq("id_utilisateur", user.id)
      // valide : commandes passées avant Stripe ; payee : paiement confirmé par
      // Stripe ; en_attente_paiement : affichée seulement au retour de Stripe,
      // le temps que le webhook confirme le paiement
      .in("statut", ["valide", "payee", "en_attente_paiement"])
      .order("created_at", { ascending: false });

    if (error) setError(error.message);
    else setOrders(data ?? []);

    setLoading(false);
  }

  // Total payé (enregistré par le serveur) ; recalculé pour les anciennes commandes
  const orderTotal = (order) =>
    order.total != null
      ? Number(order.total)
      : order.carts_products.reduce(
      (sum, line) => sum + line.products.prix * line.quantite,
      0,
    );

  const formatDate = (iso) =>
    new Date(iso).toLocaleDateString("fr-FR", {
      day: "2-digit",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

  // Un panier en attente de paiement n'est une "commande" qu'au retour de Stripe
  const visibleOrders = orders.filter(
    (order) => order.statut !== "en_attente_paiement" || justPaid,
  );

  if (loading)
    return <p className="text-white/70 text-center mt-10">Chargement...</p>;

  if (error)
    return <p className="text-red-400 text-center mt-10">Erreur : {error}</p>;

  return (
    <div className="max-w-3xl mx-auto mt-10 px-4 f1-fade-up">
      <div className="f1-section-head">
        <p className="f1-eyebrow">Formula 1</p>
        <h1 className="f1-title text-4xl md:text-6xl mb-4">Mes commandes</h1>
        <div className="f1-accent-line max-w-xs mx-auto" />
      </div>

      {justPaid && (
        <p role="status" className="f1-card p-4 mb-6 text-center text-green-400">
          Merci pour votre commande ! Votre paiement a bien été reçu.
        </p>
      )}

      {visibleOrders.length === 0 ? (
        <p className="text-white/60 text-center mt-10">
          Vous n'avez pas encore passé de commande.
        </p>
      ) : (
        <div className="flex flex-col gap-6">
          {visibleOrders.map((order) => (
            <section key={order.id} className="f1-card p-5">
              <header className="flex justify-between items-center border-b border-white/10 pb-3 mb-3">
                <h2 className="font-bold text-white">
                  Commande{" "}
                  <span className="text-red-500">#{order.id}</span>
                </h2>
                <span className="text-sm text-white/50 text-right">
                  {formatDate(order.paid_at ?? order.created_at)}
                  <br />
                  <span
                    className={
                      order.statut === "en_attente_paiement"
                        ? "text-amber-300"
                        : "text-green-400"
                    }
                  >
                    {STATUS_LABELS[order.statut]}
                  </span>
                </span>
              </header>

              <ul className="flex flex-col gap-2">
                {order.carts_products.map((line) => (
                  <li
                    key={line.id}
                    className="flex justify-between text-sm text-white/80"
                  >
                    <span>
                      {line.products.libelle}{" "}
                      <span className="text-white/40">× {line.quantite}</span>
                    </span>
                    <span className="font-medium text-white">
                      {(line.products.prix * line.quantite).toFixed(2)} €
                    </span>
                  </li>
                ))}
              </ul>

              <p className="text-right font-bold text-white mt-3 border-t border-white/10 pt-3">
                Total :{" "}
                <span className="text-red-500">
                  {orderTotal(order).toFixed(2)} €
                </span>
              </p>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
