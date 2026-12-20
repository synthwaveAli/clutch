"use client";
import Link from "next/link";
import { useState } from "react";
import TeamLogo from "@/components/TeamLogo";
import type { Game } from "@/lib/providers/types";
import { useFavorites } from "@/lib/useFavorites";
import { useSpoilerMode } from "@/lib/useSpoilerMode";

const when = (iso: string) => new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "America/New_York" });

function Row({ g, teamId, hideScore }: { g: Game; teamId: string; hideScore: boolean }) {
  const home = g.home.id === teamId;
  const me = home ? g.home : g.away;
  const opp = home ? g.away : g.home;
  const done = g.state === "post";
  return (
    <li>
      <Link href={`/${g.leagueId}/game/${g.id}`} className="flex items-center justify-between gap-3 py-2 hover:text-red-500">
        <span className="flex min-w-0 items-center gap-2">
          <span className="w-12 shrink-0 text-xs text-zinc-500">{when(g.startTime)}</span>
          <span className="text-xs text-zinc-500">{home ? "vs" : "@"}</span>
          <TeamLogo src={opp.logo} />
          <span className="truncate">{opp.name}</span>
        </span>
        <span className="shrink-0 text-right text-sm tabular-nums">
          {g.state === "pre" ? <span className="text-zinc-500">{g.statusText}</span>
            : hideScore ? <span className="text-zinc-500">–</span>
            : <>
                {done && <span className={`mr-1.5 font-semibold ${me.winner ? "text-emerald-400" : opp.winner ? "text-rose-400" : "text-zinc-500"}`}>{me.winner ? "W" : opp.winner ? "L" : "T"}</span>}
                {me.score}–{opp.score}
                {g.state === "in" && <span className="ml-1.5 text-red-500">● Live</span>}
              </>}
        </span>
      </Link>
    </li>
  );
}

export default function TeamSchedule({ leagueId, teamId, games }: { leagueId: string; teamId: string; games: Game[] }) {
  const { favs } = useFavorites();
  const [spoilerFree] = useSpoilerMode();
  const [revealed, setRevealed] = useState(false);
  const hideScore = spoilerFree && favs.includes(`${leagueId}:${teamId}`) && !revealed;
  const byDate = (a: Game, b: Game) => Date.parse(a.startTime) - Date.parse(b.startTime);
  const upcoming = games.filter((g) => g.state !== "post").sort(byDate);
  const results = games.filter((g) => g.state === "post").sort((a, b) => byDate(b, a));

  return (
    <div className="space-y-6">
      {upcoming.length > 0 && (
        <section>
          <h2 className="mb-1 font-semibold">Upcoming</h2>
          <ul className="divide-y divide-zinc-800/60">{upcoming.map((g) => <Row key={g.id} g={g} teamId={teamId} hideScore={hideScore} />)}</ul>
        </section>
      )}
      {results.length > 0 && (
        <section>
          <div className="mb-1 flex items-baseline justify-between">
            <h2 className="font-display text-xl uppercase tracking-tight">Results</h2>
            {hideScore && <button type="button" onClick={() => setRevealed(true)} className="text-xs text-red-500">Spoiler-free mode is on · show scores</button>}
          </div>
          <ul className="divide-y divide-zinc-800/60">{results.map((g) => <Row key={g.id} g={g} teamId={teamId} hideScore={hideScore} />)}</ul>
        </section>
      )}
      {games.length === 0 && <p className="text-zinc-500">No games on the schedule.</p>}
    </div>
  );
}
