import Link from "next/link";
import PlayerAvatar from "./PlayerAvatar";
import StatusBadge from "./StatusBadge";
import TeamLogo from "./TeamLogo";
import { headshotUrl } from "@/lib/headshot";
import type { League } from "@/lib/leagues";
import type { GameState, Lineup, LineupPlayer, Team } from "@/lib/providers/types";

function PlayerRow({ p, league, statuses, dim = false }: { p: LineupPlayer; league: League; statuses?: Record<string, string>; dim?: boolean }) {
  return (
    <li>
      <Link
        href={`/${league.id}/player/${p.id}`}
        className="group relative flex items-center gap-3 py-2 pl-3 pr-1 transition-colors before:absolute before:inset-y-1 before:left-0 before:w-0.5 before:origin-center before:scale-y-0 before:bg-red-500 before:transition-transform hover:bg-zinc-900 hover:before:scale-y-100"
      >
        <span className="relative shrink-0">
          <PlayerAvatar src={headshotUrl(league, p.id)} name={p.name} className={`h-11 w-11 border ${dim ? "border-zinc-800 opacity-80" : "border-zinc-600"} transition-transform duration-200 group-hover:scale-105`} />
          {p.jersey && <span className="absolute -bottom-1 -left-1 min-w-[1.15rem] border border-zinc-600 bg-[#0a0a0a] px-1 text-center text-[10px] font-black leading-4 tabular-nums">{p.jersey}</span>}
        </span>
        <span className={`min-w-0 flex-1 truncate text-sm ${dim ? "text-zinc-400" : "font-semibold"} group-hover:text-red-400`}>{p.name}</span>
        {statuses && <StatusBadge status={statuses[p.id] ?? p.status} />}
        {p.position && <span className="w-7 shrink-0 text-right text-[10px] font-black uppercase tracking-widest text-zinc-500">{p.position}</span>}
      </Link>
    </li>
  );
}

export default function Lineups({ league, state, lineups, statuses, teams = [] }: { league: League; state: GameState; lineups: Lineup[]; statuses?: Record<string, string>; teams?: Team[] }) {
  if (lineups.length === 0) {
    // Only upcoming games are "waiting"; a live or finished game with no data has nothing to wait for.
    if (state !== "pre") return null;
    return (
      <section className="space-y-3 text-sm">
        <h2 className="font-display text-xl uppercase tracking-tight">Lineups</h2>
        <p className="border-2 border-dashed border-zinc-700 p-4 text-zinc-500">Lineups will be shown when released</p>
      </section>
    );
  }
  return (
    <section className="space-y-3 text-sm">
      <h2 className="font-display text-xl uppercase tracking-tight">Lineups</h2>
      <div className="space-y-4">
        {lineups.map((l, i) => {
          const logo = teams.find((t) => t.name === l.team)?.logo;
          return (
            <div key={l.team} className="slide-in border-2 border-zinc-700" style={{ "--d": `${i * 120}ms` } as React.CSSProperties}>
              <div className="flex items-center gap-3 border-b-2 border-zinc-700 bg-zinc-900/60 px-3 py-3">
                <TeamLogo src={logo} className="h-8 w-8 shrink-0 object-contain" />
                <p className="min-w-0 flex-1 truncate font-display text-sm uppercase leading-tight tracking-tight">{l.team}</p>
                {l.formation && <span className="bg-red-500 px-2 py-0.5 text-[11px] font-black tabular-nums text-black">{l.formation}</span>}
              </div>
              <div className="p-2">
                <p className="px-3 pb-1 pt-2 text-[10px] font-black uppercase tracking-widest text-zinc-500">Starters</p>
                {l.note && <p className="px-3 pb-1 text-xs text-zinc-500">{l.note}</p>}
                <ul>{l.starters.map((p) => <PlayerRow key={p.id} p={p} league={league} statuses={statuses} />)}</ul>
                {l.bench.length > 0 && (
                  <details className="group/bench mt-2 border-t border-zinc-800">
                    <summary className="flex cursor-pointer list-none items-center justify-between px-3 py-2.5 text-[10px] font-black uppercase tracking-widest text-red-500 transition-colors hover:text-zinc-100 [&::-webkit-details-marker]:hidden">
                      <span>Bench · {l.bench.length}</span>
                      <span aria-hidden className="transition-transform duration-300 group-open/bench:rotate-180">▾</span>
                    </summary>
                    <ul className="pb-1">{l.bench.map((p) => <PlayerRow key={p.id} p={p} league={league} statuses={statuses} dim />)}</ul>
                  </details>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
