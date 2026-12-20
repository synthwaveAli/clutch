import Link from "next/link";
import { notFound } from "next/navigation";
import PlayerGameLog from "@/components/PlayerGameLog";
import StarPlayer from "@/components/StarPlayer";
import StatusBadge from "@/components/StatusBadge";
import TeamLogo from "@/components/TeamLogo";
import { getLeague } from "@/lib/leagues";
import { provider } from "@/lib/providers";

export const revalidate = 300;

export default async function PlayerPage({ params }: { params: Promise<{ league: string; id: string }> }) {
  const { league: lid, id } = await params;
  const league = getLeague(lid);
  if (!league || !/^\d{1,12}$/.test(id)) notFound();
  const p = await provider.getPlayer(league, id);
  if (!p) notFound();

  return (
    <div className="space-y-6">
      <Link href={p.team ? `/${league.id}/team/${p.team.id}` : `/${league.id}`} className="text-sm text-red-500">← {p.team?.name ?? league.label}</Link>
      <header className="flex items-center gap-4">
        {p.headshot
          // eslint-disable-next-line @next/next/no-img-element
          ? <img src={p.headshot} alt="" className="h-24 w-24 shrink-0 rounded-full bg-zinc-100 object-cover object-top dark:bg-zinc-900" />
          : <div className="h-24 w-24 shrink-0 rounded-full bg-zinc-900" aria-hidden />}
        <div className="min-w-0">
          <h1 className="font-display text-4xl uppercase leading-none tracking-tighter sm:text-5xl">{p.name}</h1>
          <p className="flex flex-wrap items-center gap-x-2 text-sm text-zinc-500">
            <span>{[p.jersey && `#${p.jersey}`, p.position].filter(Boolean).join(" · ")}</span>
            {p.status && <StatusBadge status={p.status} note={p.statusNote} />}
          </p>
          {p.statusNote && p.status !== "Active" && <p className="mt-1 max-w-prose text-xs text-zinc-500">{p.statusNote}</p>}
          <div className="mt-2"><StarPlayer player={{ leagueId: league.id, id: p.id, name: p.name, image: p.headshot, team: p.team?.name }} /></div>
          {p.team && (
            <Link href={`/${league.id}/team/${p.team.id}`} className="mt-1 flex items-center gap-2 text-sm hover:text-red-500">
              <TeamLogo src={p.team.logo} /> {p.team.name}
            </Link>
          )}
        </div>
      </header>

      {p.bio.length > 0 && (
        <ul className="flex flex-wrap gap-2 text-xs">
          {p.bio.map((b) => <li key={b} className="border border-zinc-700 px-3 py-1 text-xs font-bold uppercase tracking-wide text-zinc-300">{b}</li>)}
        </ul>
      )}

      {p.season && p.season.rows.length > 0 && (
        <section className="space-y-2">
          <h2 className="font-display text-xl uppercase tracking-tight">Season stats</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-xs uppercase tracking-wide text-zinc-500">
                  <th className="py-1 pr-3 text-left font-normal" />
                  {p.season.labels.map((l, i) => <th key={`${l}${i}`} className="px-2 py-1 text-right font-normal">{l}</th>)}
                </tr>
              </thead>
              <tbody>
                {p.season.rows.map((r) => (
                  <tr key={r.label} className="border-t border-zinc-900">
                    <td className="whitespace-nowrap py-2 pr-3 text-zinc-500">{r.label}</td>
                    {r.values.map((v, i) => <td key={i} className="px-2 py-2 text-right tabular-nums">{v}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <PlayerGameLog leagueId={league.id} teamId={p.team?.id} logs={p.games} />

      {!p.season && p.games.length === 0 && <p className="text-sm text-zinc-500">Season stats aren&apos;t available for this player from our data source.</p>}
    </div>
  );
}
