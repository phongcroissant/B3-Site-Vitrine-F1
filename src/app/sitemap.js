import { getSeasonRaces } from "@/lib/f1";

import { siteUrl } from "@/lib/siteUrl";

// sitemap.xml : pages publiques + une page de résultats par Grand Prix.
export default async function sitemap() {
  const pages = ["", "/driverList", "/circuit", "/standings", "/standings/constructorsStanding", "/shop", "/premium", "/plan-du-site", "/contact", "/accessibilite", "/mentions-legales", "/cgv", "/cgu", "/confidentialite"];
  const { races } = await getSeasonRaces();

  return [
    ...pages.map((path) => ({ url: `${siteUrl}${path}`, changeFrequency: "weekly" })),
    ...races.map((race) => ({
      url: `${siteUrl}/raceResult/${race.round}`,
      changeFrequency: "monthly",
    })),
  ];
}
