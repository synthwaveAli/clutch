"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { SearchResults } from "@/lib/providers/types";
import PlayerAvatar from "./PlayerAvatar";
import StarPlayer from "./StarPlayer";
import TeamLogo from "./TeamLogo";

type State = { q: string; results?: SearchResults; error?: boolean };

/** Debounced team/player search. `inline` renders results in the page flow (search page); otherwise a dropdown. */
export default function SearchBox({ inline = false, autoFocus = false, starPlayers = false }: { inline?: boolean; autoFocus?: boolean; starPlayers?: boolean }) {
  const [q, setQ] = useState("");
  const [state, setState] = useState<State | null>(null);
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const term = q.trim();

  useEffect(() => {
    if (term.length < 2) return;
    const ctl = new AbortController();
    const t = setTimeout(() => {
      fetch(`/api/search?q=${encodeURIComponent(term)}`, { signal: ctl.signal })
        .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
        .then((results: SearchResults) => setState({ q: term, results }))
        .catch((e) => e.name !== "AbortError" && setState({ q: term, error: true }));
    }, 250);
    return () => { clearTimeout(t); ctl.abort(); };
  }, [term]);

  useEffect(() => {
    const close = (e: MouseEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const current = state && state.q === term ? state : null;
  const r = current?.results;
  const empty = r && r.teams.length === 0 && r.players.length === 0;
  const show = term.length >= 2 && (inline || open);
  const pick = () => { setOpen(false); setQ(""); };

  const panel = show && (
    <div className={inline ? "mt-4 space-y-4" : "absolute left-0 right-0 top-full z-20 mt-2 max-h-[70vh] overflow-y-auto border-2 border-zinc-100 bg-[#0a0a0a] p-2"}>
      {!current && <p className="px-2 py-1 text-sm text-zinc-500">Searching…</p>}
      {current?.error && <p className="px-2 py-1 text-sm text-red-500">Search isn&apos;t working right now. Try again.</p>}
      {empty && (
        <p className="px-2 py-1 text-sm text-zinc-500">
          No teams or players found for “{term}”.
          {r?.didYouMean && r.didYouMean.toLowerCase() !== term.toLowerCase() && (
            <> Did you mean <button type="button" onClick={() => setQ(r.didYouMean!)} className="text-red-500 underline">{r.didYouMean}</button>?</>
          )}
          {r?.unsupportedLeagues && <> There are matches in {r.unsupportedLeagues.join(" and ")}, which we don&apos;t cover yet.</>}
        </p>
      )}
      {r && r.teams.length > 0 && (
        <section>
          <h3 className="px-2 text-xs uppercase tracking-wide text-zinc-500">Teams</h3>
          <ul>{r.teams.map((t) => (
            <li key={`${t.leagueId}:${t.id}`}>
              <Link href={`/${t.leagueId}/team/${t.id}`} onClick={pick} className="flex items-center gap-2 px-2 py-2 hover:bg-zinc-900">
                <TeamLogo src={t.logo} className="h-6 w-6" />
                <span className="min-w-0 flex-1 truncate">{t.name}</span>
                <span className="text-xs text-zinc-500">{t.leagueLabel}</span>
              </Link>
            </li>
          ))}</ul>
        </section>
      )}
      {r && r.players.length > 0 && (
        <section>
          <h3 className="px-2 text-xs uppercase tracking-wide text-zinc-500">Players</h3>
          <ul>{r.players.map((p) => (
            <li key={`${p.leagueId}:${p.id}`} className="flex items-center">
              <Link href={`/${p.leagueId}/player/${p.id}`} onClick={pick} className="flex min-w-0 flex-1 items-center gap-2 px-2 py-2 hover:bg-zinc-900">
                <PlayerAvatar src={p.image} name={p.name} />
                <span className="min-w-0 flex-1 truncate">{p.name}{p.team && <span className="ml-1.5 text-xs text-zinc-500">{p.team}</span>}</span>
                <span className="text-xs text-zinc-500">{p.leagueLabel}</span>
              </Link>
              {starPlayers && <StarPlayer compact player={{ leagueId: p.leagueId, id: p.id, name: p.name, image: p.image, team: p.team }} />}
            </li>
          ))}</ul>
        </section>
      )}
    </div>
  );

  return (
    <div ref={box} className="relative w-full">
      <input
        type="search"
        value={q}
        autoFocus={autoFocus}
        onChange={(e) => { setQ(e.target.value); setOpen(true); }}
        onFocus={() => setOpen(true)}
        onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
        placeholder="Search teams and players"
        aria-label="Search teams and players"
        className="w-full border-2 border-zinc-700 bg-transparent px-4 py-2 text-sm outline-none focus:border-red-500"
      />
      {panel}
    </div>
  );
}
