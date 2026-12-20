import Link from "next/link";
import PlayerAvatar from "./PlayerAvatar";
import StatusBadge from "./StatusBadge";
import { ratePlayer, summaryLine } from "@/lib/rating";
import type { PlayerLine, TeamPlayers } from "@/lib/providers/types";

type Rated = PlayerLine & { rating: number };

function Row({ p, sport, leagueId, statuses }: { p: Rated; sport: string; leagueId: string; statuses?: Record<string, string> }) {
  return (
    <li className="flex items-center gap-3 py-2">
      <PlayerAvatar src={p.headshot} name={p.name} className="h-9 w-9" />
      <div className="min-w-0 flex-1">
        <p className="truncate">
          <Link href={`/${leagueId}/player/${p.id}`} className="hover:text-red-500">{p.name}</Link>
          {p.position && <span className="ml-1.5 text-xs text-zinc-500">{p.position}</span>}
          {statuses && <span className="ml-2"><StatusBadge status={statuses[p.id]} /></span>}
        </p>
        <p className="text-xs text-zinc-500 tabular-nums">{summaryLine(sport, p.stats)}</p>
      </div>
      <span
        title="Rating (calculated)"
        className={`shrink-0 px-2 py-0.5 text-sm font-bold tabular-nums ${p.rating >= 7.5 ? "bg-emerald-500 font-semibold text-black" : p.rating < 5 ? "bg-rose-500/20 text-rose-400" : "bg-zinc-800"}`}
      >
        {p.rating.toFixed(1)}
      </span>
    </li>
  );
}

export default function PlayerRatings({ leagueId, sport, players, statuses }: { leagueId: string; sport: string; players: TeamPlayers[]; statuses?: Record<string, string> }) {
  const teams = players
    .map((t) => ({
      team: t.team,
      rated: t.players
        .map((p) => ({ ...p, rating: ratePlayer(sport, p.stats) }))
        .filter((p): p is Rated => p.rating !== null)
        .sort((a, b) => b.rating - a.rating),
    }))
    .filter((t) => t.rated.length > 0);
  if (teams.length === 0) return null;
  const top = teams.flatMap((t) => t.rated.map((p) => ({ ...p, team: t.team }))).reduce((a, b) => (b.rating > a.rating ? b : a));
  return (
    <section className="space-y-3 text-sm">
      <h2 className="font-display text-xl uppercase tracking-tight">Players</h2>
      <Link href={`/${leagueId}/player/${top.id}`} className="invert-hover flex items-center gap-4 border-2 border-emerald-500 p-4">
        <PlayerAvatar src={top.headshot} name={top.name} className="h-16 w-16" />
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-black uppercase tracking-widest text-emerald-400">Top performer</p>
          <p className="truncate font-display text-xl uppercase leading-tight">{top.name}</p>
          <p className="truncate text-xs text-zinc-400">{top.team} · {summaryLine(sport, top.stats)}</p>
        </div>
        <span className="font-display text-4xl tabular-nums text-emerald-400">{top.rating.toFixed(1)}</span>
      </Link>
      <div className="grid gap-4 sm:grid-cols-2">
        {teams.map((t) => (
          <div key={t.team} className="border-2 border-zinc-800 p-4">
            <p className="mb-1 font-medium">{t.team}</p>
            <ul className="divide-y divide-zinc-800/60">
              {t.rated.slice(0, 3).map((p) => <Row key={p.id} p={p} sport={sport} leagueId={leagueId} statuses={statuses} />)}
            </ul>
            {t.rated.length > 3 && (
              <details className="mt-2">
                <summary className="cursor-pointer text-xs text-red-500">All players ({t.rated.length})</summary>
                <ul className="mt-1 divide-y divide-zinc-800/60">
                  {t.rated.slice(3).map((p) => <Row key={p.id} p={p} sport={sport} leagueId={leagueId} statuses={statuses} />)}
                </ul>
              </details>
            )}
          </div>
        ))}
      </div>
      <p className="text-xs text-zinc-500">Ratings are calculated from box-score stats (0–10).</p>
    </section>
  );
}
