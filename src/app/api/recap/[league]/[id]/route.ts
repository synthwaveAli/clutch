import { getLeague } from "@/lib/leagues";
import { provider } from "@/lib/providers";
import { classifyError, generateRecap, isRecapConfigured } from "@/lib/recap";
import { parseStory } from "@/lib/recapStory";

// In-memory cache + rate limit: fine for one server instance; use Redis/KV when deployed at scale.
const cache = new Map<string, string>();
const hits = new Map<string, number[]>();
const LIMIT = 10; // requests per IP per minute

function limited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 60_000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > LIMIT;
}

export async function GET(req: Request, { params }: { params: Promise<{ league: string; id: string }> }) {
  const { league: lid, id } = await params;
  const league = getLeague(lid);
  if (!league || !/^\d{1,12}$/.test(id)) return Response.json({ error: "not-found" }, { status: 404 });
  if (!isRecapConfigured()) return Response.json({ error: "no-key" }, { status: 503 });

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  if (limited(ip)) return Response.json({ error: "rate-limited" }, { status: 429 });

  const detail = await provider.getGame(league, id);
  if (!detail) return Response.json({ error: "not-found" }, { status: 404 });
  if (detail.game.state === "pre") return Response.json({ error: "not-started" }, { status: 409 });

  // Keyed on score + status, so a live recap refreshes when the game moves and is reused otherwise.
  const { game } = detail;
  const key = `${league.id}:${id}:${game.state}:${game.away.score}-${game.home.score}:${game.statusText}`;
  const fresh = new URL(req.url).searchParams.has("fresh"); // "Regenerate" skips the cache
  const cached = fresh ? undefined : cache.get(key);
  if (cached) return Response.json({ story: parseStory(cached), cached: true });

  try {
    const recap = await generateRecap(detail);
    if (!recap) return Response.json({ error: "empty" }, { status: 502 });
    cache.set(key, recap);
    return Response.json({ story: parseStory(recap), cached: false });
  } catch (err) {
    const kind = classifyError(err);
    if (kind === "busy") return Response.json({ error: "busy" }, { status: 503 });
    if (kind === "no-key") return Response.json({ error: "no-key" }, { status: 503 });
    console.error("recap failed", err instanceof Error ? err.message : err);
    return Response.json({ error: "failed" }, { status: 502 });
  }
}
