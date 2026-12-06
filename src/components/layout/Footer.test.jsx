import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import Footer from "./Footer";

describe("Footer", () => {
  it("donne accès aux quatre documents légaux", () => {
    render(<Footer />);
    const nav = screen.getByRole("navigation", { name: "Informations légales" });
    expect(nav).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Mentions légales" })).toHaveAttribute("href", "/mentions-legales");
    expect(screen.getByRole("link", { name: "Conditions générales de vente" })).toHaveAttribute("href", "/cgv");
    expect(screen.getByRole("link", { name: "Conditions générales d'utilisation" })).toHaveAttribute("href", "/cgu");
    expect(screen.getByRole("link", { name: "Confidentialité et cookies" })).toHaveAttribute("href", "/confidentialite");
  });

  it("indique que le site est indépendant de la Formule 1", () => {
    render(<Footer />);
    expect(screen.getByText(/n'est ni affilié, ni approuvé par Formula One Group/)).toBeInTheDocument();
  });
});
