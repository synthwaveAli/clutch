"use client";
import { useFavoritePlayers } from "@/lib/useFavoritePlayers";

type P = { leagueId: string; id: string; name: string; image?: string; team?: string };

/** Star toggle for a player. `compact` renders just the star (for list rows). */
export default function StarPlayer({ player, compact = false }: { player: P; compact?: boolean }) {
  const { has, toggle } = useFavoritePlayers();
  const on = has(player.leagueId, player.id);
  const label = on ? `Remove ${player.name} from My Players` : `Add ${player.name} to My Players`;
  const onClick = (e: React.MouseEvent) => { e.preventDefault(); e.stopPropagation(); toggle(player); };
  if (compact) {
    return (
      <button type="button" onClick={onClick} aria-pressed={on} aria-label={label} className={`px-1 text-lg ${on ? "text-amber-400" : "text-zinc-500 hover:text-amber-400"}`}>
        {on ? "★" : "☆"}
      </button>
    );
  }
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={on}
      aria-label={label}
      className={`border-2 px-3 py-1 text-xs font-black uppercase tracking-widest ${on ? "border-red-500 bg-red-500 text-black" : "border-zinc-100 hover:border-red-500 hover:text-red-500"}`}
    >
      {on ? "★ Following" : "☆ Follow player"}
    </button>
  );
}
