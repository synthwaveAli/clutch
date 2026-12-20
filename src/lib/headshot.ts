import type { League } from "./leagues";

/** ESPN's headshot URL for a player id. Lineups don't carry photos, so we build the URL; callers must handle a 404 (fall back to initials). */
export function headshotUrl(league: Pick<League, "sport" | "slug">, playerId: string): string {
  const folder = league.sport === "soccer" ? "soccer" : league.slug;
  return `https://a.espncdn.com/i/headshots/${folder}/players/full/${encodeURIComponent(playerId)}.png`;
}
