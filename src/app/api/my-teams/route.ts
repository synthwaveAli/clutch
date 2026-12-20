import { getLeague } from "@/lib/leagues";
import { gamesForFavs, parseFavs } from "@/lib/myTeams";
import { provider } from "@/lib/providers";
import type { Game } from "@/lib/providers/types";

// Favorites live in the browser, so the client sends them: GET /api/my-teams?favs=nba:18,epl:393
export async function GET(req: Request) {
  const favs = parseFavs(new URL(req.url).searchParams.get("favs"));
  if (!favs) return Response.json({ error: "bad-favs" }, { status: 400 });

  const byLeague = new Map<string, Set<string>>();
  for (const f of favs) byLeague.set(f.leagueId, (byLeague.get(f.leagueId) ?? new Set()).add(f.teamId));

  // A league that fails to load is skipped; the rest still show.
  const results = await Promise.all(
    [...byLeague].map(async ([leagueId, teamIds]): Promise<Game[]> => {
      try {
        return gamesForFavs(await provider.getScoreboard(getLeague(leagueId)!), teamIds);
      } catch {
        return [];
      }
    }),
  );
  const rank = { in: 0, pre: 1, post: 2 } as const;
  const games = results.flat().sort((a, b) => rank[a.state] - rank[b.state] || Date.parse(a.startTime) - Date.parse(b.startTime));
  return Response.json({ games });
}
