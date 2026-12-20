import { num } from "./rating";

type Stat = { label: string; value: string };
export type Row = { label: string; away: string; home: string; awayShare: number; homeShare: number; leader: "away" | "home" | null };

const LOWER_IS_BETTER = /turnover|foul|penalt|error|card|offside|^to$|^pf$/i;

/** Pairs up stats both teams have, in order, with bar shares (sum to 1) and who leads. */
export function compareStats(away: Stat[], home: Stat[], max = 10): Row[] {
  const homeBy = new Map(home.map((s) => [s.label, s.value]));
  const rows: Row[] = [];
  for (const a of away) {
    const hv = homeBy.get(a.label);
    if (hv === undefined) continue;
    const an = num(a.value);
    const hn = num(hv);
    const total = an + hn;
    const awayShare = total > 0 ? an / total : 0.5;
    let leader: Row["leader"] = an === hn ? null : an > hn ? "away" : "home";
    if (leader && LOWER_IS_BETTER.test(a.label)) leader = leader === "away" ? "home" : "away";
    rows.push({ label: a.label, away: a.value, home: hv, awayShare, homeShare: total > 0 ? hn / total : 0.5, leader });
    if (rows.length >= max) break;
  }
  return rows;
}
