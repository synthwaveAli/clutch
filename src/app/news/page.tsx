import { getLeague, LEAGUES } from "@/lib/leagues";
import { provider } from "@/lib/providers";

export const revalidate = 300;

export default async function NewsPage({ searchParams }: { searchParams: Promise<{ league?: string }> }) {
  const { league: id = "nba" } = await searchParams;
  const league = getLeague(id) ?? getLeague("nba")!;
  let articles: Awaited<ReturnType<typeof provider.getNews>> = [];
  try {
    articles = await provider.getNews(league);
  } catch {}

  return (
    <div className="space-y-4">
      <h1 className="font-display text-4xl uppercase leading-none tracking-tighter sm:text-5xl">{league.label} news</h1>
      <div className="flex flex-wrap gap-2 text-sm">
        {LEAGUES.map(({ id: l, label }) => (
          <a key={l} href={`/news?league=${l}`} className={`border-2 px-3 py-1 text-xs font-black uppercase tracking-wide transition-colors ${l === league.id ? "border-red-500 bg-red-500 text-black" : "border-zinc-700 hover:border-zinc-100"}`}>
            {label}
          </a>
        ))}
      </div>
      {articles.length === 0 && <p className="text-zinc-500">No news available.</p>}
      <ul className="space-y-3">
        {articles.map((a) => (
          <li key={a.id}>
            <a href={a.link} target="_blank" rel="noreferrer" className="flex gap-3 invert-hover border-2 border-zinc-800 p-3 transition-colors">
              {a.image && /* eslint-disable-next-line @next/next/no-img-element */ <img src={a.image} alt="" className="h-20 w-32 object-cover" />}
              <div>
                <p className="font-semibold">{a.headline}</p>
                {a.description && <p className="text-sm text-zinc-500 line-clamp-2">{a.description}</p>}
              </div>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
