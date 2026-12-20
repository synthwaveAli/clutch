"use client";
import Link from "next/link";
import { useState } from "react";
import type { PlayerGameLog as Log } from "@/lib/providers/types";
import { useFavorites } from "@/lib/useFavorites";
import { useSpoilerMode } from "@/lib/useSpoilerMode";

const when = (iso: string) => (iso ? new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "America/New_York" }) : "");

/** Recent games. Results and scores hide in spoiler-free mode when the player's team is starred. */
export default function PlayerGameLog({ leagueId, teamId, logs }: { leagueId: string; teamId?: string; logs: Log[] }) {
  const { favs } = useFavorites();
  const [spoilerFree] = useSpoilerMode();
  const [revealed, setRevealed] = useState(false);
  const hide = spoilerFree && !revealed && Boolean(teamId) && favs.includes(`${leagueId}:${teamId}`);
  const blocks = logs.filter((l) => l.rows.length > 0);
  if (blocks.length === 0) return null;

  return (
    <section className="space-y-4">
      <div className="flex items-baseline justify-between">
        <h2 className="font-display text-xl uppercase tracking-tight">Recent games</h2>
        {hide && <button type="button" onClick={() => setRevealed(true)} className="text-xs text-red-500">Spoiler-free mode is on · show results</button>}
      </div>
      {blocks.map((b) => (
        <div key={b.title} className="overflow-x-auto">
          {blocks.length > 1 && <p className="mb-1 text-xs uppercase tracking-wide text-zinc-500">{b.title}</p>}
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs uppercase tracking-wide text-zinc-500">
                <th className="py-1 pr-3 font-normal">Date</th>
                <th className="py-1 pr-3 font-normal">Opp</th>
                <th className="py-1 pr-3 font-normal">Result</th>
                {b.labels.map((l, i) => <th key={`${l}${i}`} className="px-2 py-1 text-right font-normal">{l}</th>)}
              </tr>
            </thead>
            <tbody>
              {b.rows.map((r) => (
                <tr key={r.gameId} className="border-t border-zinc-900">
                  <td className="whitespace-nowrap py-2 pr-3 text-zinc-500">
                    <Link href={`/${leagueId}/game/${r.gameId}`} className="hover:text-red-500">{when(r.date)}</Link>
                  </td>
                  <td className="whitespace-nowrap py-2 pr-3">{r.atVs} {r.opponent}</td>
                  <td className="whitespace-nowrap py-2 pr-3 tabular-nums">
                    {hide ? "–" : <><span className={r.result === "W" ? "font-semibold text-emerald-400" : r.result === "L" ? "text-rose-400" : "text-zinc-500"}>{r.result}</span> {r.score}</>}
                  </td>
                  {r.values.map((v, i) => <td key={i} className="px-2 py-2 text-right tabular-nums">{v}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}
    </section>
  );
}
