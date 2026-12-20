import { getLeague } from "@/lib/leagues";
import { parsePlayers } from "@/lib/myPlayers";
import { provider } from "@/lib/providers";

// Starred players live in the browser: GET /api/my-players?ids=nba:3945274,wnba:4433
// Returns a compact stat line (first season row, first 6 columns) per player.
export async function GET(req: Request) {
  const refs = parsePlayers(new URL(req.url).searchParams.get("ids"));
  if (!refs) return Response.json({ error: "bad-ids" }, { status: 400 });

  const players = await Promise.all(
    refs.map(async ({ leagueId, id }) => {
      try {
        const p = await provider.getPlayer(getLeague(leagueId)!, id);
        if (!p) return null;
        const row = p.season?.rows[0];
        const stats = row && p.season ? p.season.labels.slice(0, 6).map((label, i) => ({ label, value: row.values[i] ?? "–" })) : [];
        return { key: `${leagueId}:${id}`, leagueId, id, name: p.name, headshot: p.headshot, team: p.team?.name, position: p.position, status: p.status, period: row?.label, stats };
      } catch {
        return null;
      }
    }),
  );
  return Response.json({ players: players.filter(Boolean) });
}
