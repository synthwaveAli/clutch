"use client";
import { useFavorites } from "@/lib/useFavorites";

export default function StarTeam({ leagueId, teamId, name }: { leagueId: string; teamId: string; name: string }) {
  const { favs, toggle } = useFavorites();
  const fav = favs.includes(`${leagueId}:${teamId}`);
  return (
    <button
      type="button"
      onClick={() => toggle(`${leagueId}:${teamId}`)}
      aria-pressed={fav}
      aria-label={fav ? `Remove ${name} from My Teams` : `Add ${name} to My Teams`}
      className={`border-2 px-3 py-1 text-xs font-black uppercase tracking-widest ${fav ? "border-red-500 bg-red-500 text-black" : "border-zinc-100 hover:border-red-500 hover:text-red-500"}`}
    >
      {fav ? "★ In My Teams" : "☆ Add to My Teams"}
    </button>
  );
}
