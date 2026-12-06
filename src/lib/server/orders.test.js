// @vitest-environment node
import { describe, it, expect } from "vitest";
import { buildOrder, OrderError } from "./orders";

const line = (libelle, prix, quantite) => ({ quantite, products: { id: 1, libelle, prix } });

describe("buildOrder (montant calculé côté serveur)", () => {
  it("calcule le total en centimes à partir des prix en base", () => {
    const order = buildOrder([line("T-shirt Ferrari", 49.99, 2), line("T-shirt Haas", "34.99", 1)]);
    expect(order.totalCents).toBe(13497);
    expect(order.total).toBe(134.97);
    expect(order.lineItems[0]).toEqual({
      quantity: 2,
      price_data: { currency: "eur", unit_amount: 4999, product_data: { name: "T-shirt Ferrari" } },
    });
  });

  it("refuse un panier vide", () => {
    expect(() => buildOrder([])).toThrow(OrderError);
  });

  it("refuse une quantité invalide", () => {
    expect(() => buildOrder([line("T-shirt", 10, 0)])).toThrow("Quantité invalide");
    expect(() => buildOrder([line("T-shirt", 10, 1.5)])).toThrow("Quantité invalide");
  });

  it("refuse un produit sans prix valide", () => {
    expect(() => buildOrder([{ quantite: 1, products: null }])).toThrow("Produit introuvable");
    expect(() => buildOrder([line("Gratuit", 0, 1)])).toThrow("Produit introuvable");
  });
});
