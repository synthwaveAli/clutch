import { LEAGUES } from "./leagues";
import type { Game } from "./providers/types";

type Cfg =
  | { kind: "clock"; periods: number; len: number; scale: number } // len in minutes, clock counts down
  | { kind: "innings"; innings: number; scale: number }
  | { kind: "soccer"; scale: number }; // clock counts up, minutes

// "scale" = the score margin at which a game stops feeling close.
const CFG: Record<string, Cfg> = {
  nba: { kind: "clock", periods: 4, len: 12, scale: 20 },
  wnba: { kind: "clock", periods: 4, len: 10, scale: 15 },
  wcbb: { kind: "clock", periods: 4, len: 10, scale: 15 },
  nfl: { kind: "clock", periods: 4, len: 15, scale: 21 },
  nhl: { kind: "clock", periods: 3, len: 20, scale: 3 },
  mlb: { kind: "innings", innings: 9, scale: 5 },
  // Every soccer league in leagues.ts shares one config, so new leagues get the meter for free.
  ...Object.fromEntries(LEAGUES.filter((l) => l.sport === "soccer").map((l) => [l.id, { kind: "soccer", scale: 3 } as Cfg])),
};

// "5:32" -> 5.53 minutes; "34.5" -> seconds; "67'" / "45'+2'" -> minutes.
function clockMinutes(raw: string | undefined, kind: Cfg["kind"]): number {
  if (!raw) return 0;
  if (raw.includes(":")) {
    const [m, s] = raw.split(":");
    return (parseInt(m, 10) || 0) + (parseFloat(s) || 0) / 60;
  }
  const n = parseFloat(raw);
  if (Number.isNaN(n)) return 0;
  return kind === "soccer" ? n : n / 60;
}

/** Fraction of regulation played, 0..1. Overtime counts as 1. */
export function gameProgress(leagueId: string, period = 1, clock?: string): number {
  const cfg = CFG[leagueId];
  if (!cfg) return 0.5;
  if (cfg.kind === "innings") return Math.min(period / cfg.innings, 1);
  if (cfg.kind === "soccer") return Math.min(clockMinutes(clock, "soccer") / 90, 1);
  if (period > cfg.periods) return 1;
  const remaining = Math.min(Math.max(clockMinutes(clock, "clock"), 0), cfg.len);
  const elapsed = (period - 1) * cfg.len + (cfg.len - remaining);
  return Math.min(elapsed / (cfg.periods * cfg.len), 1);
}

/** 0-100 "worth watching" score for a live game, or null when it isn't live. */
export function excitement(game: Game): number | null {
  if (game.state !== "in") return null;
  const cfg = CFG[game.leagueId];
  if (!cfg) return null;
  const margin = Math.abs((parseInt(game.home.score, 10) || 0) - (parseInt(game.away.score, 10) || 0));
  const closeness = 1 - Math.min(margin / cfg.scale, 1);
  const progress = gameProgress(game.leagueId, game.period, game.clock);
  // Close games matter more as they near the end; early on, anything can still happen.
  return Math.round(100 * closeness * (0.35 + 0.65 * progress));
}

export function excitementLabel(score: number): string {
  if (score >= 75) return "Must watch";
  if (score >= 50) return "Good game";
  return "Casual";
}

export type FireTier = "hot" | "good";

// Finished games: how many points/goals decide "close". Low-scoring sports use a goals-and-total rule instead of a margin scale.
const LOW_SCORING_MIN_TOTAL: Record<string, number> = { nhl: 5, mlb: 7 };

/**
 * The flame shown beside a game: "hot" is a must-watch (or a game decided by a hair), "good" is close or entertaining.
 * Live games use the worth-watching meter; finished games use the final margin. Upcoming games get none.
 */
export function fireTier(game: Game): FireTier | null {
  if (game.state === "in") {
    const heat = excitement(game);
    return heat === null ? null : heat >= 75 ? "hot" : heat >= 50 ? "good" : null;
  }
  if (game.state !== "post") return null;
  const cfg = CFG[game.leagueId];
  if (!cfg) return null;
  const home = parseInt(game.home.score, 10);
  const away = parseInt(game.away.score, 10);
  if (Number.isNaN(home) || Number.isNaN(away)) return null;
  const margin = Math.abs(home - away);
  const total = home + away;
  if (cfg.scale >= 10) return margin <= Math.ceil(cfg.scale * 0.1) ? "hot" : margin <= Math.ceil(cfg.scale * 0.25) ? "good" : null;
  const minTotal = cfg.kind === "soccer" ? 3 : (LOW_SCORING_MIN_TOTAL[game.leagueId] ?? 5);
  return margin <= 1 && total >= minTotal ? "good" : null;
}

export function fireLabel(game: Game, tier: FireTier): string {
  if (game.state === "in") return tier === "hot" ? "Must watch" : "Good game";
  return tier === "hot" ? "Nail-biter" : "Close game";
}
