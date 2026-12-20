import { compareStats } from "@/lib/compareStats";
import type { GameDetail } from "@/lib/providers/types";

export default function TeamComparison({ boxscore }: { boxscore: GameDetail["boxscore"] }) {
  if (boxscore.length !== 2) return null;
  const [away, home] = boxscore;
  const rows = compareStats(away.stats, home.stats);
  if (rows.length === 0) return null;
  return (
    <div className="border-2 border-zinc-800 p-4 text-sm">
      <div className="mb-3 flex justify-between font-medium">
        <span>{away.team}</span>
        <span>{home.team}</span>
      </div>
      <div className="space-y-3">
        {rows.map((r) => (
          <div key={r.label}>
            <div className="grid grid-cols-[1fr_auto_1fr] items-baseline gap-3">
              <span className={`tabular-nums ${r.leader === "away" ? "font-semibold text-emerald-400" : "text-zinc-500"}`}>{r.away}</span>
              <span className="text-xs uppercase tracking-wide text-zinc-500">{r.label}</span>
              <span className={`text-right tabular-nums ${r.leader === "home" ? "font-semibold text-emerald-400" : "text-zinc-500"}`}>{r.home}</span>
            </div>
            <div className="mt-1 flex h-1 gap-0.5" aria-hidden>
              <div className="flex justify-end" style={{ width: `${r.awayShare * 100}%` }}>
                <div className={`bar-grow-r h-full w-full rounded-full ${r.leader === "away" ? "bg-emerald-500" : r.leader ? "bg-rose-500/60" : "bg-zinc-600"}`} />
              </div>
              <div style={{ width: `${r.homeShare * 100}%` }}>
                <div className={`bar-grow-l h-full w-full rounded-full ${r.leader === "home" ? "bg-emerald-500" : r.leader ? "bg-rose-500/60" : "bg-zinc-600"}`} />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
