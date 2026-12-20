"use client";
import { useState } from "react";
import SpoilerToggle from "./SpoilerToggle";
import { useFavorites } from "@/lib/useFavorites";
import { useSpoilerMode } from "@/lib/useSpoilerMode";
import Link from "next/link";
import type { Game } from "@/lib/providers/types";
import GameCard from "./GameCard";

export default function GameList({ games }: { games: Game[] }) {
  const { favs, toggle } = useFavorites();
  const [spoilerFree] = useSpoilerMode();
  const [revealed, setRevealed] = useState<string[]>([]);
  const key = (g: Game, t: { id: string }) => `${g.leagueId}:${t.id}`;
  const isFav = (g: Game) => favs.includes(key(g, g.home)) || favs.includes(key(g, g.away));

  const rank = { in: 0, pre: 1, post: 2 } as const;
  const mine = games.filter(isFav).sort((a, b) => rank[a.state] - rank[b.state]);
  const others = games.filter((g) => !isFav(g));
  const live = others.filter((g) => g.state === "in");
  const rest = others.filter((g) => g.state !== "in");
  const card = (g: Game) => (
    <GameCard
      key={g.id}
      game={g}
      favs={favs}
      onToggle={(t) => toggle(key(g, { id: t }))}
      hidden={spoilerFree && isFav(g) && g.state !== "pre" && !revealed.includes(g.id)}
      onReveal={() => setRevealed((r) => [...r, g.id])}
    />
  );
  const heading = (label: React.ReactNode, count?: number) => (
    <h2 className="flex items-center gap-2 font-display text-2xl uppercase tracking-tight">
      {label}
      {count !== undefined && <span className="bg-red-500 px-2 py-0.5 text-xs font-black text-black">{count}</span>}
    </h2>
  );

  return (
    <div className="space-y-8">
      <section className="space-y-3" aria-label="My teams">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {heading(<><span className="text-red-500">★</span> My teams</>, favs.length > 0 ? mine.length : undefined)}
          <SpoilerToggle />
        </div>
        {favs.length === 0 && (
          <p className="slide-in border-2 border-dashed border-zinc-700 p-5 text-sm text-zinc-400">
            Tap <span className="text-amber-400">☆</span> next to any team to pin its games here.{" "}
            <Link href="/welcome" className="font-black uppercase tracking-widest text-red-500 hover:text-zinc-100">Pick your teams →</Link>
          </p>
        )}
        {favs.length > 0 && mine.length === 0 && <p className="border-2 border-dashed border-zinc-800 p-5 text-sm text-zinc-500">None of your teams play on this day.</p>}
        {mine.length > 0 && <div className="grid gap-3 sm:grid-cols-2">{mine.map(card)}</div>}
      </section>

      {games.length === 0 && <p className="text-zinc-500">No games on this day.</p>}
      {live.length > 0 && (
        <section className="space-y-3">
          <h2 className="flex items-center gap-2 font-display text-2xl uppercase tracking-tight text-red-500">
            <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-red-500" aria-hidden /> Live now <span className="text-sm text-zinc-500">({live.length})</span>
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">{live.map(card)}</div>
        </section>
      )}
      {rest.length > 0 && (
        <section className="space-y-3">
          {heading(mine.length > 0 || live.length > 0 ? "Other games" : "All games")}
          <div className="grid gap-3 sm:grid-cols-2">{rest.map(card)}</div>
        </section>
      )}
    </div>
  );
}
