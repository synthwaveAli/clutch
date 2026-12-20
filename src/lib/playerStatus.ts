export type StatusTone = "active" | "out" | "questionable";

/** Colour bucket for a player's availability: green active, red out, amber for the doubtful middle. */
export function statusTone(status: string | undefined): StatusTone {
  const s = (status ?? "").trim();
  if (!s || /^active$/i.test(s)) return "active";
  if (/^(out|injured reserve|suspended|inactive)/i.test(s)) return "out";
  return "questionable";
}
