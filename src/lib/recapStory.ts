import type { Game, Play } from "./providers/types";

export type Moment = { when: string; title: string; text?: string };
export type Story = { headline?: string; summary: string; moments: Moment[] };

/** "Q4", "P2", "2H", "Inn 7"... the label a fan expects for period `n` of a sport. */
export function periodLabel(sport: string, n: number): string {
  if (sport === "soccer") return n === 1 ? "1H" : n === 2 ? "2H" : "ET";
  if (sport === "hockey") return n <= 3 ? `P${n}` : "OT";
  if (sport === "baseball") return `Inn ${n}`;
  return n <= 4 ? `Q${n}` : `OT${n - 4 > 1 ? n - 4 : ""}`;
}

const clip = (v: unknown, max: number): string => (typeof v === "string" ? v.trim().slice(0, max) : "");

/** Turns the model's reply into a Story. Tolerates code fences and prose around the JSON; plain text becomes the summary. */
export function parseStory(raw: string): Story {
  const start = raw.indexOf("{");
  const end = raw.lastIndexOf("}");
  if (start !== -1 && end > start) {
    try {
      const j = JSON.parse(raw.slice(start, end + 1)) as Record<string, unknown>;
      const moments = (Array.isArray(j.moments) ? j.moments : [])
        .map((m: Record<string, unknown>) => ({ when: clip(m?.when, 24), title: clip(m?.title, 90), text: clip(m?.text, 240) || undefined }))
        .filter((m) => m.title)
        .slice(0, 8);
      const summary = clip(j.summary, 700);
      if (summary || moments.length) return { headline: clip(j.headline, 90) || undefined, summary, moments };
    } catch {
      // fall through to plain text
    }
  }
  return { summary: raw.trim().slice(0, 700), moments: [] };
}

const verb = (sport: string, margin: number, total: number): string => {
  if (sport === "soccer") return margin >= 3 ? "crush" : margin === 1 ? "edge" : "beat";
  const r = total ? margin / total : 0;
  return r < 0.03 ? "edge" : r < 0.09 ? "beat" : "rout";
};

/**
 * A story built only from the feed (no AI): a headline from the score and the last scoring plays of each period.
 * `plays` is newest-first, as the provider returns it.
 */
export function fallbackStory(game: Game, plays: Play[], sport: string): Story {
  const a = Number(game.away.score);
  const h = Number(game.home.score);
  if (game.state === "pre" || Number.isNaN(a) || Number.isNaN(h)) return { summary: "", moments: [] };
  const live = game.state === "in";
  const [w, l] = h >= a ? [game.home, game.away] : [game.away, game.home];
  const [ws, ls] = h >= a ? [h, a] : [a, h];
  const headline = a === h
    ? `${game.away.name} and ${game.home.name} ${live ? "level" : "draw"} at ${a}–${h}`
    : `${w.name} ${live ? "lead" : verb(sport, ws - ls, ws + ls)} ${l.name}, ${ws}–${ls}`;

  const scoring = plays.filter((p) => p.scoring && p.period).reverse();
  const periods = [...new Set(scoring.map((p) => p.period!))];
  const moments = periods
    .flatMap((n) => scoring.filter((p) => p.period === n).slice(-2))
    .map((p) => ({ when: `${periodLabel(sport, p.period!)} ${p.clock ?? ""}`.trim(), title: p.text }))
    .slice(-8);
  return { headline, summary: `${live ? "Live" : "Final"}: ${game.away.name} ${a}, ${game.home.name} ${h}.`, moments };
}
