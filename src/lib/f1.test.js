import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import {
  fetchJson,
  getLastRace,
  getDriverStandings,
  getConstructorStandings,
  getDrivers,
  getSeasonRaces,
  getRaceResult,
  raceStart,
  findNextRace,
} from "./f1";

const ok = (payload) => ({ ok: true, json: () => Promise.resolve(payload) });

describe("lib/f1 (données côté serveur)", () => {
  beforeEach(() => vi.stubGlobal("fetch", vi.fn()));
  afterEach(() => vi.unstubAllGlobals());

  it("fetchJson met la réponse en cache avec la durée demandée", async () => {
    fetch.mockResolvedValue(ok({ a: 1 }));
    const res = await fetchJson("https://api.test/x", 60);
    expect(res).toEqual({ data: { a: 1 }, error: false });
    expect(fetch).toHaveBeenCalledWith(
      "https://api.test/x",
      expect.objectContaining({ next: { revalidate: 60 } }),
    );
    // le site s'identifie auprès des API publiques
    expect(fetch.mock.calls[0][1].headers["User-Agent"]).toMatch(/^F1Tracker\//);
  });

  it("fetchJson renvoie une erreur si la réponse n'est pas OK", async () => {
    fetch.mockResolvedValue({ ok: false });
    expect(await fetchJson("https://api.test/x")).toEqual({ data: null, error: true });
  });

  it("fetchJson renvoie une erreur si le réseau échoue", async () => {
    fetch.mockRejectedValue(new Error("network"));
    expect(await fetchJson("https://api.test/x")).toEqual({ data: null, error: true });
  });

  it("getLastRace extrait la dernière course", async () => {
    fetch.mockResolvedValue(ok({ MRData: { RaceTable: { Races: [{ raceName: "GP" }] } } }));
    expect(await getLastRace()).toEqual({ race: { raceName: "GP" }, error: false });
    expect(fetch.mock.calls[0][0]).toBe("https://api.jolpi.ca/ergast/f1/current/last/results/");
  });

  it("getRaceResult interroge la bonne manche", async () => {
    fetch.mockResolvedValue(ok({ MRData: { RaceTable: { Races: [] } } }));
    expect(await getRaceResult("8")).toEqual({ race: null, error: false });
    expect(fetch.mock.calls[0][0]).toBe("https://api.jolpi.ca/ergast/f1/current/8/results/");
  });

  it("getDriverStandings interroge l'endpoint des classements pilotes", async () => {
    fetch.mockResolvedValue(
      ok({ MRData: { StandingsTable: { StandingsLists: [{ DriverStandings: [{ position: "1" }] }] } } }),
    );
    const res = await getDriverStandings();
    expect(res.standings).toEqual([{ position: "1" }]);
    expect(fetch.mock.calls[0][0]).toBe(
      "https://api.jolpi.ca/ergast/f1/current/driverStandings.json",
    );
  });

  it("getConstructorStandings renvoie une liste vide en cas d'erreur", async () => {
    fetch.mockResolvedValue({ ok: false });
    expect(await getConstructorStandings()).toEqual({ standings: [], error: true });
  });

  it("getDrivers renvoie la liste des pilotes", async () => {
    fetch.mockResolvedValue(ok([{ full_name: "Max Verstappen" }]));
    const res = await getDrivers();
    expect(res.drivers).toHaveLength(1);
    expect(fetch.mock.calls[0][0]).toBe("https://api.openf1.org/v1/drivers?session_key=latest");
  });

  it("getDrivers passe par Jolpica si OpenF1 refuse (401 pendant une séance)", async () => {
    fetch
      .mockResolvedValueOnce({ ok: false, status: 401, statusText: "Unauthorized" })
      .mockResolvedValueOnce(
        ok({
          MRData: {
            StandingsTable: {
              StandingsLists: [
                {
                  DriverStandings: [
                    {
                      Driver: { permanentNumber: "1", code: "VER", givenName: "Max", familyName: "Verstappen" },
                      Constructors: [{ name: "Red Bull" }],
                    },
                  ],
                },
              ],
            },
          },
        }),
      );
    const res = await getDrivers();
    expect(res.error).toBe(false);
    expect(res.drivers).toEqual([
      { driver_number: 1, full_name: "Max Verstappen", team_name: "Red Bull", headshot_url: null },
    ]);
  });

  it("getDrivers renvoie une erreur si les deux API échouent", async () => {
    fetch.mockResolvedValue({ ok: false, status: 503, statusText: "Service Unavailable" });
    const res = await getDrivers();
    expect(res).toEqual({ drivers: [], error: true });
  });

  it("getSeasonRaces met le calendrier en cache 24 h", async () => {
    fetch.mockResolvedValue(ok({ MRData: { RaceTable: { Races: [{ round: "1" }] } } }));
    const res = await getSeasonRaces();
    expect(res.races).toEqual([{ round: "1" }]);
    expect(fetch.mock.calls[0][1].next).toEqual({ revalidate: 86400 });
  });

  it("raceStart combine la date et l'heure UTC de la course", () => {
    expect(raceStart({ date: "2026-12-06", time: "13:00:00Z" }).toISOString()).toBe(
      "2026-12-06T13:00:00.000Z",
    );
    expect(raceStart({ date: "2026-12-06" }).toISOString()).toBe("2026-12-06T00:00:00.000Z");
    expect(raceStart({})).toBeNull();
  });

  it("findNextRace renvoie la première course à venir, ou null en fin de saison", () => {
    const races = [
      { round: "1", date: "2026-03-08", time: "04:00:00Z" },
      { round: "2", date: "2026-03-15", time: "07:00:00Z" },
    ];
    expect(findNextRace(races, new Date("2026-03-10T00:00:00Z")).round).toBe("2");
    expect(findNextRace(races, new Date("2026-12-08T00:00:00Z"))).toBeNull();
    expect(findNextRace([], new Date())).toBeNull();
  });
});
