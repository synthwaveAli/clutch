import { getLeague } from "./leagues";
import type { Game } from "./providers/types";

export type Fav = { leagueId: string; teamId: string };

const MAX_FAVS = 60;

/** Parses "nba:18,epl:393"; returns null when anything is invalid so callers can answer 400. */
export function parseFavs(raw: string | null): Fav[] | null {
  if (!raw) return [];
  const parts = raw.split(",");
  if (parts.length > MAX_FAVS) return null;
  const out: Fav[] = [];
  for (const part of parts) {
    const [leagueId, teamId, ...extra] = part.split(":");
    if (extra.length || !leagueId || !getLeague(leagueId) || !/^\d{1,12}$/.test(teamId ?? "")) return null;
    out.push({ leagueId, teamId });
  }
  return out;
}

const rank = { in: 0, pre: 1, post: 2 } as const;

/** Games involving a starred team: live first, then upcoming by start time, then finished. */
export function gamesForFavs(games: Game[], teamIds: Set<string>): Game[] {
  return games
    .filter((g) => teamIds.has(g.home.id) || teamIds.has(g.away.id))
    .sort((a, b) => rank[a.state] - rank[b.state] || Date.parse(a.startTime) - Date.parse(b.startTime));
}
