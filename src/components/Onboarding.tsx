"use client";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { LEAGUES } from "@/lib/leagues";
import { useFavoritePlayers } from "@/lib/useFavoritePlayers";
import { useFavorites } from "@/lib/useFavorites";
import { useOnboarded } from "@/lib/useOnboarded";
import { useSpoilerMode } from "@/lib/useSpoilerMode";
import type { DirectoryTeam } from "@/lib/teamDirectory";
import Portal from "./Portal";
import SearchBox from "./SearchBox";
import TeamLogo from "./TeamLogo";

type Directory = Record<string, DirectoryTeam[] | "error">;

/** Full-screen first-run flow: leagues → that league's teams → players. Any number of teams can be starred. */
export default function Onboarding() {
  const router = useRouter();
  const { favs, toggle } = useFavorites();
  const { players } = useFavoritePlayers();
  const [, setOnboarded] = useOnboarded();
  const [spoilerFree, setSpoilerFree] = useSpoilerMode();
  const [active, setActive] = useState<string | null>(LEAGUES[0]?.id ?? null);
  const [dir, setDir] = useState<Directory>({});
  const [leaving, setLeaving] = useState(false);
  const inflight = useRef(new Set<string>());
  const teamsRef = useRef<HTMLElement>(null);
  const n = favs.length + players.length;

  const load = (id: string) => {
    if (inflight.current.has(id)) return;
    inflight.current.add(id);
    fetch(`/api/teams?league=${id}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((d: { teams: DirectoryTeam[] }) => setDir((cur) => ({ ...cur, [id]: d.teams })))
      .catch(() => {
        inflight.current.delete(id); // allow a retry
        setDir((cur) => ({ ...cur, [id]: "error" }));
      });
  };

  // Teams already starred in an earlier visit still need names and logos for the tray.
  const starredLeagues = [...new Set(favs.map((f) => f.split(":")[0]!))].join(",");
  useEffect(() => {
    for (const id of starredLeagues.split(",").filter(Boolean)) load(id);
  }, [starredLeagues]);

  const open = (id: string) => {
    if (dir[id] === "error") {
      inflight.current.delete(id);
      setDir((cur) => Object.fromEntries(Object.entries(cur).filter(([k]) => k !== id)));
    }
    setActive(id);
    load(id);
    // Bring the team list into view without a jarring jump.
    requestAnimationFrame(() => teamsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };

  const finish = (to: string) => {
    setLeaving(true);
    setOnboarded(true);
    setTimeout(() => router.push(to), 450);
  };

  const league = LEAGUES.find((l) => l.id === active);
  const current = active ? dir[active] : undefined;
  const loadingTeams = Boolean(active) && current === undefined;
  const tray = favs.flatMap((key) => {
    const [lid, tid] = key.split(":");
    const t = Array.isArray(dir[lid!]) ? (dir[lid!] as DirectoryTeam[]).find((x) => x.id === tid) : undefined;
    return t ? [{ key, ...t }] : [];
  });

  useEffect(() => {
    if (LEAGUES[0]) load(LEAGUES[0].id);
  }, []);

  // The page behind must not scroll while the full-screen flow is open.
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev; };
  }, []);

  return (
    <Portal>
    <div className={`fixed inset-0 z-[60] overflow-y-auto overflow-x-hidden bg-[#0a0a0a] pb-24 transition-transform duration-[450ms] ease-[cubic-bezier(.7,0,.3,1)] ${leaving ? "-translate-y-full" : ""}`}>
      <div className="mx-auto max-w-xl px-5 pt-8">
        <h1 className="font-display text-3xl uppercase leading-none tracking-tight sm:text-4xl">Pick your teams</h1>
        <p className="mt-2 text-sm text-zinc-400">Starred teams show first on every scoreboard. Free, no account.</p>

        {tray.length > 0 && (
          <ul className="mt-4 flex flex-wrap gap-2" aria-label="Picked teams">
            {tray.map((t) => (
              <li key={t.key}>
                <button type="button" onClick={() => toggle(t.key)} aria-label={`Remove ${t.name}`} className="flex items-center gap-1.5 rounded-full bg-red-500 py-1 pl-1.5 pr-3 text-xs font-bold text-black hover:bg-red-400">
                  <TeamLogo src={t.logo} className="h-5 w-5 object-contain" /> {t.name} <span aria-hidden>×</span>
                </button>
              </li>
            ))}
          </ul>
        )}

        <nav className="-mx-5 mt-6 flex gap-2 overflow-x-auto px-5 pb-2" aria-label="Leagues">
          {LEAGUES.map((l) => {
            const c = favs.filter((f) => f.startsWith(`${l.id}:`)).length;
            const on = l.id === active;
            return (
              <button
                key={l.id}
                type="button"
                onClick={() => open(l.id)}
                onPointerEnter={() => load(l.id)}
                aria-pressed={on}
                className={`shrink-0 whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-bold transition-colors ${on ? "border-red-500 bg-red-500 text-black" : "border-zinc-700 text-zinc-300 hover:border-zinc-400"}`}
              >
                {l.label}{l.womens && " (W)"}{c > 0 && <span className={`ml-1.5 ${on ? "text-black/70" : "text-red-500"}`}>{c}</span>}
              </button>
            );
          })}
        </nav>

        <section ref={teamsRef} className="mt-3" aria-label="Teams" aria-live="polite">
          {league && loadingTeams && (
            <ul aria-label="Loading teams" className="grid grid-cols-2 gap-2">
              {Array.from({ length: 8 }, (_, i) => <li key={i} className="h-14 animate-pulse rounded-lg bg-zinc-900" />)}
            </ul>
          )}
          {league && current === "error" && (
            <p className="text-sm text-zinc-400">Couldn&apos;t load {league.label} teams. <button type="button" onClick={() => open(league.id)} className="font-bold text-red-500 underline">Try again</button></p>
          )}
          {league && Array.isArray(current) && current.length === 0 && <p className="text-sm text-zinc-500">No teams listed for {league.label} right now.</p>}
          {league && Array.isArray(current) && current.length > 0 && (
            <ul key={league.id} className="grid grid-cols-2 gap-2">
              {current.map((t) => {
                const key = `${league.id}:${t.id}`;
                const on = favs.includes(key);
                return (
                  <li key={t.id}>
                    <button
                      type="button"
                      onClick={() => toggle(key)}
                      aria-pressed={on}
                      className={`flex h-14 w-full items-center gap-3 rounded-lg border px-3 text-left transition-colors ${on ? "border-red-500 bg-red-500/10" : "border-zinc-800 hover:border-zinc-600"}`}
                    >
                      <TeamLogo src={t.logo} className="h-8 w-8 shrink-0 object-contain" />
                      <span className="line-clamp-2 min-w-0 flex-1 text-sm font-semibold leading-tight">{t.name}</span>
                      {on && <span className="text-red-500" aria-hidden>✓</span>}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <details className="mt-8 border-t border-zinc-800 pt-4">
          <summary className="cursor-pointer text-sm font-bold text-zinc-400 hover:text-zinc-100">More options: players, spoiler-free</summary>
          <div className="mt-4 space-y-5">
            <div>
              <p className="mb-2 text-sm text-zinc-500">Follow a player: search and tap ☆.</p>
              <SearchBox inline starPlayers />
            </div>
            <label className="flex cursor-pointer items-center justify-between gap-4">
              <span className="text-sm"><b className="block">Spoiler-free mode</b><span className="text-zinc-500">Hide scores for your teams until you tap.</span></span>
              <input type="checkbox" checked={spoilerFree} onChange={(e) => setSpoilerFree(e.target.checked)} className="h-5 w-5 accent-red-500" />
            </label>
          </div>
        </details>
      </div>
    </div>

    {/* A sibling of the sliding screen (not a child), so the screen's transform can't drag this fixed bar along. */}
    <div className={`fixed inset-x-0 bottom-0 z-[61] border-t border-zinc-800 bg-[#0a0a0a] transition-transform duration-300 ${leaving ? "translate-y-full" : ""}`}>
      <div className="mx-auto flex max-w-xl items-center gap-3 px-5 py-3">
        <button type="button" onClick={() => finish("/nba")} className="text-sm font-bold text-zinc-500 hover:text-zinc-100">Skip</button>
        <button
          type="button"
          disabled={n === 0 || leaving}
          onClick={() => finish("/my-teams")}
          className={`flex-1 rounded-lg py-3 text-sm font-black uppercase tracking-wide transition-colors ${n ? "bg-red-500 text-black hover:bg-red-400" : "cursor-not-allowed bg-zinc-900 text-zinc-600"}`}
        >
          {n ? `Continue (${n})` : "Pick a team"}
        </button>
      </div>
    </div>
    </Portal>
  );
}
