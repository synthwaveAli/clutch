"use client";
import { useState, type ReactNode } from "react";
import { useFavorites } from "@/lib/useFavorites";
import { useHydrated } from "@/lib/useHydrated";
import { useSpoilerMode } from "@/lib/useSpoilerMode";

type Props = { leagueId: string; homeId: string; awayId: string; homeName: string; awayName: string; state: "pre" | "in" | "post"; children: ReactNode };

/**
 * Spoiler-free mode for a game page opened directly: for a starred team, hides everything that reveals the
 * result (score, prediction, stats, ratings, recap, plays) until the user taps reveal.
 * Until hydration we cannot know, so the content stays invisible rather than flashing a score.
 */
export default function SpoilerGate({ leagueId, homeId, awayId, homeName, awayName, state, children }: Props) {
  const { favs } = useFavorites();
  const [spoilerFree] = useSpoilerMode();
  const hydrated = useHydrated();
  const [revealed, setRevealed] = useState(false);

  if (state === "pre") return <>{children}</>; // nothing to spoil yet
  if (!hydrated) return <div className="invisible" aria-hidden>{children}</div>;
  const starred = favs.includes(`${leagueId}:${homeId}`) || favs.includes(`${leagueId}:${awayId}`);
  if (spoilerFree && starred && !revealed) {
    return (
      <section className="border-2 border-dashed border-red-500/60 p-6 text-center">
        <p className="font-semibold">{awayName} @ {homeName}</p>
        <p className="mt-1 text-sm text-zinc-500">Spoiler-free mode is on. The score, stats and plays are hidden.</p>
        <button type="button" onClick={() => setRevealed(true)} className="mt-3 bg-red-500 px-4 py-1.5 text-sm font-black uppercase tracking-widest text-black">Reveal game</button>
      </section>
    );
  }
  return <>{children}</>;
}
