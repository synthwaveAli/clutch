/** Month grid helpers for the date picker. All dates are YYYY-MM-DD, computed in UTC so DST never shifts a day. */

export type YearMonth = { year: number; month: number }; // month is 0-11

export const toYearMonth = (iso: string): YearMonth => ({ year: Number(iso.slice(0, 4)), month: Number(iso.slice(5, 7)) - 1 });

export function shiftMonth(ym: YearMonth, delta: number): YearMonth {
  const d = new Date(Date.UTC(ym.year, ym.month + delta, 1));
  return { year: d.getUTCFullYear(), month: d.getUTCMonth() };
}

export const monthLabel = (ym: YearMonth) =>
  new Date(Date.UTC(ym.year, ym.month, 1)).toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" });

const pad = (n: number) => String(n).padStart(2, "0");

/** Weeks (Sunday first) for a month; days outside the month are null. */
export function monthMatrix(ym: YearMonth): (string | null)[][] {
  const first = new Date(Date.UTC(ym.year, ym.month, 1)).getUTCDay();
  const days = new Date(Date.UTC(ym.year, ym.month + 1, 0)).getUTCDate();
  const cells: (string | null)[] = [
    ...Array<null>(first).fill(null),
    ...Array.from({ length: days }, (_, i) => `${ym.year}-${pad(ym.month + 1)}-${pad(i + 1)}`),
  ];
  while (cells.length % 7) cells.push(null);
  return Array.from({ length: cells.length / 7 }, (_, w) => cells.slice(w * 7, w * 7 + 7));
}
