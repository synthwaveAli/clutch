"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { refreshInterval } from "@/lib/refresh";
import { useFavorites } from "@/lib/useFavorites";
import { useSpoilerMode } from "@/lib/useSpoilerMode";
import type { Game } from "@/lib/providers/types";
import GameCard from "./GameCard";
import SpoilerToggle from "./SpoilerToggle";

type Result = { key: string; games: Game[] } | { key: string; error: true };

export default function MyTeamsView() {
  const { favs, toggle } = useFavorites();
  const [spoilerFree] = useSpoilerMode();
  const [revealed, setRevealed] = useState<string[]>([]);
  const [result, setResult] = useState<Result | null>(null);
  const [tick, setTick] = useState(0);
  const key = favs.join(",");

  useEffect(() => {
    if (!key) return;
    const ctl = new AbortController();
    fetch(`/api/my-teams?favs=${encodeURIComponent(key)}`, { signal: ctl.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((d: { games: Game[] }) => setResult({ key, games: d.games }))
      .catch((e) => e.name !== "AbortError" && setResult({ key, error: true }));
    return () => ctl.abort();
  }, [key, tick]);

  const current = result && result.key === key ? result : null;
  const games = current && "games" in current ? current.games : [];
  const every = refreshInterval(games);
  useEffect(() => {
    if (every === null) return;
    const t = setInterval(() => setTick((n) => n + 1), every);
    return () => clearInterval(t);
  }, [every]);

  if (!key) {
    return (
      <p className="text-zinc-500">
        Star a team to see its games here. <Link href="/welcome" className="text-red-500">Pick your teams →</Link>
      </p>
    );
  }

  const cardFor = (g: Game) => {
    const isFav = favs.includes(`${g.leagueId}:${g.home.id}`) || favs.includes(`${g.leagueId}:${g.away.id}`);
    return (
      <GameCard
        key={`${g.leagueId}:${g.id}`}
        game={g}
        favs={favs}
        onToggle={(t) => toggle(`${g.leagueId}:${t}`)}
        hidden={spoilerFree && isFav && g.state !== "pre" && !revealed.includes(g.id)}
        onReveal={() => setRevealed((r) => [...r, g.id])}
      />
    );
  };
  const live = games.filter((g) => g.state === "in");
  const rest = games.filter((g) => g.state !== "in");

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <SpoilerToggle />
        <Link href="/welcome" className="text-red-500">Edit teams</Link>
      </div>
      {!current && <p className="text-zinc-500">Loading your games…</p>}
      {current && "error" in current && <p className="text-red-500">Couldn&apos;t load your games. Retrying shortly.</p>}
      {current && "games" in current && games.length === 0 && <p className="text-zinc-500">None of your teams play today.</p>}
      {live.length > 0 && (
        <section className="space-y-2">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-red-500">
            <span className="h-2 w-2 animate-pulse rounded-full bg-red-500" aria-hidden /> Live now ({live.length})
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">{live.map(cardFor)}</div>
        </section>
      )}
      {rest.length > 0 && (
        <section className="space-y-2">
          {live.length > 0 && <h2 className="text-sm font-semibold text-zinc-500">Other games</h2>}
          <div className="grid gap-3 sm:grid-cols-2">{rest.map(cardFor)}</div>
        </section>
      )}
    </div>
  );
}
