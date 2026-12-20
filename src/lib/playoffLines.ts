// Cut lines for league tables, by league id. "upTo" is the last seed in a zone.
// Soccer tables get qualification labels straight from ESPN, so they are not listed here.
const LINES: Record<string, { zone: string; upTo: number }[]> = {
  nba: [{ zone: "Playoffs", upTo: 6 }, { zone: "Play-in", upTo: 10 }],
  wnba: [{ zone: "Playoffs", upTo: 8 }],
  nfl: [{ zone: "Playoffs", upTo: 7 }],
  nhl: [{ zone: "Playoffs", upTo: 8 }],
};

/** Zone a seed falls in (e.g. "Play-in"), or null if outside every zone or no lines are configured. */
export function zoneFor(leagueId: string, seed: number): string | null {
  if (seed < 1) return null;
  return LINES[leagueId]?.find((l) => seed <= l.upTo)?.zone ?? null;
}

/** True if a divider belongs under this seed (the last seed of a zone). */
export function lineAfter(leagueId: string, seed: number): boolean {
  return LINES[leagueId]?.some((l) => l.upTo === seed) ?? false;
}
