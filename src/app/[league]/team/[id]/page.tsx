import Link from "next/link";
import { notFound } from "next/navigation";
import TeamLogo from "@/components/TeamLogo";
import StarTeam from "@/components/StarTeam";
import TeamSchedule from "@/components/TeamSchedule";
import { getLeague } from "@/lib/leagues";
import { provider } from "@/lib/providers";

export const revalidate = 60;

export default async function TeamPage({ params }: { params: Promise<{ league: string; id: string }> }) {
  const { league: lid, id } = await params;
  const league = getLeague(lid);
  if (!league || !/^\d{1,12}$/.test(id)) notFound();
  const team = await provider.getTeam(league, id);
  if (!team) notFound();

  return (
    <div className="space-y-6">
      <Link href={`/${league.id}`} className="text-sm text-red-500">← {league.label}</Link>
      <header className="flex flex-wrap items-center gap-4">
        <TeamLogo src={team.logo} className="h-20 w-20 object-contain" />
        <div className="min-w-0 flex-1">
          <h1 className="font-display text-4xl uppercase leading-none tracking-tighter sm:text-5xl">{team.name}</h1>
          <p className="text-sm text-zinc-500">
            {[team.record, team.standing].filter(Boolean).join(" · ")}
            {" · "}
            <Link href={`/${league.id}/standings`} className="text-red-500">Standings</Link>
          </p>
        </div>
        <StarTeam leagueId={league.id} teamId={team.id} name={team.name} />
      </header>
      <TeamSchedule leagueId={league.id} teamId={team.id} games={team.games} />
    </div>
  );
}
