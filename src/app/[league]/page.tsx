import Link from "next/link";
import { notFound } from "next/navigation";
import DateBar from "@/components/DateBar";
import GameList from "@/components/GameList";
import LeagueTabs from "@/components/LeagueTabs";
import LiveRefresh from "@/components/LiveRefresh";
import { etDate, isDateParam } from "@/lib/dates";
import { getLeague } from "@/lib/leagues";
import { provider } from "@/lib/providers";
import { refreshInterval } from "@/lib/refresh";

export const revalidate = 15;

export default async function LeaguePage({ params, searchParams }: { params: Promise<{ league: string }>; searchParams: Promise<{ date?: string }> }) {
  const { league: id } = await params;
  const { date: dateParam } = await searchParams;
  const league = getLeague(id);
  if (!league) notFound();
  const date = isDateParam(dateParam) ? dateParam : undefined; // junk in the URL is ignored

  let games: Awaited<ReturnType<typeof provider.getScoreboard>> = [];
  let error = false;
  try {
    games = await provider.getScoreboard(league, date);
  } catch {
    error = true;
  }
  // With no ?date=, ESPN picks the day; show the date of its first game (or today in ET).
  const viewing = date ?? (games[0] && etDate(games[0].startTime)) ?? etDate(new Date().toISOString())!;

  return (
    <div className="space-y-4">
      <LeagueTabs active={league.id} />
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h1 className="font-display text-4xl uppercase leading-none tracking-tighter sm:text-6xl">{league.label} <span className="text-red-500">scores</span></h1>
        <Link href={`/${league.id}/standings`} className="text-sm text-red-500">Standings →</Link>
      </div>
      <DateBar leagueId={league.id} viewing={viewing} custom={Boolean(date)} />
      <LiveRefresh everyMs={refreshInterval(games)} />
      {error && <p className="text-red-500">Couldn&apos;t load scores right now. Try again in a moment.</p>}
      {!error && <GameList games={games} />}
    </div>
  );
}
