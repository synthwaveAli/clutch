import Link from "next/link";
import type { Game, Team } from "@/lib/providers/types";
import { fireLabel, fireTier } from "@/lib/excitement";
import Fire from "./Fire";
import RedCards from "./RedCards";
import TeamLogo from "./TeamLogo";

function Side({ t, leagueId, game, align, digits }: { t: Team; leagueId: string; game: Game; align: "left" | "right"; digits: number }) {
  const over = game.state === "post";
  const other = t === game.home ? game.away : game.home;
  const lost = over && Number(t.score) < Number(other.score);
  return (
    <div className={`flex min-w-0 flex-col gap-3 ${align === "right" ? "items-end text-right" : "items-start"}`}>
      <Link href={`/${leagueId}/team/${t.id}`} className="group flex flex-col gap-3 outline-offset-4" style={{ alignItems: align === "right" ? "flex-end" : "flex-start" }}>
        <TeamLogo src={t.logo} className="slide-in object-contain transition-transform duration-300 group-hover:scale-110" style={{ width: "clamp(3.5rem, 14cqw, 7rem)", height: "clamp(3.5rem, 14cqw, 7rem)" }} />
        <span className="font-display uppercase leading-[1.05] tracking-tight group-hover:text-red-500" style={{ fontSize: "clamp(1rem, 4.6cqw, 1.9rem)", textWrap: "balance" }}>{t.name}</span>
      </Link>
      <RedCards cards={t.redCards} detail />
      <span key={t.score} className={`score-pop font-display leading-none tabular-nums ${lost ? "text-zinc-600" : ""}`} style={{ fontSize: SCORE_SIZE(digits) }}>
        {game.state === "pre" ? "–" : t.score}
      </span>
      {over && t.winner && <span className="bg-emerald-500 px-2 py-0.5 text-[11px] font-black uppercase tracking-widest text-black">Winner</span>}
    </div>
  );
}

/** Both scores share one size, chosen by the longest one, so 3-digit scores shrink just enough to sit side by side. Sized against the card width (cqw). */
const SCORE_SIZE = (digits: number) => (digits >= 3 ? "clamp(2.5rem, 16.5cqw, 7rem)" : "clamp(3rem, 22cqw, 9rem)");

/** The big scoreboard at the top of a game page: logos, giant scores, a share-of-score bar, and red cards for soccer. */
export default function GameHero({ game, children }: { game: Game; children?: React.ReactNode }) {
  const a = Number(game.away.score);
  const h = Number(game.home.score);
  const total = a + h;
  const tier = fireTier(game);
  const showBar = game.state !== "pre" && total > 0;
  const digits = Math.max(game.away.score.length, game.home.score.length);
  return (
    <section className="@container relative isolate overflow-hidden border-2 border-zinc-700 p-5 sm:p-8">
      <div className="hero-glow absolute -top-1/2 left-1/2 -z-10 h-[140%] w-[70%] -translate-x-1/2 rounded-full bg-red-600/25 blur-3xl" aria-hidden />
      <div className="mb-6 flex flex-wrap items-center justify-between gap-2 text-xs font-black uppercase tracking-widest">
        <span className={`inline-flex items-center gap-2 ${game.state === "in" ? "text-red-500" : "text-zinc-400"}`}>
          {game.state === "in" && <span className="h-2 w-2 animate-pulse rounded-full bg-red-500" aria-hidden />}
          {game.statusText}
        </span>
        {tier && (
          <span className={`inline-flex items-center gap-2 ${tier === "hot" ? "text-orange-400" : "text-amber-400"}`}>
            <Fire tier={tier} className="fire-always" /> {fireLabel(game, tier)}
          </span>
        )}
        {game.venue && <span className="text-zinc-500">{game.venue}</span>}
      </div>
      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 sm:gap-6">
        <Side t={game.away} leagueId={game.leagueId} game={game} align="left" digits={digits} />
        <span className="font-display text-xl text-zinc-600 sm:text-3xl" aria-hidden>{game.state === "pre" ? "VS" : "–"}</span>
        <Side t={game.home} leagueId={game.leagueId} game={game} align="right" digits={digits} />
      </div>
      {showBar && (
        <div className="mt-8 flex h-1.5 gap-0.5" role="img" aria-label={`${game.away.name} ${a}, ${game.home.name} ${h}`}>
          <div className="bar-r flex-1 origin-right" style={{ flexGrow: a || 0.01 }}><div className={`bar-grow-r h-full ${a >= h ? "bg-emerald-500" : "bg-rose-500/70"}`} /></div>
          <div className="bar-l flex-1 origin-left" style={{ flexGrow: h || 0.01 }}><div className={`bar-grow-l h-full ${h >= a ? "bg-emerald-500" : "bg-rose-500/70"}`} /></div>
        </div>
      )}
      {children && <div className="mt-6">{children}</div>}
    </section>
  );
}
