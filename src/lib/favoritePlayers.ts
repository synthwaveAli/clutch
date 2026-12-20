export type FavPlayer = { key: string; leagueId: string; id: string; name: string; image?: string; team?: string };

export const playerKey = (leagueId: string, id: string) => `${leagueId}:${id}`;

/** Adds the player if absent, removes it if present. Returns a new list. */
export function togglePlayer(list: FavPlayer[], p: Omit<FavPlayer, "key">): FavPlayer[] {
  const key = playerKey(p.leagueId, p.id);
  return list.some((x) => x.key === key) ? list.filter((x) => x.key !== key) : [...list, { ...p, key }];
}
