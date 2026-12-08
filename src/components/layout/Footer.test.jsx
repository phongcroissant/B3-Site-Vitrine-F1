import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import Footer from "./Footer";

describe("Footer", () => {
  it("donne accès aux documents légaux", () => {
    render(<Footer />);
    const nav = screen.getByRole("navigation", { name: "Informations légales et aide" });
    expect(nav).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Mentions légales" })).toHaveAttribute("href", "/mentions-legales");
    expect(screen.getByRole("link", { name: "Conditions générales de vente" })).toHaveAttribute("href", "/cgv");
    expect(screen.getByRole("link", { name: "Conditions générales d'utilisation" })).toHaveAttribute("href", "/cgu");
    expect(screen.getByRole("link", { name: "Confidentialité et cookies" })).toHaveAttribute("href", "/confidentialite");
  });

  it("donne accès aux cookies, à l'accessibilité, au plan du site et au contact", () => {
    render(<Footer />);
    expect(screen.getByRole("link", { name: "Gestion des cookies" })).toHaveAttribute("href", "/confidentialite#cookies");
    expect(screen.getByRole("link", { name: "Accessibilité : partiellement conforme" })).toHaveAttribute("href", "/accessibilite");
    expect(screen.getByRole("link", { name: "Plan du site" })).toHaveAttribute("href", "/plan-du-site");
    expect(screen.getByRole("link", { name: "Contact" })).toHaveAttribute("href", "/contact");
  });

  it("indique que le site est indépendant de la Formule 1", () => {
    render(<Footer />);
    expect(screen.getByText(/n'est ni affilié, ni approuvé par Formula One Group/)).toBeInTheDocument();
  });
});
