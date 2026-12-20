import { provider } from "@/lib/providers";

// Small in-memory limiter, same approach as the recap route; move to shared storage when deployed at scale.
const hits = new Map<string, number[]>();
const LIMIT = 60; // requests per IP per minute

export async function GET(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 60_000);
  recent.push(now);
  hits.set(ip, recent);
  if (recent.length > LIMIT) return Response.json({ error: "rate-limited" }, { status: 429 });

  const q = (new URL(req.url).searchParams.get("q") ?? "").trim();
  if (q.length < 2) return Response.json({ teams: [], players: [] });
  if (q.length > 60) return Response.json({ error: "too-long" }, { status: 400 });
  const r = await provider.search(q);
  return Response.json({ teams: r.teams.slice(0, 6), players: r.players.slice(0, 8), didYouMean: r.didYouMean, unsupportedLeagues: r.unsupportedLeagues });
}
