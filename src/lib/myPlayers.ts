import { getLeague } from "./leagues";

export type PlayerRef = { leagueId: string; id: string };
const MAX = 30;

/** Parses "nba:123,wnba:45"; null when anything is invalid so the route can answer 400. */
export function parsePlayers(raw: string | null): PlayerRef[] | null {
  if (!raw) return [];
  const parts = raw.split(",");
  if (parts.length > MAX) return null;
  const out: PlayerRef[] = [];
  for (const part of parts) {
    const [leagueId, id, ...extra] = part.split(":");
    if (extra.length || !leagueId || !getLeague(leagueId) || !/^\d{1,12}$/.test(id ?? "")) return null;
    out.push({ leagueId, id });
  }
  return out;
}
