/* eslint-disable @typescript-eslint/no-explicit-any -- ESPN responses are untyped external JSON; this adapter is the only place that touches them. */
import { LEAGUES, type League } from "../leagues";
import { toEspnDate, isDateParam } from "../dates";
import { fromMoneylines } from "../prediction";
import type { Article, Game, GameDetail, GameState, Lineup, LineupPlayer, Play, PlayerLine, PlayerPage, Prediction, Preview, SearchResults, SportsProvider, Standings, StandingRow, Team, TeamPage, TeamPlayers } from "./types";

// Unofficial public endpoints: fine for a prototype, swap for a licensed source before launch.
const BASE = "https://site.api.espn.com/apis/site/v2/sports";

async function get(url: string, revalidate: number) {
  const res = await fetch(url, { next: { revalidate } });
  if (!res.ok) throw new Error(`ESPN ${res.status}: ${url}`);
  return res.json();
}

function mapTeam(c: any): Team {
  return {
    id: String(c.team?.id ?? c.id),
    name: c.team?.displayName ?? "TBD",
    abbreviation: c.team?.abbreviation ?? "",
    logo: c.team?.logo ?? c.team?.logos?.[0]?.href,
    score: typeof c.score === "object" ? c.score?.displayValue ?? "" : c.score ?? "",
    winner: c.winner,
  };
}

/** Adds the red cards from a competition's `details` feed (scoreboard and summary shapes differ in where the player is). */
export function withRedCards(team: Team, details: any[] | undefined): Team {
  const reds = (details ?? [])
    .filter((d) => d.redCard && String(d.team?.id) === team.id)
    .map((d) => ({ minute: d.clock?.displayValue || undefined, player: d.athletesInvolved?.[0]?.displayName ?? d.participants?.[0]?.athlete?.displayName }));
  return reds.length ? { ...team, redCards: reds } : team;
}

export function mapGame(e: any, leagueId: string): Game {
  const comp = e.competitions?.[0] ?? {};
  const cs: any[] = comp.competitors ?? [];
  const home = cs.find((c) => c.homeAway === "home") ?? cs[0];
  const away = cs.find((c) => c.homeAway === "away") ?? cs[1];
  const status = e.status ?? comp.status;
  return {
    id: String(e.id),
    leagueId,
    state: (status?.type?.state ?? "pre") as Game["state"],
    statusText: status?.type?.shortDetail ?? "",
    period: status?.period,
    clock: status?.displayClock,
    startTime: e.date,
    home: withRedCards(mapTeam(home ?? {}), comp.details),
    away: withRedCards(mapTeam(away ?? {}), comp.details),
    venue: comp.venue?.fullName,
  };
}

export function mapPlayers(blocks: any[] | undefined): TeamPlayers[] {
  return (blocks ?? []).map((b: any) => {
    const byId = new Map<string, PlayerLine>();
    for (const cat of b.statistics ?? []) {
      const labels: string[] = cat.labels ?? [];
      for (const a of cat.athletes ?? []) {
        const id = String(a.athlete?.id ?? "");
        if (!id) continue;
        let p = byId.get(id);
        if (!p) {
          p = { id, name: a.athlete?.displayName ?? "", position: a.athlete?.position?.abbreviation, headshot: a.athlete?.headshot?.href, stats: {} };
          byId.set(id, p);
        }
        (a.stats ?? []).forEach((v: unknown, i: number) => {
          const label = labels[i];
          if (!label) return;
          if (!(label in p!.stats)) p!.stats[label] = String(v);
          if (cat.name) p!.stats[`${cat.name}.${label}`] = String(v);
        });
      }
    }
    return { team: b.team?.displayName ?? "", players: [...byId.values()] };
  });
}

/** Live win probability, else ESPN's matchup predictor, else market odds. Finished games get none. */
export function mapPrediction(data: any, state: GameState, homeId: string): Prediction | undefined {
  if (state === "post") return undefined;
  const wp = state === "in" ? (data.winprobability ?? []).at(-1) : undefined;
  if (wp && Number.isFinite(wp.homeWinPercentage)) {
    const tie = wp.tiePercentage > 0.005 ? wp.tiePercentage : 0;
    const home = wp.homeWinPercentage;
    return { home, away: Math.max(0, 1 - home - tie), ...(tie ? { draw: tie } : {}), source: "live" };
  }
  const pr = data.predictor;
  if (pr?.homeTeam && pr?.awayTeam) {
    const mine = String(pr.homeTeam.id) === homeId ? pr.homeTeam : String(pr.awayTeam.id) === homeId ? pr.awayTeam : null;
    const theirs = mine === pr.homeTeam ? pr.awayTeam : pr.homeTeam;
    const h = parseFloat(mine?.gameProjection);
    const a = parseFloat(theirs?.gameProjection);
    if (mine && Number.isFinite(h) && Number.isFinite(a)) return { home: h / 100, away: a / 100, source: "predictor" };
  }
  const pc = data.pickcenter?.[0];
  if (pc) {
    const o = fromMoneylines({ home: pc.homeTeamOdds?.moneyLine, away: pc.awayTeamOdds?.moneyLine, ...(pc.drawOdds?.moneyLine ? { draw: pc.drawOdds.moneyLine } : {}) });
    if (o) return { ...o, source: "odds" };
  }
  return undefined;
}

/** Availability by athlete id from the game's injury report; undefined when the feed has none (so no one is wrongly called Active). */
export function mapStatuses(data: any): Record<string, string> | undefined {
  const out: Record<string, string> = {};
  for (const t of data?.injuries ?? []) for (const i of t.injuries ?? []) if (i.athlete?.id && i.status) out[String(i.athlete.id)] = i.status;
  return Object.keys(out).length ? out : undefined;
}

/** Starting lineups: soccer rosters (empty until released), else starter flags in the boxscore. [] = not released. */
export function mapLineups(data: any): Lineup[] {
  const lp = (a: any, e: any): LineupPlayer => ({ id: String(a?.id ?? ""), name: a?.displayName ?? "", position: (e.position ?? a?.position)?.abbreviation, jersey: e.jersey ?? a?.jersey });
  const fromRosters = (data.rosters ?? [])
    .filter((r: any) => (r.roster ?? []).some((e: any) => e.starter))
    .map((r: any): Lineup => {
      const all: any[] = r.roster;
      const place = (e: any) => parseInt(e.formationPlace, 10) || 99;
      return {
        team: r.team?.displayName ?? "",
        formation: r.formation || undefined,
        starters: all.filter((e) => e.starter).sort((a, b) => place(a) - place(b)).map((e) => lp(e.athlete, e)),
        bench: all.filter((e) => !e.starter).map((e) => lp(e.athlete, e)),
      };
    });
  if (fromRosters.length) return fromRosters;
  return (data.boxscore?.players ?? [])
    .map((b: any): Lineup => {
      const rows: any[] = (b.statistics ?? []).flatMap((c: any) => c.athletes ?? []);
      const seen = new Set<string>();
      const uniq = rows.filter((a) => !seen.has(String(a.athlete?.id)) && seen.add(String(a.athlete?.id)));
      return {
        team: b.team?.displayName ?? "",
        starters: uniq.filter((a) => a.starter).map((a) => lp(a.athlete, a)),
        bench: uniq.filter((a) => !a.starter).map((a) => lp(a.athlete, a)),
      };
    })
    .filter((l: Lineup) => l.starters.length > 0);
}

/** NFL has no game-day lineup in ESPN's feed, so use the depth chart: first healthy player per position. */
export function mapDepthChart(data: any, team: string): Lineup | null {
  const charts: any[] = data?.depthchart ?? [];
  const kind = (c: any) => (/special/i.test(c.name) ? 2 : "qb" in (c.positions ?? {}) ? 0 : 1); // offense, defense, special teams
  const OFFENSE = ["QB", "RB", "FB", "WR", "TE", "LT", "LG", "C", "RG", "RT"]; // feed order lists receivers first
  const rank = (p: any) => { const i = OFFENSE.indexOf(p.position?.abbreviation); return i < 0 ? OFFENSE.length : i; };
  const out: LineupPlayer[] = [];
  for (const c of [...charts].sort((a, b) => kind(a) - kind(b))) {
    const slots = Object.values<any>(c.positions ?? {});
    if (kind(c) === 0) slots.sort((a, b) => rank(a) - rank(b)); // stable: ties keep feed order
    for (const p of slots) {
      const a = (p.athletes ?? []).find((x: any) => !(x.injuries ?? []).some((i: any) => /^(out|injured reserve)$/i.test(i.status ?? "")));
      if (!a) continue;
      // One player can top several charts (RB who returns kicks, punter who holds): list him once, e.g. "P/H".
      const abbr = p.position?.abbreviation;
      const existing = out.find((x) => x.id === String(a.id));
      if (existing) existing.position = [existing.position, abbr].filter(Boolean).join("/");
      else out.push({ id: String(a.id), name: a.displayName ?? "", position: abbr, status: a.injuries?.[0]?.status });
    }
  }
  return out.length ? { team, note: "Projected starters (depth chart)", starters: out, bench: [] } : null;
}

const STANDING_COLUMNS: Record<string, [string, string][]> = {
  soccer: [["GP", "gamesPlayed"], ["W", "wins"], ["D", "ties"], ["L", "losses"], ["GD", "pointDifferential"], ["PTS", "points"]],
  hockey: [["GP", "gamesPlayed"], ["W", "wins"], ["L", "losses"], ["OTL", "otLosses"], ["PTS", "points"]],
  football: [["W", "wins"], ["L", "losses"], ["T", "ties"], ["PCT", "winPercent"], ["STRK", "streak"]],
  default: [["W", "wins"], ["L", "losses"], ["PCT", "winPercent"], ["GB", "gamesBehind"], ["STRK", "streak"]],
};

/** ESPN standings tree (conferences/divisions nest as children) -> flat groups of rows, ordered by seed or rank. */
export function mapStandings(data: any, sport: string): Standings | null {
  const cols = STANDING_COLUMNS[sport] ?? STANDING_COLUMNS.default;
  const groups: Standings["groups"] = [];
  const walk = (n: any) => {
    const entries: any[] = n?.standings?.entries ?? [];
    if (entries.length) {
      const rows = entries.map((e, i): StandingRow => {
        const v = (name: string) => (e.stats ?? []).find((s: any) => s.name === name)?.displayValue ?? "";
        const pos = parseInt(v("playoffSeed"), 10) || parseInt(v("rank"), 10) || i + 1;
        return { teamId: String(e.team?.id ?? ""), name: e.team?.displayName ?? "", abbreviation: e.team?.abbreviation ?? "", logo: e.team?.logos?.[0]?.href ?? e.team?.logo, position: pos, cells: cols.map(([, k]) => v(k)), note: e.note?.description };
      });
      groups.push({ name: n.name ?? "", rows: rows.sort((a, b) => a.position - b.position) });
    }
    for (const c of n?.children ?? []) walk(c);
  };
  walk(data);
  return groups.length ? { columns: cols.map(([l]) => l), groups } : null;
}

export function mapTeamPage(data: any, leagueId: string): TeamPage | null {
  const t = data?.team;
  if (!t?.id) return null;
  return {
    id: String(t.id), name: t.displayName ?? "", abbreviation: t.abbreviation ?? "", logo: t.logo, record: t.recordSummary, standing: t.standingSummary,
    games: (data.events ?? []).map((e: any) => mapGame(e, leagueId)),
  };
}

/** Pre-game context: who is hurt, recent results, season series. undefined when ESPN has none of it. */
export function mapPreview(data: any): Preview | undefined {
  const injuries = (data?.injuries ?? [])
    .map((t: any) => ({ team: t.team?.displayName ?? "", items: (t.injuries ?? []).map((i: any) => ({ name: i.athlete?.displayName ?? "", position: i.athlete?.position?.abbreviation, status: i.status ?? "" })) }))
    .filter((t: any) => t.items.length > 0);
  const form = (data?.lastFiveGames ?? [])
    .map((t: any) => ({ team: t.team?.abbreviation ?? t.team?.displayName ?? "", results: (t.events ?? []).map((e: any) => ({ result: e.gameResult ?? "", score: e.score ?? "", opponent: e.opponent?.abbreviation ?? "", atVs: e.atVs ?? "" })) }))
    .filter((t: any) => t.results.length > 0);
  const s = data?.seasonseries?.[0];
  const series = s?.summary ? { title: s.title ?? "Season series", summary: s.summary } : undefined;
  return injuries.length || form.length || series ? { injuries, form, series } : undefined;
}

/** Athlete bio (athletes/{id}) + overview (athletes/{id}/overview: season splits and recent game log). Overview may be absent (soccer). */
export function mapPlayerPage(bio: any, overview: any): PlayerPage | null {
  const a = bio?.athlete ?? bio;
  if (!a?.id) return null;
  const facts = [[a.displayHeight, a.displayWeight].filter(Boolean).join(" · "), a.age ? `Age ${a.age}` : "", a.displayExperience, a.displayBirthPlace, a.displayDraft ? `Drafted ${a.displayDraft}` : ""].filter(Boolean) as string[];
  const st = overview?.statistics;
  const season = st?.labels?.length ? { labels: st.labels as string[], rows: (st.splits ?? []).map((sp: any) => ({ label: sp.displayName ?? "", values: sp.stats ?? [] })) } : undefined;
  const evs = overview?.gameLog?.events ?? {};
  const games = (overview?.gameLog?.statistics ?? []).map((b: any) => ({
    title: b.displayName ?? "",
    labels: b.labels ?? [],
    rows: (b.events ?? []).slice(0, 10).map((r: any) => {
      const e = evs[r.eventId] ?? {};
      return { gameId: String(r.eventId), date: e.gameDate ?? "", atVs: e.atVs ?? "", opponent: e.opponent?.abbreviation ?? "", result: e.gameResult ?? "", score: e.score ?? "", values: r.stats ?? [] };
    }),
  }));
  return {
    id: String(a.id), name: a.displayName ?? a.fullName ?? "", jersey: a.jersey, position: a.position?.displayName, headshot: a.headshot?.href,
    // The profile says "Active" even for injured players; the injury report is the real availability.
    status: a.injuries?.[0]?.status ?? a.status?.name, statusNote: a.injuries?.[0]?.shortComment,
    team: a.team?.id ? { id: String(a.team.id), name: a.team.displayName ?? "", logo: a.team.logos?.[0]?.href ?? a.team.logo } : undefined,
    bio: facts, season, games,
  };
}

/** ESPN search -> players and teams in leagues we support (league matched by sport + slug; ids parsed from uid). */
export function mapSearch(data: any): SearchResults {
  const out: SearchResults = { teams: [], players: [] };
  const unsupported = new Set<string>();
  if (typeof data?.didYouMean === "string" && data.didYouMean) out.didYouMean = data.didYouMean;
  for (const group of data?.results ?? []) {
    if (group.type !== "team" && group.type !== "player") continue;
    for (const c of group.contents ?? []) {
      const league = LEAGUES.find((l) => l.sport === c.sport && l.slug === c.defaultLeagueSlug);
      const id = String(c.uid ?? "").match(group.type === "team" ? /~t:(\d+)$/ : /~a:(\d+)$/)?.[1];
      if (!id || !c.displayName) continue;
      if (!league) {
        // ESPN names the league in description (players) or subtitle (teams); the slug is the fallback.
        const name = (group.type === "team" ? c.subtitle : c.description) || String(c.defaultLeagueSlug ?? "").replaceAll("-", " ");
        if (name) unsupported.add(name);
        continue;
      }
      if (group.type === "team") out.teams.push({ id, name: c.displayName, leagueId: league.id, leagueLabel: league.label, logo: c.image?.default });
      else out.players.push({ id, name: c.displayName, leagueId: league.id, leagueLabel: league.label, team: c.subtitle, image: c.image?.default });
    }
  }
  if (unsupported.size) out.unsupportedLeagues = [...unsupported];
  return out;
}

// Soccer has no boxscore.players; per-player stats sit on the rosters (abbreviation -> displayValue).
export function mapRosterPlayers(rosters: any[] | undefined): TeamPlayers[] {
  return (rosters ?? []).map((r: any) => ({
    team: r.team?.displayName ?? "",
    players: (r.roster ?? []).map((e: any): PlayerLine => {
      const played = Boolean(e.starter || e.subbedIn);
      const stats: Record<string, string> = {};
      if (played) for (const s of e.stats ?? []) if (s.abbreviation) stats[s.abbreviation] = String(s.displayValue ?? "");
      return { id: String(e.athlete?.id ?? ""), name: e.athlete?.displayName ?? "", position: e.position?.abbreviation, headshot: e.athlete?.headshot?.href, stats };
    }),
  }));
}

export const espn: SportsProvider = {
  async getScoreboard(league: League, date?: string) {
    const q = isDateParam(date) ? `?dates=${toEspnDate(date)}` : "";
    const data = await get(`${BASE}/${league.sport}/${league.slug}/scoreboard${q}`, 15);
    return (data.events ?? []).map((e: any) => mapGame(e, league.id));
  },

  async getStandings(league: League): Promise<Standings | null> {
    try {
      // Standings live under apis/v2, not apis/site/v2.
      return mapStandings(await get(`https://site.api.espn.com/apis/v2/sports/${league.sport}/${league.slug}/standings`, 300), league.sport);
    } catch {
      return null;
    }
  },

  async getTeam(league: League, id: string): Promise<TeamPage | null> {
    try {
      return mapTeamPage(await get(`${BASE}/${league.sport}/${league.slug}/teams/${encodeURIComponent(id)}/schedule`, 60), league.id);
    } catch {
      return null;
    }
  },

  async getPlayer(league: League, id: string): Promise<PlayerPage | null> {
    const base = `https://site.web.api.espn.com/apis/common/v3/sports/${league.sport}/${league.slug}/athletes/${encodeURIComponent(id)}`;
    try {
      const [bio, overview] = await Promise.all([get(base, 300), get(`${base}/overview`, 300).catch(() => undefined)]);
      return mapPlayerPage(bio, overview);
    } catch {
      return null;
    }
  },

  async search(query: string): Promise<SearchResults> {
    // Ask for players and teams separately: typed requests also resolve misspellings to the corrected results.
    const ask = (type: string) => get(`https://site.web.api.espn.com/apis/search/v2?query=${encodeURIComponent(query)}&limit=10&type=${type}`, 60).catch(() => undefined);
    const [players, teams] = await Promise.all([ask("player"), ask("team")]);
    if (!players && !teams) return { teams: [], players: [] };
    return mapSearch({ results: [...(players?.results ?? []), ...(teams?.results ?? [])], didYouMean: players?.didYouMean ?? teams?.didYouMean });
  },

  async getGame(league: League, id: string): Promise<GameDetail | null> {
    let data: any;
    try {
      data = await get(`${BASE}/${league.sport}/${league.slug}/summary?event=${encodeURIComponent(id)}`, 5);
    } catch {
      return null;
    }
    const header = data.header;
    if (!header) return null;
    const game = mapGame({ ...header, id, date: header.competitions?.[0]?.date }, league.id);
    const plays: Play[] = (data.plays ?? []).slice(-250).reverse().map((p: any, i: number) => ({
      id: String(p.id ?? i),
      clock: p.clock?.displayValue,
      period: p.period?.number,
      text: p.text ?? "",
      scoring: p.scoringPlay,
    }));
    const boxscore = (data.boxscore?.teams ?? []).map((t: any) => ({
      team: t.team?.displayName ?? "",
      stats: (t.statistics ?? []).map((s: any) => ({ label: s.label ?? s.name, value: String(s.displayValue ?? "") })),
    }));
    let lineups = mapLineups(data);
    if (league.sport === "football" && lineups.length === 0) {
      // Depth charts change slowly: cache 10 min. A failed team is skipped, not fatal.
      const teams = [game.away, game.home];
      const charts = await Promise.all(
        teams.map((t) => get(`${BASE}/${league.sport}/${league.slug}/teams/${encodeURIComponent(t.id)}/depthcharts`, 600).then((d) => mapDepthChart(d, t.name)).catch(() => null)),
      );
      lineups = charts.filter((l): l is Lineup => l !== null);
    }
    // Availability only means something before/during the game; for a finished game it would describe today, not that night.
    let statuses = game.state === "post" ? undefined : mapStatuses(data);
    if (game.state !== "post" && league.sport === "football" && lineups.some((l) => l.note)) statuses ??= {}; // depth charts carry their own injury status
    return { game, plays, boxscore, players: data.boxscore?.players?.length ? mapPlayers(data.boxscore.players) : mapRosterPlayers(data.rosters), prediction: mapPrediction(data, game.state, game.home.id), lineups, preview: mapPreview(data), statuses };
  },

  async getNews(league: League) {
    const data = await get(`${BASE}/${league.sport}/${league.slug}/news`, 300);
    return (data.articles ?? []).map((a: any): Article => ({
      id: String(a.id ?? a.dataSourceIdentifier),
      headline: a.headline,
      description: a.description,
      published: a.published,
      image: a.images?.[0]?.url,
      link: a.links?.web?.href ?? "",
    }));
  },
};
