/** YYYY-MM-DD that is a real calendar date. */
export function isDateParam(s: string | undefined | null): s is string {
  if (!s || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const d = new Date(`${s}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().startsWith(s);
}

/** Moves a YYYY-MM-DD date by whole days (UTC arithmetic, so no DST surprises). */
export function shiftDate(iso: string, days: number): string {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export const toEspnDate = (iso: string) => iso.replaceAll("-", "");

const ET = new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York", year: "numeric", month: "2-digit", day: "2-digit" });

/** Calendar date (YYYY-MM-DD) in US Eastern time for an ISO instant, or null if unparseable. */
export function etDate(isoInstant: string): string | null {
  const t = Date.parse(isoInstant);
  return Number.isNaN(t) ? null : ET.format(new Date(t));
}
