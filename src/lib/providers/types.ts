import type { League } from "../leagues";

export type GameState = "pre" | "in" | "post";

export type RedCard = { minute?: string; player?: string };

export type Team = {
  id: string;
  name: string;
  abbreviation: string;
  logo?: string;
  score: string;
  winner?: boolean;
  /** Soccer: red cards shown to this team (sending-offs). Absent when none. */
  redCards?: RedCard[];
};

export type Game = {
  id: string;
  leagueId: string;
  state: GameState;
  statusText: string;
  startTime: string;
  home: Team;
  away: Team;
  venue?: string;
  period?: number;
  clock?: string;
};

export type Play = { id: string; clock?: string; period?: number; text: string; scoring?: boolean };

/** stats has the ESPN label (e.g. "PTS") and also "category.label" (e.g. "passing.YDS") for sports where labels collide. */
export type PlayerLine = { id: string; name: string; position?: string; headshot?: string; stats: Record<string, string> };
export type TeamPlayers = { team: string; players: PlayerLine[] };

/** Shares are 0-1 and sum to 1. draw only for sports where a tie is possible. */
export type Prediction = { home: number; away: number; draw?: number; source: "live" | "predictor" | "odds" };

export type LineupPlayer = { id: string; name: string; position?: string; jersey?: string; status?: string };
/** Exists only once starters are known; an empty list means "not released yet". */
export type Lineup = { team: string; formation?: string; note?: string; starters: LineupPlayer[]; bench: LineupPlayer[] };

export type StandingRow = { teamId: string; name: string; abbreviation: string; logo?: string; position: number; cells: string[]; note?: string };
export type StandingsGroup = { name: string; rows: StandingRow[] };
/** columns labels the cells of every row, in order (differs by sport). */
export type Standings = { columns: string[]; groups: StandingsGroup[] };

export type TeamPage = { id: string; name: string; abbreviation: string; logo?: string; record?: string; standing?: string; games: Game[] };

export type Preview = {
  injuries: { team: string; items: { name: string; position?: string; status: string }[] }[];
  form: { team: string; results: { result: string; score: string; opponent: string; atVs: string }[] }[];
  series?: { title: string; summary: string };
};

export type StatTable = { labels: string[]; rows: { label: string; values: string[] }[] };
export type PlayerGameLog = { title: string; labels: string[]; rows: { gameId: string; date: string; atVs: string; opponent: string; result: string; score: string; values: string[] }[] };
export type PlayerPage = {
  id: string; name: string; jersey?: string; position?: string; headshot?: string; status?: string; statusNote?: string;
  team?: { id: string; name: string; logo?: string };
  bio: string[]; // short facts: "6' 2\" · 215 lbs", "Age 30", ...
  season?: StatTable;
  games: PlayerGameLog[];
};

export type SearchTeam = { id: string; name: string; leagueId: string; leagueLabel: string; logo?: string };
export type SearchPlayer = { id: string; name: string; leagueId: string; leagueLabel: string; team?: string; image?: string };
export type SearchResults = { teams: SearchTeam[]; players: SearchPlayer[]; didYouMean?: string; unsupportedLeagues?: string[] };

export type GameDetail = {
  game: Game;
  plays: Play[];
  boxscore: { team: string; stats: { label: string; value: string }[] }[];
  players: TeamPlayers[];
  prediction?: Prediction;
  lineups: Lineup[];
  preview?: Preview;
  /** Availability by athlete id (injury report). undefined = no data, so the UI shows no badges at all. */
  statuses?: Record<string, string>;
};

export type Article = {
  id: string;
  headline: string;
  description?: string;
  published: string;
  image?: string;
  link: string;
};

// Every data source implements this, so the UI never depends on one vendor.
export interface SportsProvider {
  /** date is YYYY-MM-DD; omitted means ESPN's current day. */
  getScoreboard(league: League, date?: string): Promise<Game[]>;
  getStandings(league: League): Promise<Standings | null>;
  getTeam(league: League, id: string): Promise<TeamPage | null>;
  getPlayer(league: League, id: string): Promise<PlayerPage | null>;
  search(query: string): Promise<SearchResults>;
  getGame(league: League, id: string): Promise<GameDetail | null>;
  getNews(league: League): Promise<Article[]>;
}
