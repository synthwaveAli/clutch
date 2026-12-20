"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useFavoritePlayers } from "@/lib/useFavoritePlayers";
import PlayerAvatar from "./PlayerAvatar";
import StarPlayer from "./StarPlayer";
import StatusBadge from "./StatusBadge";

type Card = { key: string; leagueId: string; id: string; name: string; headshot?: string; team?: string; position?: string; status?: string; period?: string; stats: { label: string; value: string }[] };
type Result = { key: string; cards: Card[] } | { key: string; error: true };

/** Starred players with their latest season line; each links to the full stats page. */
export default function MyPlayers() {
  const { players } = useFavoritePlayers();
  const [result, setResult] = useState<Result | null>(null);
  const key = players.map((p) => p.key).join(",");

  useEffect(() => {
    if (!key) return;
    const ctl = new AbortController();
    fetch(`/api/my-players?ids=${encodeURIComponent(key)}`, { signal: ctl.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((d: { players: Card[] }) => setResult({ key, cards: d.players }))
      .catch((e) => e.name !== "AbortError" && setResult({ key, error: true }));
    return () => ctl.abort();
  }, [key]);

  const current = result && result.key === key ? result : null;
  const cards = current && "cards" in current ? current.cards : [];
  const byKey = new Map(cards.map((c) => [c.key, c]));

  return (
    <section className="space-y-3">
      <h2 className="font-display text-3xl uppercase tracking-tighter">My players</h2>
      {players.length === 0 && (
        <p className="text-zinc-500">Follow a player to check their stats here. <Link href="/search" className="text-red-500">Find players →</Link></p>
      )}
      {players.length > 0 && !current && <p className="text-zinc-500">Loading stats…</p>}
      {current && "error" in current && <p className="text-red-500">Couldn&apos;t load player stats. Try again shortly.</p>}
      <div className="grid gap-3 sm:grid-cols-2">
        {players.map((fp) => {
          const c = byKey.get(fp.key);
          return (
            <Link key={fp.key} href={`/${fp.leagueId}/player/${fp.id}`} className="invert-hover block border-2 border-zinc-100 p-4">
              <div className="flex items-center gap-3">
                <PlayerAvatar src={c?.headshot ?? fp.image} name={fp.name} className="h-12 w-12" />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-display text-lg uppercase leading-tight">{fp.name}</p>
                  <p className="truncate text-xs text-zinc-500">{[c?.team ?? fp.team, c?.position].filter(Boolean).join(" · ")}</p>
                </div>
                {c?.status && <StatusBadge status={c.status} />}
                <StarPlayer compact player={fp} />
              </div>
              {c && c.stats.length > 0 && (
                <dl className="mt-3 grid grid-cols-3 gap-2 border-t border-zinc-700 pt-3 text-center">
                  {c.stats.map((s) => (
                    <div key={s.label}>
                      <dd className="font-display text-lg tabular-nums">{s.value}</dd>
                      <dt className="text-[10px] uppercase tracking-widest text-zinc-500">{s.label}</dt>
                    </div>
                  ))}
                </dl>
              )}
              {c && c.stats.length === 0 && <p className="mt-3 text-xs text-zinc-500">No season stats from our data source.</p>}
            </Link>
          );
        })}
      </div>
    </section>
  );
}
