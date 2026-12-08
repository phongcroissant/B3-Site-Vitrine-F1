// Récupération des données F1 CÔTÉ SERVEUR, avec mise en cache (ISR).
// -----------------------------------------------------------------------------
// Les pages appellent ces fonctions pendant le rendu serveur : le HTML envoyé
// au navigateur (et à Google) contient déjà les résultats. Next.js garde la
// réponse en cache pendant `revalidate` secondes, ce qui limite aussi le nombre
// d'appels aux API F1 externes.
// -----------------------------------------------------------------------------

export const JOLPICA = "https://api.jolpi.ca/ergast/f1";
export const OPENF1 = "https://api.openf1.org/v1";

// Identifie le site auprès des API (bonne pratique pour les API publiques)
const USER_AGENT = "F1Tracker/1.0 (projet etudiant; +https://b3-site-vitrine-f1.vercel.app)";

// Durées de cache (en secondes)
export const HOUR = 3600;
export const DAY = 86400;

export async function fetchJson(url, revalidate = HOUR) {
  try {
    const res = await fetch(url, {
      next: { revalidate },
      // Certaines API publiques refusent les requêtes serveur non identifiées
      headers: { "User-Agent": USER_AGENT, Accept: "application/json" },
    });
    if (!res.ok) {
      // Visible dans le terminal de "npm run dev" et dans les logs Vercel
      let detail = "";
      try {
        detail = (await res.text()).slice(0, 300);
      } catch {
        // corps illisible : on garde seulement le code HTTP
      }
      console.warn(`[API F1] ${res.status} ${res.statusText} : ${url}\n${detail}`);
      return { data: null, error: true };
    }
    return { data: await res.json(), error: false };
  } catch (err) {
    console.warn(`[API F1] injoignable : ${url}`, err);
    return { data: null, error: true };
  }
}

export async function getLastRace() {
  const { data, error } = await fetchJson(`${JOLPICA}/current/last/results/`);
  return { race: data?.MRData?.RaceTable?.Races?.[0] ?? null, error };
}

export async function getRaceResult(round) {
  const { data, error } = await fetchJson(
    `${JOLPICA}/current/${encodeURIComponent(round)}/results/`,
  );
  return { race: data?.MRData?.RaceTable?.Races?.[0] ?? null, error };
}

// Date et heure de départ d'une course (format Ergast : date + heure UTC).
// Sans heure connue, on prend minuit UTC le jour de la course.
export function raceStart(race) {
  if (!race?.date) return null;
  const start = new Date(`${race.date}T${race.time ?? "00:00:00Z"}`);
  return Number.isNaN(start.getTime()) ? null : start;
}

// Prochaine course du calendrier : la première dont le départ n'est pas
// encore passé. null quand la saison est terminée.
export function findNextRace(races, now = new Date()) {
  return (
    races.find((race) => {
      const start = raceStart(race);
      return start !== null && start > now;
    }) ?? null
  );
}

export async function getSeasonRaces() {
  const { data, error } = await fetchJson(`${JOLPICA}/current/`, DAY);
  return { races: data?.MRData?.RaceTable?.Races ?? [], error };
}

// Pilotes : OpenF1 d'abord (photos des pilotes), Jolpica en secours.
// Pendant une séance en direct, OpenF1 réserve session_key=latest aux comptes
// payants et renvoie 401 : sans secours, la page tomberait en panne à chaque
// week-end de Grand Prix.
export async function getDrivers() {
  const { data, error } = await fetchJson(
    `${OPENF1}/drivers?session_key=latest`,
  );
  if (!error && Array.isArray(data) && data.length > 0) {
    return { drivers: data, error: false };
  }

  const { standings, error: fallbackError } = await getDriverStandings();
  if (fallbackError || standings.length === 0) {
    return { drivers: [], error: true };
  }

  return {
    drivers: standings.map(({ Driver, Constructors }) => ({
      driver_number: Number(Driver.permanentNumber) || Driver.code,
      full_name: `${Driver.givenName} ${Driver.familyName}`,
      team_name: Constructors?.at(-1)?.name ?? "",
      headshot_url: null, // Jolpica ne fournit pas de photo
    })),
    error: false,
  };
}

export async function getDriverStandings() {
  const { data, error } = await fetchJson(
    `${JOLPICA}/current/driverStandings.json`,
  );
  return {
    standings:
      data?.MRData?.StandingsTable?.StandingsLists?.[0]?.DriverStandings ?? [],
    error,
  };
}

export async function getConstructorStandings() {
  const { data, error } = await fetchJson(
    `${JOLPICA}/current/constructorStandings.json`,
  );
  return {
    standings:
      data?.MRData?.StandingsTable?.StandingsLists?.[0]?.ConstructorStandings ??
      [],
    error,
  };
}
