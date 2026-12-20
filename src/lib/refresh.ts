import type { Game } from "./providers/types";

const HOUR = 3_600_000;

/**
 * How often (ms) a page showing these games should re-fetch, or null for never.
 * Upcoming games count too: a page opened before tip-off must notice the switch to live.
 */
export function refreshInterval(games: Pick<Game, "state" | "startTime">[], now = Date.now(), liveMs = 20_000): number | null {
  if (games.some((g) => g.state === "in")) return liveMs;
  const upcoming = games.filter((g) => g.state === "pre");
  if (upcoming.length === 0) return null;
  // Unparseable start time -> NaN -> falls through to the slow tier.
  const soonest = Math.min(...upcoming.map((g) => Date.parse(g.startTime) - now));
  if (soonest <= HOUR) return 20_000;
  if (soonest <= 3 * HOUR) return 60_000;
  return 300_000;
}
