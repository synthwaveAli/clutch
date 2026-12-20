import type { Game, Prediction } from "@/lib/providers/types";

const SOURCE = { live: "Live win probability", predictor: "Matchup predictor", odds: "Market odds" } as const;
const pct = (n: number) => `${Math.round(n * 100)}%`;

export default function WinPrediction({ game, prediction }: { game: Game; prediction?: Prediction }) {
  const p = prediction;
  if (!p) return null;
  const segs = [
    { key: "away", label: game.away.abbreviation || game.away.name, share: p.away, color: "bg-rose-500" },
    ...(p.draw ? [{ key: "draw", label: "Draw", share: p.draw, color: "bg-zinc-600" }] : []),
    { key: "home", label: game.home.abbreviation || game.home.name, share: p.home, color: "bg-emerald-500" },
  ];
  const top = segs.reduce((a, b) => (b.share > a.share ? b : a));
  return (
    <section className="space-y-2 text-sm">
      <h2 className="font-display text-xl uppercase tracking-tight">Win prediction</h2>
      <div className="border-2 border-zinc-800 p-4">
        <div className="flex h-2 gap-0.5 overflow-hidden rounded-full" role="img" aria-label={segs.map((s) => `${s.label} ${pct(s.share)}`).join(", ")}>
          {segs.map((s) => <div key={s.key} className={s.color} style={{ width: `${s.share * 100}%` }} />)}
        </div>
        <div className="mt-2 flex justify-between tabular-nums">
          {segs.map((s) => (
            <span key={s.key} className={s.key === top.key ? "font-semibold" : "text-zinc-500"}>
              {s.label} {pct(s.share)}
            </span>
          ))}
        </div>
        <p className="mt-2 text-xs text-zinc-500">{SOURCE[p.source]} · an estimate, not a guarantee</p>
      </div>
    </section>
  );
}
