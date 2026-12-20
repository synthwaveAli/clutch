type Lines = { home: number; away: number; draw?: number };

const implied = (ml: number) => (ml < 0 ? -ml / (-ml + 100) : 100 / (ml + 100));

/** American moneylines -> win probabilities, normalised so the bookmaker's margin is removed. */
export function fromMoneylines(l: Lines): { home: number; away: number; draw?: number } | null {
  const vals = [l.home, l.away, ...(l.draw === undefined ? [] : [l.draw])];
  if (vals.some((v) => typeof v !== "number" || !Number.isFinite(v) || v === 0)) return null;
  const raw = vals.map(implied);
  const total = raw.reduce((a, b) => a + b, 0);
  const [home, away, draw] = raw.map((r) => r / total);
  return draw === undefined ? { home, away } : { home, away, draw };
}
