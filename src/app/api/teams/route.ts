import { getLeague } from "@/lib/leagues";
import { provider } from "@/lib/providers";
import { teamDirectory } from "@/lib/teamDirectory";

export const revalidate = 300;

// Team directory for onboarding: GET /api/teams?league=nba
export async function GET(req: Request) {
  const league = getLeague(new URL(req.url).searchParams.get("league") ?? "");
  if (!league) return Response.json({ error: "bad-league" }, { status: 400 });
  try {
    return Response.json({ teams: teamDirectory(await provider.getStandings(league)) });
  } catch {
    return Response.json({ error: "unavailable" }, { status: 502 });
  }
}
