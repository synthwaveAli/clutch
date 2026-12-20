import type { Standings } from "./providers/types";

export type DirectoryTeam = { id: string; name: string; logo?: string };

/** Standings list every team in a league, which makes them a ready-made team directory (deduped, A–Z). */
export function teamDirectory(standings: Standings | null): DirectoryTeam[] {
  if (!standings) return [];
  const byId = new Map(standings.groups.flatMap((g) => g.rows).map((r) => [r.teamId, { id: r.teamId, name: r.name, logo: r.logo }]));
  return [...byId.values()].sort((a, b) => a.name.localeCompare(b.name));
}
