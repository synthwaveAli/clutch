// ESPN supplies no player ratings, so these are calculated from box-score stats.
// 5 is an average line; each sport adds weighted stats around that, clamped to 0-10.

type Stats = Record<string, string>;
type Weights = Record<string, number>;

/** Leading number of a stat string: "28" -> 28, "3-7" -> 3, "+2" -> 2, "--" or "" -> 0. */
export function num(s: string | undefined): number {
  const n = parseFloat((s ?? "").replace("+", ""));
  return Number.isFinite(n) ? n : 0;
}

const clamp = (n: number) => Math.round(Math.min(10, Math.max(0, n)) * 10) / 10;
const weighted = (stats: Stats, w: Weights) => Object.entries(w).reduce((sum, [k, v]) => sum + num(stats[k]) * v, 0);

const HOCKEY: Weights = { G: 1.5, A: 0.8, "+/-": 0.3, SOG: 0.1, SV: 0.1, GA: -0.6 };
const SOCCER: Weights = { G: 1.5, A: 1, SHOT: 0.1, SOG: 0.3, SV: 0.3, GA: -0.4, YC: -0.5, RC: -2, OG: -1.5 };
const FOOTBALL: Weights = {
  "passing.YDS": 0.02, "passing.TD": 1.5, "passing.INT": -2,
  "rushing.YDS": 0.05, "rushing.TD": 1.5, "receiving.YDS": 0.05, "receiving.TD": 1.5,
  "fumbles.LOST": -2, "defensive.TOT": 0.3, "defensive.SACKS": 1.5, "interceptions.INT": 2,
};
const BASEBALL: Weights = {
  "batting.H": 0.8, "batting.R": 0.5, "batting.RBI": 0.8, "batting.HR": 1.5, "batting.BB": 0.3, "batting.K": -0.3,
  "pitching.IP": 0.6, "pitching.K": 0.3, "pitching.ER": -1.2,
};

/** 0-10 rating (one decimal), or null if the player did not play or the sport is unsupported. */
export function ratePlayer(sport: string, stats: Stats): number | null {
  if (Object.keys(stats).length === 0) return null;
  switch (sport) {
    case "basketball": {
      if (num(stats.MIN) <= 0) return null;
      const [made, att] = (stats.FG ?? "").split("-").map(num);
      const missed = Math.max(0, (att ?? 0) - (made ?? 0));
      const raw = num(stats.PTS) * 0.25 + num(stats.REB) * 0.3 + num(stats.AST) * 0.4 + num(stats.STL) * 0.8 + num(stats.BLK) * 0.7 - num(stats.TO) * 0.6 - missed * 0.2;
      return clamp(4 + raw * 0.5);
    }
    case "hockey": return clamp(5 + weighted(stats, HOCKEY) * 0.6);
    case "soccer": return clamp(5.5 + weighted(stats, SOCCER) * 0.7);
    case "football": return clamp(5 + weighted(stats, FOOTBALL) * 0.35);
    case "baseball": return clamp(5 + weighted(stats, BASEBALL) * 0.5);
    default: return null;
  }
}

const HEADLINES: Record<string, [string, string][]> = {
  basketball: [["PTS", "pts"], ["REB", "reb"], ["AST", "ast"], ["STL", "stl"], ["BLK", "blk"]],
  hockey: [["G", "g"], ["A", "a"], ["SOG", "sog"], ["SV", "sv"]],
  soccer: [["G", "g"], ["A", "a"], ["SOG", "sog"], ["SV", "sv"]],
  football: [["passing.YDS", "pass yds"], ["passing.TD", "pass td"], ["rushing.YDS", "rush yds"], ["receiving.YDS", "rec yds"], ["defensive.TOT", "tkl"], ["defensive.SACKS", "sck"]],
  baseball: [["batting.H", "h"], ["batting.HR", "hr"], ["batting.RBI", "rbi"], ["pitching.IP", "ip"], ["pitching.K", "k"]],
};

/** Up to three non-zero headline stats, e.g. "28 pts · 7 reb · 5 ast"; "–" when there are none. */
export function summaryLine(sport: string, stats: Stats): string {
  const parts = (HEADLINES[sport] ?? [])
    .filter(([k]) => num(stats[k]) > 0)
    .slice(0, 3)
    .map(([k, label]) => `${num(stats[k])} ${label}`);
  return parts.length ? parts.join(" · ") : "–";
}
