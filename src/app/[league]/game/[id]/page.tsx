import GameHero from "@/components/GameHero";
import Link from "next/link";
import { notFound } from "next/navigation";
import Lineups from "@/components/Lineups";
import LiveRefresh from "@/components/LiveRefresh";
import PlayerRatings from "@/components/PlayerRatings";
import PreviewPanel from "@/components/PreviewPanel";
import RecapButton from "@/components/RecapButton";
import RecapStory from "@/components/RecapStory";
import SpoilerGate from "@/components/SpoilerGate";
import TeamComparison from "@/components/TeamComparison";
import WinPrediction from "@/components/WinPrediction";
import { getLeague } from "@/lib/leagues";
import { provider } from "@/lib/providers";
import { fallbackStory } from "@/lib/recapStory";
import { refreshInterval } from "@/lib/refresh";

export const revalidate = 5; // game pages poll fast while live (see refreshInterval below)

export default async function GamePage({ params }: { params: Promise<{ league: string; id: string }> }) {
  const { league: lid, id } = await params;
  const league = getLeague(lid);
  if (!league) notFound();
  const detail = await provider.getGame(league, id);
  if (!detail) notFound();
  const { game, plays, boxscore, players, prediction, lineups, preview, statuses } = detail;

  const fallback = fallbackStory(game, plays, league.sport);

  return (
    <div className="space-y-6">
      <Link href={`/${league.id}`} className="text-sm text-red-500">← {league.label}</Link>
      <LiveRefresh everyMs={refreshInterval([game], undefined, 5_000)} />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_17rem] lg:items-start">
      <div className="space-y-6 min-w-0">
      <SpoilerGate leagueId={league.id} homeId={game.home.id} awayId={game.away.id} homeName={game.home.name} awayName={game.away.name} state={game.state}>
      <div className="space-y-6">
      <GameHero game={game}>
        {game.state !== "pre" && <RecapButton live={game.state === "in"} />}
      </GameHero>
      {game.state !== "pre" && <RecapStory league={league.id} id={game.id} live={game.state === "in"} fallback={fallback} />}

      <WinPrediction game={game} prediction={prediction} />

      {game.state === "pre" && <PreviewPanel preview={preview} />}


      {boxscore.length > 0 && (
        <section>
          <h2 className="mb-2 font-display text-xl uppercase tracking-tight">Team stats</h2>
          <TeamComparison boxscore={boxscore} />
        </section>
      )}

      <PlayerRatings leagueId={league.id} sport={league.sport} players={players} statuses={statuses} />

      </div>
      </SpoilerGate>
      </div>
      <aside className="lg:sticky lg:top-4">
        <Lineups league={league} state={game.state} lineups={lineups} statuses={statuses} teams={[game.away, game.home]} />
      </aside>
      </div>
    </div>
  );
}
