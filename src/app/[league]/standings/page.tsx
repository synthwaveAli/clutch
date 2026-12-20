import Link from "next/link";
import { notFound } from "next/navigation";
import LeagueTabs from "@/components/LeagueTabs";
import StandingsTable from "@/components/StandingsTable";
import { getLeague } from "@/lib/leagues";
import { provider } from "@/lib/providers";

export const revalidate = 300;

export default async function StandingsPage({ params }: { params: Promise<{ league: string }> }) {
  const { league: id } = await params;
  const league = getLeague(id);
  if (!league) notFound();
  const standings = await provider.getStandings(league);

  return (
    <div className="space-y-4">
      <LeagueTabs active={league.id} />
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h1 className="font-display text-4xl uppercase leading-none tracking-tighter sm:text-5xl">{league.label} standings</h1>
        <Link href={`/${league.id}`} className="text-sm text-red-500">← Scores</Link>
      </div>
      {standings ? <StandingsTable leagueId={league.id} standings={standings} /> : <p className="text-zinc-500">Standings aren&apos;t available for {league.label} right now.</p>}
    </div>
  );
}
