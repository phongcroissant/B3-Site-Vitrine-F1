import Link from "next/link";
import { raceStart } from "@/lib/f1";
import Countdown, { DaysLeft } from "./Home/Countdown";
import {
  UserIcon,
  GlobeIcon,
  ChartIcon,
  GarageIcon,
  NoAdIcon,
  RefreshIcon,
  ChatIcon,
  CheckIcon,
  ProductIllustration,
} from "./Home/icons";

// Nouvelle page d'accueil (maquette V2 du dossier, zones Z2 à Z7).
// L'en-tête (Z1) et le pied de page (Z8) sont communs à toutes les pages
// (src/app/layout.jsx). Les données sont chargées côté serveur par
// src/app/page.jsx : chaque zone s'affiche même si une source est en panne.

const PARIS = "Europe/Paris";
const dayFmt = new Intl.DateTimeFormat("fr-FR", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: PARIS,
});
const hourFmt = new Intl.DateTimeFormat("fr-FR", {
  hour: "2-digit",
  minute: "2-digit",
  timeZone: PARIS,
});
const priceFmt = new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" });

const formatDay = (date) => dayFmt.format(date);
const formatHour = (date) => hourFmt.format(date).replace(":", " h ");
export const formatPrice = (value) => priceFmt.format(Number(value));

// Temps du vainqueur (« 1:26:07,469 ») ou écart (« +2,418 s ») ; à défaut,
// le statut fourni par l'API (« +1 Lap »...).
export function formatGap(result) {
  const time = result.Time?.time;
  if (!time) return result.status ?? "";
  const fr = time.replace(".", ",");
  return time.startsWith("+") && !time.includes(":") ? `${fr} s` : fr;
}

const initials = (driver) => `${driver.givenName[0] ?? ""}${driver.familyName[0] ?? ""}`;

function Arrow() {
  return <span aria-hidden="true"> →</span>;
}

// Titre de zone (h2) avec, à droite, un lien secondaire.
function SectionHead({ id, title, children }) {
  return (
    <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between mb-6">
      <h2 id={id} className="text-2xl md:text-3xl font-bold text-white">
        {title}
      </h2>
      {children}
    </div>
  );
}

/* ---------------------------------------------------------------- Z2 */

function Hero({ season, nextRace, nextStart }) {
  return (
    <section aria-labelledby="accroche" className="max-w-6xl mx-auto px-4 pt-12 pb-14 md:pt-16">
      <div className="grid gap-10 md:grid-cols-2 md:items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[var(--f1-muted)] mb-4">
            Saison {season} · Formule 1
          </p>
          <h1
            id="accroche"
            className="text-4xl md:text-6xl font-black leading-[1.05] tracking-tight text-white"
          >
            Toute la Formule 1, gratuite et sans publicité
          </h1>
          <p className="mt-5 text-lg text-white/80 max-w-xl">
            Résultats, classements, pilotes et circuits au même endroit, mis à
            jour après chaque Grand Prix.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <a href="#dernier-grand-prix" className="home-btn">
              Voir le dernier Grand Prix
            </a>
            <a href="#premium" className="home-btn-outline">
              Découvrir Premium
            </a>
          </div>
          <ul className="mt-6 flex flex-col gap-2 text-sm text-[var(--f1-muted)] sm:flex-row sm:gap-5">
            {["Aucune publicité", "Données après chaque GP", "Communauté de fans"].map((item) => (
              <li key={item} className="flex items-center gap-2">
                <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[var(--f1-red)]" />
                {item}
              </li>
            ))}
          </ul>
        </div>

        {/* Visuel : caché en mobile, comme sur la maquette */}
        <div
          className="relative hidden md:block home-card overflow-hidden aspect-[10/7]"
          style={{
            background:
              "radial-gradient(circle at 75% 0%, rgba(200, 40, 40, 0.55), transparent 55%), var(--f1-carbon)",
          }}
        >
          <svg
            viewBox="0 0 440 300"
            aria-hidden="true"
            focusable="false"
            className="absolute inset-0 h-full w-full"
          >
            <path
              d="M70 170c-10-60 40-90 100-80s70-10 110-40 120-30 130 30-10 120-90 120-150-10-190-10-50 20-60-20z"
              fill="none"
              stroke="#3a3f4b"
              strokeWidth="16"
              strokeLinejoin="round"
            />
            <path
              d="M70 170c-10-60 40-90 100-80s70-10 110-40 120-30 130 30-10 120-90 120-150-10-190-10-50 20-60-20z"
              fill="none"
              stroke="var(--f1-red)"
              strokeWidth="2"
              strokeDasharray="8 8"
            />
            <circle cx="315" cy="62" r="11" fill="none" stroke="#fff" strokeOpacity="0.35" strokeWidth="2" />
            <circle cx="315" cy="62" r="6" fill="#fff" />
          </svg>
          <div className="absolute inset-x-5 bottom-5 flex items-end justify-between gap-4">
            <p className="text-sm text-white/80">
              {nextRace ? "Prochain départ" : `Saison ${season}`}
              <span className="block text-4xl font-black text-white mt-1">
                {nextStart ? <DaysLeft start={nextStart.toISOString()} /> : "Terminée"}
              </span>
            </p>
            <Link
              href="/circuit"
              className="rounded-full border border-white/25 bg-black/40 px-3 py-1.5 text-xs font-semibold text-white hover:border-white/60"
            >
              Calendrier {season}
              <Arrow />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- Z3 */

function Podium({ race }) {
  const start = raceStart(race);
  const podium = race.Results.slice(0, 3);
  const laps = race.Results[0]?.laps;
  // Le vainqueur au centre, comme sur un podium (ordre visuel seulement :
  // la liste reste dans l'ordre 1, 2, 3 pour les lecteurs d'écran).
  const visualOrder = { 1: "order-2", 2: "order-1", 3: "order-3" };

  return (
    <div className="home-card p-5 md:p-6 lg:col-span-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2 mb-5">
        <h3 className="text-lg font-bold text-white">{race.raceName}</h3>
        <p className="text-sm text-[var(--f1-muted)]">
          {start && <time dateTime={race.date}>{formatDay(start)}</time>}
          {laps ? ` · ${laps} tours` : ""}
        </p>
      </div>
      <ol className="grid grid-cols-3 gap-2 sm:gap-3 items-end" aria-label={`Podium du ${race.raceName}`}>
        {podium.map((result) => {
          const pos = Number(result.position);
          const winner = pos === 1;
          return (
            <li
              key={result.Driver.driverId}
              className={`${visualOrder[pos] ?? ""} rounded-xl border p-3 sm:p-4 ${
                winner
                  ? "border-[var(--f1-red)]/70 border-t-4 border-t-[var(--f1-red)] bg-[var(--f1-surface)] pb-6"
                  : "border-white/10 bg-[var(--f1-surface)]/60"
              }`}
            >
              <p className="text-2xl font-black text-white">
                {pos}
                <sup className="text-xs font-normal text-[var(--f1-muted)] ml-0.5">
                  {winner ? "er" : "e"}
                </sup>
              </p>
              <span
                aria-hidden="true"
                className={`mt-3 grid h-10 w-10 place-items-center rounded-full text-xs font-bold text-white ${
                  winner ? "bg-[var(--f1-red)]" : "bg-[#3a3f4b]"
                }`}
              >
                {initials(result.Driver)}
              </span>
              <p className="mt-3 font-bold text-white leading-tight">
                {result.Driver.givenName} {result.Driver.familyName}
              </p>
              <p className="mt-1 text-xs text-[var(--f1-muted)]">
                {result.Constructor.name} · {formatGap(result)}
              </p>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function NextRace({ nextRace, nextStart, season }) {
  return (
    <div className="home-card p-5 md:p-6 lg:col-span-2 flex flex-col">
      <p className="text-sm text-[var(--f1-muted)]">Prochain Grand Prix</p>
      {nextRace ? (
        <>
          <h3 className="mt-1 text-xl font-bold text-white">{nextRace.raceName}</h3>
          <p className="mt-1 mb-5 text-sm text-[var(--f1-muted)]">
            Course le{" "}
            <time dateTime={nextStart.toISOString()}>
              {formatDay(nextStart)} à {formatHour(nextStart)}
            </time>{" "}
            (heure de Paris)
          </p>
          <Countdown start={nextStart.toISOString()} />
        </>
      ) : (
        <>
          <h3 className="mt-1 text-xl font-bold text-white">Saison {season} terminée</h3>
          <p className="mt-1 mb-5 text-sm text-[var(--f1-muted)]">
            Le calendrier de la prochaine saison s'affichera ici dès sa publication.
          </p>
        </>
      )}
      <Link href="/circuit" className="f1-link mt-auto pt-6 text-sm">
        Voir le calendrier
        <Arrow />
      </Link>
    </div>
  );
}

function LastRace({ race, nextRace, nextStart, season }) {
  const hasResults = race?.Results?.length > 0;
  return (
    <section
      id="dernier-grand-prix"
      aria-labelledby="titre-dernier-gp"
      className="home-band"
    >
      <div className="max-w-6xl mx-auto px-4">
        <SectionHead id="titre-dernier-gp" title="Dernier Grand Prix">
          {hasResults && (
            <Link href={`/raceResult/${race.round}`} className="f1-link text-sm">
              Résultats complets du GP <span className="sr-only">: {race.raceName}</span>
              <Arrow />
            </Link>
          )}
        </SectionHead>
        <div className="grid gap-5 lg:grid-cols-5">
          {hasResults ? (
            <Podium race={race} />
          ) : (
            <div className="home-card p-6 lg:col-span-3 text-[var(--f1-muted)]">
              <p>Les résultats du dernier Grand Prix sont momentanément indisponibles.</p>
              <Link href="/circuit" className="f1-link inline-block mt-3 text-sm">
                Consulter le calendrier et les résultats
              </Link>
            </div>
          )}
          <NextRace nextRace={nextRace} nextStart={nextStart} season={season} />
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- Z4 */

function Explore({ raceCount }) {
  const tiles = [
    { href: "/driverList", title: "Pilotes", text: "Les pilotes de la grille", Icon: UserIcon },
    {
      href: "/circuit",
      title: "Circuits et calendrier",
      text: raceCount ? `${raceCount} courses sur le globe` : "Toutes les courses sur le globe",
      Icon: GlobeIcon,
    },
    { href: "/standings", title: "Classement pilotes", text: "Points après chaque GP", Icon: ChartIcon },
    {
      href: "/standings/constructorsStanding",
      title: "Classement écuries",
      text: "Le championnat constructeurs",
      Icon: GarageIcon,
    },
  ];

  return (
    <section aria-labelledby="titre-explorer" className="home-band">
      <div className="max-w-6xl mx-auto px-4">
        <SectionHead id="titre-explorer" title="Explorer la saison" />
        <ul className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
          {tiles.map(({ href, title, text, Icon }) => (
            <li key={href}>
              <Link href={href} className="home-card home-tile flex h-full flex-col p-4 md:p-5">
                <span className="grid h-9 w-9 place-items-center rounded-lg bg-[var(--f1-red)]/15 text-[var(--f1-red-text)]">
                  <Icon className="h-4 w-4" />
                </span>
                <h3 className="mt-4 font-bold text-white">{title}</h3>
                <p className="mt-1 hidden text-sm text-[var(--f1-muted)] sm:block">{text}</p>
                <span className="mt-auto pt-4 text-sm font-semibold text-[var(--f1-red-text)]">
                  Voir
                  <Arrow />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- Z5 */

function Why() {
  const reasons = [
    {
      title: "Gratuit et sans publicité",
      text: "Toutes les données de la saison, sans bannière ni pistage publicitaire.",
      Icon: NoAdIcon,
    },
    {
      title: "Données à jour",
      text: "Résultats et classements actualisés après chaque Grand Prix.",
      Icon: RefreshIcon,
    },
    {
      title: "Une communauté de fans",
      text: "Commentez chaque course et partagez vos pronostics.",
      Icon: ChatIcon,
    },
  ];

  return (
    <section aria-labelledby="titre-pourquoi" className="home-band">
      <div className="max-w-6xl mx-auto px-4">
        <SectionHead id="titre-pourquoi" title="Pourquoi F1 Tracker" />
        <ul className="grid gap-8 md:grid-cols-3">
          {reasons.map(({ title, text, Icon }) => (
            <li key={title}>
              <span className="grid h-10 w-10 place-items-center rounded-lg border border-white/15 text-white">
                <Icon className="h-5 w-5" />
              </span>
              <h3 className="mt-4 font-bold text-white">{title}</h3>
              <p className="mt-2 text-[var(--f1-muted)]">{text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- Z6 */

function FeatureList({ items, accent }) {
  return (
    <ul className="mt-6 flex flex-col gap-2 text-white/90">
      {items.map((item) => (
        <li key={item} className="flex gap-3">
          <CheckIcon className={`h-4 w-4 shrink-0 mt-1 ${accent}`} />
          {item}
        </li>
      ))}
    </ul>
  );
}

function Premium() {
  return (
    <section id="premium" aria-labelledby="titre-premium" className="home-band">
      <div className="max-w-6xl mx-auto px-4">
        <SectionHead id="titre-premium" title="Passez à Premium">
          <Link href="/premium" className="f1-link text-sm">
            Comparer les offres
            <Arrow />
          </Link>
        </SectionHead>

        {/* Mobile d'abord : l'offre Premium vient en premier dans la page ;
            en desktop, elle passe à droite de l'offre gratuite. */}
        <div className="grid gap-5 md:grid-cols-2">
          <div
            className="rounded-2xl border border-[var(--f1-red)]/60 p-6 md:p-7 md:col-start-2 md:row-start-1 flex flex-col"
            style={{
              background:
                "linear-gradient(160deg, rgba(200, 40, 40, 0.16), transparent 55%), var(--f1-carbon)",
            }}
          >
            <div className="flex items-start justify-between gap-3">
              <h3 className="text-sm font-bold uppercase tracking-[0.15em] text-[var(--f1-red-text)]">
                Premium
              </h3>
              <span className="rounded bg-[var(--f1-red)] px-2 py-1 text-[0.7rem] font-bold uppercase tracking-wide text-white">
                Recommandé
              </span>
            </div>
            <p className="mt-3 text-white">
              <span className="text-4xl font-black">2,99 €</span>
              <span className="text-[var(--f1-muted)]"> / mois</span>
            </p>
            <p className="mt-1 text-sm text-[var(--f1-muted)]">ou 24,99 € par an</p>
            <FeatureList
              accent="text-[var(--f1-red-text)]"
              items={[
                "Alertes de course par email",
                "Statistiques avancées et comparaison de pilotes",
                "10 % de remise en boutique",
              ]}
            />
            <div className="mt-8">
              <Link href="/premium" className="home-btn w-full sm:w-auto">
                En savoir plus sur Premium
              </Link>
            </div>
          </div>

          <div className="home-card rounded-2xl p-6 md:p-7 md:col-start-1 md:row-start-1 flex flex-col">
            <h3 className="text-sm font-bold uppercase tracking-[0.15em] text-[var(--f1-muted)]">
              Gratuit
            </h3>
            <p className="mt-3 text-4xl font-black text-white">0 €</p>
            <p className="mt-1 text-sm text-[var(--f1-muted)]">Pour suivre la saison</p>
            <FeatureList
              accent="text-[var(--f1-muted)]"
              items={[
                "Résultats, classements, pilotes, circuits",
                "Commentaires (avec un compte)",
                "Aucune publicité",
              ]}
            />
            <div className="mt-8">
              <Link href="/register" className="home-btn-outline w-full sm:w-auto">
                Créer un compte
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- Z7 */

function ShopPreview({ products, error }) {
  const featured = products.slice(0, 3);
  return (
    <section aria-labelledby="titre-boutique" className="home-band">
      <div className="max-w-6xl mx-auto px-4">
        <SectionHead id="titre-boutique" title="La boutique">
          <Link href="/shop" className="f1-link text-sm">
            Voir la boutique
            <Arrow />
          </Link>
        </SectionHead>
        {error || featured.length === 0 ? (
          <p className="text-[var(--f1-muted)]">
            Les produits de la boutique sont momentanément indisponibles.
          </p>
        ) : (
          <ul className="grid gap-4 md:grid-cols-3">
            {featured.map((product, index) => (
              // En mobile, la maquette n'affiche que deux produits.
              <li
                key={product.id}
                className={`home-card overflow-hidden ${index === 2 ? "hidden md:block" : ""}`}
              >
                <div className="grid h-40 place-items-center bg-[var(--f1-surface)]">
                  <ProductIllustration name={product.libelle} />
                </div>
                <div className="flex items-baseline justify-between gap-3 p-4">
                  <h3 className="font-bold text-white">{product.libelle}</h3>
                  <p className="shrink-0 font-bold text-[var(--f1-red-text)]">
                    {formatPrice(product.prix)}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

/* -------------------------------------------------------------- page */

export default function Home({
  race = null,
  nextRace = null,
  raceCount = 0,
  products = [],
  productsError = false,
}) {
  const nextStart = raceStart(nextRace);
  const season = nextRace?.season ?? race?.season ?? String(new Date().getFullYear());

  return (
    <div className="pb-4">
      <Hero season={season} nextRace={nextRace} nextStart={nextStart} />
      <LastRace race={race} nextRace={nextRace} nextStart={nextStart} season={season} />
      <Explore raceCount={raceCount} />
      <Why />
      <Premium />
      <ShopPreview products={products} error={productsError} />
    </div>
  );
}
