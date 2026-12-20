"use client";
import Link from "next/link";
import { excitement, fireLabel, fireTier } from "@/lib/excitement";
import type { Game, Team } from "@/lib/providers/types";
import Fire from "./Fire";
import RedCards from "./RedCards";

function Row({ t, show, fav, onToggle }: { t: Team; show: boolean; fav: boolean; onToggle: () => void }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="flex items-center gap-2 min-w-0">
        <button
          type="button"
          aria-label={fav ? `Remove ${t.name} from My Teams` : `Add ${t.name} to My Teams`}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onToggle();
          }}
          className={fav ? "text-amber-400" : "text-zinc-400 hover:text-amber-400"}
        >
          {fav ? "★" : "☆"}
        </button>
        {t.logo && /* eslint-disable-next-line @next/next/no-img-element */ <img src={t.logo} alt="" className="h-6 w-6" />}
        <span className={`truncate font-display uppercase tracking-tight ${show && t.winner ? "" : "font-normal opacity-90"}`}>{t.name}</span>
        <RedCards cards={t.redCards} />
      </div>
      <span className="font-display text-xl tabular-nums">{show ? t.score : "–"}</span>
    </div>
  );
}

type Props = {
  game: Game;
  favs: string[];
  onToggle: (teamId: string) => void;
  /** Spoiler-free mode is hiding this game's score. */
  hidden?: boolean;
  onReveal?: () => void;
};

export default function GameCard({ game, favs, onToggle, hidden = false, onReveal }: Props) {
  const showScore = game.state !== "pre" && !hidden;
  const isFav = (t: Team) => favs.includes(`${game.leagueId}:${t.id}`);
  // The meter and flame would leak how close it is, so spoiler-free mode hides them.
  const heat = hidden ? null : excitement(game);
  const tier = hidden ? null : fireTier(game);

  const body = (
    <>
      <div className="mb-2 flex items-center justify-between text-xs text-zinc-500">
        <span className={game.state === "in" ? "text-red-500 font-semibold" : ""}>
          {game.state === "in" ? "● LIVE · " : ""}
          {game.statusText}
        </span>
        {tier && (
          <span
            title={heat !== null ? `Worth-watching score: ${heat}/100` : undefined}
            className={`flex items-center gap-1.5 font-black uppercase tracking-widest ${tier === "hot" ? "text-orange-400" : "text-amber-400"}`}
          >
            <Fire tier={tier} />
            {fireLabel(game, tier)}
          </span>
        )}
      </div>
      <div className="space-y-2">
        <Row t={game.away} show={showScore} fav={isFav(game.away)} onToggle={() => onToggle(game.away.id)} />
        <Row t={game.home} show={showScore} fav={isFav(game.home)} onToggle={() => onToggle(game.home.id)} />
      </div>
      {hidden && <p className="mt-2 text-xs text-red-500">Score hidden · tap to reveal</p>}
    </>
  );

  const cls = "fire-host invert-hover block w-full border-2 border-zinc-700 p-4 text-left transition-colors hover:border-zinc-100";
  // A hidden card reveals on tap instead of navigating to a page full of spoilers.
  if (hidden) {
    return (
      <div role="button" tabIndex={0} onClick={onReveal} onKeyDown={(e) => e.key === "Enter" && onReveal?.()} className={`${cls} cursor-pointer`}>
        {body}
      </div>
    );
  }
  return (
    <Link href={`/${game.leagueId}/game/${game.id}`} className={cls}>
      {body}
    </Link>
  );
}
