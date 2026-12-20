import Link from "next/link";
import TeamLogo from "@/components/TeamLogo";
import { lineAfter, zoneFor } from "@/lib/playoffLines";
import type { Standings } from "@/lib/providers/types";

const ZONE_BAR: Record<string, string> = { Playoffs: "bg-emerald-500", "Play-in": "bg-amber-500" };
const NOTE_BARS = ["bg-emerald-500", "bg-sky-500", "bg-amber-500", "bg-violet-500", "bg-rose-500"];

export default function StandingsTable({ leagueId, standings }: { leagueId: string; standings: Standings }) {
  return (
    <div className="space-y-8">
      {standings.groups.map((g) => {
        // Soccer rows carry ESPN's qualification note; give each distinct note a colour, in order of appearance.
        const notes = [...new Set(g.rows.map((r) => r.note).filter((n): n is string => Boolean(n)))];
        const zones = [...new Set(g.rows.map((r) => zoneFor(leagueId, r.position)).filter((z): z is string => Boolean(z)))];
        return (
          <section key={g.name}>
            <h2 className="mb-2 font-semibold">{g.name}</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-xs uppercase tracking-wide text-zinc-500">
                    <th className="w-8 py-1 pl-3 font-normal">#</th>
                    <th className="py-1 font-normal">Team</th>
                    {standings.columns.map((c) => <th key={c} className="px-2 py-1 text-right font-normal">{c}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {g.rows.map((r) => {
                    const zone = zoneFor(leagueId, r.position);
                    const bar = zone ? ZONE_BAR[zone] : r.note ? NOTE_BARS[notes.indexOf(r.note) % NOTE_BARS.length] : "bg-transparent";
                    return (
                      <tr key={r.teamId} className={`border-zinc-800 ${lineAfter(leagueId, r.position) ? "border-b-2" : "border-b border-zinc-900"}`}>
                        <td className="relative py-2 pl-3 tabular-nums text-zinc-500">
                          <span className={`absolute inset-y-1 left-0 w-1 rounded-full ${bar}`} aria-hidden />
                          {r.position}
                        </td>
                        <td className="py-2">
                          <Link href={`/${leagueId}/team/${r.teamId}`} className="flex items-center gap-2 hover:text-red-500">
                            <TeamLogo src={r.logo} />
                            <span className="truncate">{r.name}</span>
                          </Link>
                        </td>
                        {r.cells.map((c, i) => <td key={i} className="px-2 py-2 text-right tabular-nums">{c}</td>)}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            {(zones.length > 0 || notes.length > 0) && (
              <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-zinc-500">
                {zones.map((z) => <li key={z} className="flex items-center gap-1.5"><span className={`h-2 w-2 rounded-full ${ZONE_BAR[z]}`} />{z}</li>)}
                {notes.map((n, i) => <li key={n} className="flex items-center gap-1.5"><span className={`h-2 w-2 rounded-full ${NOTE_BARS[i % NOTE_BARS.length]}`} />{n}</li>)}
              </ul>
            )}
          </section>
        );
      })}
    </div>
  );
}
