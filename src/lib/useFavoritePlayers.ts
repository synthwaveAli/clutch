"use client";
import { createLocalStore } from "./localStore";
import { type FavPlayer, playerKey, togglePlayer } from "./favoritePlayers";

const EMPTY: FavPlayer[] = [];
const useStore = createLocalStore<FavPlayer[]>("clutch:players", EMPTY);

// Starred players, stored locally with enough info to render without a fetch.
export function useFavoritePlayers() {
  const [players, setPlayers] = useStore();
  const toggle = (p: Omit<FavPlayer, "key">) => setPlayers((cur) => togglePlayer(cur, p));
  const has = (leagueId: string, id: string) => players.some((x) => x.key === playerKey(leagueId, id));
  return { players, toggle, has };
}
