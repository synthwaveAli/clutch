"use client";
import { createLocalStore } from "./localStore";

const EMPTY: string[] = [];
const useStore = createLocalStore<string[]>("clutch:favorites", EMPTY);

// Favorite team ids (keyed "league:teamId"), stored locally until accounts exist.
export function useFavorites() {
  const [favs, setFavs] = useStore();
  const toggle = (id: string) =>
    setFavs((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]));
  return { favs, toggle };
}
