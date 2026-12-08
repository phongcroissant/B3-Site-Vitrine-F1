import { describe, it, expect } from "vitest";
import { render, screen, within } from "@testing-library/react";
import Home, { formatGap } from "./Home";

// Les données sont chargées côté serveur (src/app/page.jsx) et passées en props.
const driver = (driverId, givenName, familyName) => ({ driverId, givenName, familyName });

const race = {
  season: "2026",
  round: "8",
  raceName: "Monaco Grand Prix",
  date: "2026-06-07",
  time: "13:00:00Z",
  Results: [
    {
      position: "1",
      laps: "78",
      Driver: driver("leclerc", "Charles", "Leclerc"),
      Constructor: { name: "Ferrari" },
      Time: { time: "1:40:12.345" },
    },
    {
      position: "2",
      Driver: driver("norris", "Lando", "Norris"),
      Constructor: { name: "McLaren" },
      Time: { time: "+2.418" },
    },
    {
      position: "3",
      Driver: driver("piastri", "Oscar", "Piastri"),
      Constructor: { name: "McLaren" },
      Time: { time: "+5.100" },
    },
    {
      position: "4",
      Driver: driver("russell", "George", "Russell"),
      Constructor: { name: "Mercedes" },
      Time: { time: "+9.000" },
    },
  ],
};

const nextRace = {
  season: "2026",
  round: "9",
  raceName: "Spanish Grand Prix",
  date: "2099-06-14",
  time: "13:00:00Z",
};

const products = [
  { id: 1, libelle: "T-shirt Red Bull Racing", prix: 49.99 },
  { id: 2, libelle: "T-shirt Scuderia Ferrari", prix: 49.99 },
  { id: 3, libelle: "T-shirt McLaren F1", prix: 44.99 },
  { id: 4, libelle: "T-shirt Alpine F1", prix: 39.99 },
];

const renderHome = (props = {}) =>
  render(
    <Home
      race={race}
      nextRace={nextRace}
      raceCount={24}
      products={products}
      {...props}
    />,
  );

describe("Home", () => {
  it("a un seul titre h1 : l'accroche du site", () => {
    renderHome();
    const h1 = screen.getAllByRole("heading", { level: 1 });
    expect(h1).toHaveLength(1);
    expect(h1[0]).toHaveTextContent("Toute la Formule 1, gratuite et sans publicité");
  });

  it("a un titre h2 par zone, dans l'ordre de la maquette", () => {
    renderHome();
    const h2 = screen.getAllByRole("heading", { level: 2 }).map((h) => h.textContent);
    expect(h2).toEqual([
      "Dernier Grand Prix",
      "Explorer la saison",
      "Pourquoi F1 Tracker",
      "Passez à Premium",
      "La boutique",
    ]);
  });

  it("affiche le podium du dernier GP dans une liste ordonnée de trois pilotes", () => {
    renderHome();
    const podium = screen.getByRole("list", { name: "Podium du Monaco Grand Prix" });
    const items = within(podium).getAllByRole("listitem");
    expect(items).toHaveLength(3);
    expect(items[0]).toHaveTextContent("Charles Leclerc");
    expect(items[1]).toHaveTextContent("Lando Norris");
    expect(screen.queryByText("George Russell")).not.toBeInTheDocument();
  });

  it("donne un lien explicite vers les résultats complets du GP", () => {
    renderHome();
    expect(
      screen.getByRole("link", { name: /Résultats complets du GP : Monaco Grand Prix/ }),
    ).toHaveAttribute("href", "/raceResult/8");
  });

  it("annonce le prochain Grand Prix", () => {
    renderHome();
    expect(screen.getByRole("heading", { level: 3, name: "Spanish Grand Prix" })).toBeInTheDocument();
    expect(screen.getByRole("list", { name: "Temps restant avant le départ" })).toBeInTheDocument();
  });

  it("indique la fin de saison s'il n'y a plus de course", () => {
    renderHome({ nextRace: null });
    expect(screen.getByRole("heading", { level: 3, name: "Saison 2026 terminée" })).toBeInTheDocument();
  });

  it("garde la page utilisable si les résultats sont indisponibles", () => {
    renderHome({ race: null });
    expect(
      screen.getByText("Les résultats du dernier Grand Prix sont momentanément indisponibles."),
    ).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 2, name: "Explorer la saison" })).toBeInTheDocument();
  });

  it("donne accès direct aux pilotes, circuits et classements", () => {
    renderHome();
    expect(screen.getByRole("link", { name: /Pilotes/ })).toHaveAttribute("href", "/driverList");
    expect(screen.getByRole("link", { name: /Circuits et calendrier/ })).toHaveAttribute("href", "/circuit");
    expect(screen.getByRole("link", { name: /Classement pilotes/ })).toHaveAttribute("href", "/standings");
    expect(screen.getByRole("link", { name: /Classement écuries/ })).toHaveAttribute(
      "href",
      "/standings/constructorsStanding",
    );
    expect(screen.getByText("24 courses sur le globe")).toBeInTheDocument();
  });

  it("présente l'offre Premium avec son prix", () => {
    renderHome();
    expect(screen.getByText("2,99 €")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "En savoir plus sur Premium" })).toHaveAttribute("href", "/premium");
  });

  it("affiche les trois premiers produits de la boutique avec leur prix", () => {
    renderHome();
    expect(screen.getByRole("heading", { level: 3, name: "T-shirt Red Bull Racing" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 3, name: "T-shirt McLaren F1" })).toBeInTheDocument();
    expect(screen.queryByText("T-shirt Alpine F1")).not.toBeInTheDocument();
    expect(screen.getAllByText(/49,99\s€/)).toHaveLength(2);
  });

  it("signale une boutique indisponible", () => {
    renderHome({ products: [], productsError: true });
    expect(
      screen.getByText("Les produits de la boutique sont momentanément indisponibles."),
    ).toBeInTheDocument();
  });
});

describe("formatGap", () => {
  it("affiche le temps du vainqueur, l'écart en secondes ou le statut", () => {
    expect(formatGap({ Time: { time: "1:40:12.345" } })).toBe("1:40:12,345");
    expect(formatGap({ Time: { time: "+2.418" } })).toBe("+2,418 s");
    expect(formatGap({ status: "+1 Lap" })).toBe("+1 Lap");
  });
});
