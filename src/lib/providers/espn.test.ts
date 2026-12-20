import { describe, expect, it } from "vitest";
import { mapGame, mapPlayers, mapRosterPlayers } from "./espn";

const ath = (id: string, name: string, stats: string[] | undefined) => ({
  athlete: { id, displayName: name, position: { abbreviation: "G" }, headshot: { href: "h.png" } },
  stats,
});

describe("mapPlayers", () => {
  it("maps a single-category team block", () => {
    const out = mapPlayers([{ team: { displayName: "Knicks" }, statistics: [{ name: "", labels: ["MIN", "PTS"], athletes: [ath("1", "A One", ["30", "12"])] }] }]);
    expect(out).toHaveLength(1);
    expect(out[0].team).toBe("Knicks");
    expect(out[0].players[0]).toMatchObject({ id: "1", name: "A One", position: "G", headshot: "h.png" });
    expect(out[0].players[0].stats).toMatchObject({ MIN: "30", PTS: "12" });
  });
  it("merges a player across categories and keeps category-prefixed keys", () => {
    const out = mapPlayers([{ team: { displayName: "T" }, statistics: [
      { name: "passing", labels: ["YDS"], athletes: [ath("7", "QB", ["250"])] },
      { name: "rushing", labels: ["YDS"], athletes: [ath("7", "QB", ["30"])] },
    ] }]);
    expect(out[0].players).toHaveLength(1);
    expect(out[0].players[0].stats["passing.YDS"]).toBe("250");
    expect(out[0].players[0].stats["rushing.YDS"]).toBe("30");
  });
  it("handles missing data without throwing", () => {
    expect(mapPlayers(undefined)).toEqual([]);
    expect(mapPlayers([])).toEqual([]);
    const out = mapPlayers([{ team: { displayName: "T" }, statistics: [{ name: "", labels: ["MIN"], athletes: [ath("1", "DNP", undefined)] }] }]);
    expect(out[0].players[0].stats).toEqual({});
  });
});

describe("mapRosterPlayers (soccer)", () => {
  const stat = (abbreviation: string, displayValue: string) => ({ abbreviation, displayValue });
  const entry = (id: string, over: object, stats = [stat("G", "1"), stat("A", "0")]) => ({
    athlete: { id, displayName: `P${id}`, headshot: { href: "h.png" } },
    position: { abbreviation: "F" }, starter: false, subbedIn: false, stats, ...over,
  });
  it("keeps stats for starters and used subs, and leaves unused subs without stats", () => {
    const out = mapRosterPlayers([{ team: { displayName: "Hull" }, roster: [entry("1", { starter: true }), entry("2", { subbedIn: true }), entry("3", {})] }]);
    expect(out[0].team).toBe("Hull");
    expect(out[0].players[0]).toMatchObject({ id: "1", name: "P1", position: "F", stats: { G: "1", A: "0" } });
    expect(out[0].players[1].stats).toMatchObject({ G: "1" });
    expect(out[0].players[2].stats).toEqual({});
  });
  it("handles missing rosters", () => {
    expect(mapRosterPlayers(undefined)).toEqual([]);
    expect(mapRosterPlayers([{ team: {} }])[0].players).toEqual([]);
  });
});

import { mapPrediction } from "./espn";

describe("mapPrediction", () => {
  const live = { winprobability: [{ homeWinPercentage: 0.5 }, { homeWinPercentage: 0.6681, tiePercentage: 0 }] };
  const predictor = { predictor: { homeTeam: { id: "18", gameProjection: "76.8" }, awayTeam: { id: "14", gameProjection: "23.2" } } };
  const odds = { pickcenter: [{ homeTeamOdds: { moneyLine: -155 }, awayTeamOdds: { moneyLine: 130 } }] };

  it("prefers live win probability while the game is on", () => {
    const p = mapPrediction({ ...live, ...predictor, ...odds }, "in", "18")!;
    expect(p.source).toBe("live");
    expect(p.home).toBeCloseTo(0.6681);
    expect(p.away).toBeCloseTo(0.3319);
  });
  it("uses the ESPN predictor before the game, matching the home team by id", () => {
    const p = mapPrediction({ ...predictor, ...odds }, "pre", "18")!;
    expect(p.source).toBe("predictor");
    expect(p.home).toBeCloseTo(0.768);
    expect(p.away).toBeCloseTo(0.232);
    const flipped = mapPrediction(predictor, "pre", "14")!;
    expect(flipped.home).toBeCloseTo(0.232);
  });
  it("falls back to market odds, including a draw", () => {
    expect(mapPrediction(odds, "pre", "1")!.source).toBe("odds");
    const soccer = mapPrediction({ pickcenter: [{ homeTeamOdds: { moneyLine: 150 }, awayTeamOdds: { moneyLine: 185 }, drawOdds: { moneyLine: 235 } }] }, "pre", "1")!;
    expect(soccer.draw).toBeGreaterThan(0.2);
  });
  it("gives nothing for finished games or when there is no data", () => {
    expect(mapPrediction({ ...live, ...predictor, ...odds }, "post", "18")).toBeUndefined();
    expect(mapPrediction({}, "pre", "18")).toBeUndefined();
    expect(mapPrediction({ pickcenter: [] }, "pre", "18")).toBeUndefined();
  });
});

import { mapLineups } from "./espn";

describe("mapLineups", () => {
  const e = (id: string, over: object) => ({ athlete: { id, displayName: `P${id}` }, position: { abbreviation: "M" }, jersey: id, starter: false, formationPlace: "0", ...over });

  it("reads soccer rosters: starters in formation order, the rest on the bench, plus formation", () => {
    const out = mapLineups({ rosters: [{ team: { displayName: "Hull" }, formation: "4-2-3-1", roster: [e("9", { starter: true, formationPlace: "9" }), e("1", { starter: true, formationPlace: "1" }), e("20", {})] }] });
    expect(out).toHaveLength(1);
    expect(out[0]).toMatchObject({ team: "Hull", formation: "4-2-3-1" });
    expect(out[0].starters.map((p) => p.id)).toEqual(["1", "9"]);
    expect(out[0].starters[0]).toMatchObject({ name: "P1", position: "M", jersey: "1" });
    expect(out[0].bench.map((p) => p.id)).toEqual(["20"]);
  });
  it("returns nothing while rosters are empty (lineups not released)", () => {
    expect(mapLineups({ rosters: [{ team: { displayName: "A" }, roster: [] }, { team: { displayName: "B" } }] })).toEqual([]);
    expect(mapLineups({})).toEqual([]);
  });
  it("falls back to boxscore starter flags (basketball etc.)", () => {
    const row = (id: string, starter: boolean) => ({ starter, athlete: { id, displayName: `P${id}`, jersey: id, position: { abbreviation: "G" } }, stats: ["1"] });
    const out = mapLineups({ boxscore: { players: [{ team: { displayName: "Knicks" }, statistics: [{ athletes: [row("1", true), row("2", false), row("3", true)] }] }] } });
    expect(out[0].starters.map((p) => p.id)).toEqual(["1", "3"]);
    expect(out[0].bench.map((p) => p.id)).toEqual(["2"]);
  });
  it("ignores boxscore blocks with no starter flags", () => {
    const out = mapLineups({ boxscore: { players: [{ team: { displayName: "T" }, statistics: [{ athletes: [{ athlete: { id: "1", displayName: "X" }, stats: ["1"] }] }] }] } });
    expect(out).toEqual([]);
  });
});

import { mapDepthChart } from "./espn";

describe("mapDepthChart (NFL)", () => {
  const ath = (id: string, status?: string) => ({ id, displayName: `P${id}`, injuries: status ? [{ status }] : [] });
  const pos = (abbr: string, ...athletes: object[]) => ({ position: { abbreviation: abbr }, athletes });
  const chart = {
    depthchart: [
      { name: "Base 3-4 D", positions: { lde: pos("LDE", ath("10")), nt: pos("NT", ath("11", "Out"), ath("12")) } },
      { name: "Special Teams", positions: { pk: pos("PK", ath("30")) } },
      { name: "3WR 1TE", positions: { wr1: pos("WR", ath("2", "Questionable")), qb: pos("QB", ath("1")) } },
    ],
  };

  it("takes the first healthy player at each position: offense, then defense, then special teams", () => {
    const l = mapDepthChart(chart, "Steelers")!;
    expect(l.team).toBe("Steelers");
    expect(l.note).toBe("Projected starters (depth chart)");
    expect(l.starters.map((p) => p.id)).toEqual(["1", "2", "10", "12", "30"]);
    expect(l.starters[0]).toMatchObject({ name: "P1", position: "QB" });
    expect(l.bench).toEqual([]);
  });
  it("skips players who are out or on injured reserve but keeps questionable ones", () => {
    const l = mapDepthChart({ depthchart: [{ name: "x", positions: { qb: pos("QB", ath("1", "Injured Reserve"), ath("2", "Out")) } }] }, "T");
    expect(l).toBeNull(); // nobody healthy at the only position
    expect(mapDepthChart(chart, "T")!.starters.map((p) => p.id)).toContain("2");
  });
  it("returns null for empty or missing data", () => {
    expect(mapDepthChart({}, "T")).toBeNull();
    expect(mapDepthChart({ depthchart: [] }, "T")).toBeNull();
    expect(mapDepthChart(undefined, "T")).toBeNull();
  });
});

import { mapPreview, mapStandings, mapTeamPage } from "./espn";

const stat = (name: string, displayValue: string) => ({ name, displayValue });
const entry = (id: string, name: string, stats: [string, string][], note?: object) => ({
  team: { id, displayName: name, abbreviation: name.slice(0, 3).toUpperCase(), logos: [{ href: `${id}.png` }] },
  stats: stats.map(([n, v]) => stat(n, v)),
  note,
});

describe("mapStandings", () => {
  it("builds NBA-style conference groups ordered by playoff seed, with W/L/PCT/GB/STRK cells", () => {
    const data = { children: [
      { name: "Eastern Conference", standings: { entries: [
        entry("2", "Beta", [["playoffSeed", "2"], ["wins", "10"], ["losses", "5"], ["winPercent", ".667"], ["gamesBehind", "1"], ["streak", "W2"]]),
        entry("1", "Alpha", [["playoffSeed", "1"], ["wins", "11"], ["losses", "4"], ["winPercent", ".733"], ["gamesBehind", "-"], ["streak", "L1"]]),
      ] } },
      { name: "Western Conference", standings: { entries: [] } },
    ] };
    const s = mapStandings(data, "basketball")!;
    expect(s.columns).toEqual(["W", "L", "PCT", "GB", "STRK"]);
    expect(s.groups).toHaveLength(1); // empty group dropped
    expect(s.groups[0].name).toBe("Eastern Conference");
    expect(s.groups[0].rows.map((r) => r.name)).toEqual(["Alpha", "Beta"]);
    expect(s.groups[0].rows[0]).toMatchObject({ teamId: "1", position: 1, cells: ["11", "4", ".733", "-", "L1"], logo: "1.png" });
  });
  it("uses soccer columns and ESPN's qualification note", () => {
    const data = { name: "Premier League", standings: { entries: [
      entry("9", "Gunners", [["rank", "1"], ["gamesPlayed", "11"], ["wins", "9"], ["ties", "1"], ["losses", "1"], ["pointDifferential", "+10"], ["points", "28"]], { description: "Champions League" }),
    ] } };
    const s = mapStandings(data, "soccer")!;
    expect(s.columns).toEqual(["GP", "W", "D", "L", "GD", "PTS"]);
    expect(s.groups[0].rows[0]).toMatchObject({ position: 1, cells: ["11", "9", "1", "1", "+10", "28"], note: "Champions League" });
  });
  it("falls back to feed order when there is no seed or rank, and returns null with no entries at all", () => {
    const data = { standings: { entries: [entry("1", "A", [["wins", "1"]]), entry("2", "B", [["wins", "0"]])] } };
    expect(mapStandings(data, "baseball")!.groups[0].rows.map((r) => r.position)).toEqual([1, 2]);
    expect(mapStandings({}, "basketball")).toBeNull();
    expect(mapStandings(undefined, "basketball")).toBeNull();
  });
});

describe("mapTeamPage", () => {
  const ev = (id: string, state: string, hs: unknown, as: unknown) => ({
    id, date: "2026-11-27T00:00Z",
    competitions: [{ status: { type: { state, shortDetail: state === "post" ? "Final" : "11/27" } }, venue: { fullName: "Arena" }, competitors: [
      { homeAway: "home", team: { id: "18", displayName: "Knicks", abbreviation: "NY" }, score: hs, winner: true },
      { homeAway: "away", team: { id: "14", displayName: "Heat", abbreviation: "MIA" }, score: as },
    ] }],
  });
  it("maps team info and schedule events, reading object-shaped scores", () => {
    const t = mapTeamPage({ team: { id: "18", displayName: "Knicks", abbreviation: "NY", logo: "l.png", recordSummary: "12-6", standingSummary: "2nd in Atlantic Division" }, events: [ev("1", "post", { displayValue: "100" }, { displayValue: "90" }), ev("2", "pre", undefined, undefined)] }, "nba")!;
    expect(t).toMatchObject({ id: "18", name: "Knicks", record: "12-6", standing: "2nd in Atlantic Division", logo: "l.png" });
    expect(t.games).toHaveLength(2);
    expect(t.games[0]).toMatchObject({ id: "1", leagueId: "nba", state: "post" });
    expect(t.games[0].home.score).toBe("100");
    expect(t.games[1].home.score).toBe("");
  });
  it("returns null without team data", () => {
    expect(mapTeamPage({}, "nba")).toBeNull();
    expect(mapTeamPage(undefined, "nba")).toBeNull();
  });
});

describe("mapPreview", () => {
  const data = {
    injuries: [
      { team: { displayName: "Knicks" }, injuries: [{ status: "Day-To-Day", athlete: { displayName: "M. McBride", position: { abbreviation: "G" } } }] },
      { team: { displayName: "Heat" }, injuries: [] },
    ],
    lastFiveGames: [{ team: { displayName: "Knicks", abbreviation: "NY" }, events: [{ gameResult: "W", score: "111-102", atVs: "@", opponent: { abbreviation: "TOR" } }] }],
    seasonseries: [{ title: "Regular Season Series", summary: "Series starts 11/27" }],
  };
  it("collects injuries (skipping healthy teams), recent form and the series", () => {
    const p = mapPreview(data)!;
    expect(p.injuries).toEqual([{ team: "Knicks", items: [{ name: "M. McBride", position: "G", status: "Day-To-Day" }] }]);
    expect(p.form[0]).toEqual({ team: "NY", results: [{ result: "W", score: "111-102", opponent: "TOR", atVs: "@" }] });
    expect(p.series).toEqual({ title: "Regular Season Series", summary: "Series starts 11/27" });
  });
  it("returns undefined when there is nothing to show", () => {
    expect(mapPreview({})).toBeUndefined();
    expect(mapPreview({ injuries: [{ team: {}, injuries: [] }] })).toBeUndefined();
  });
});

describe("mapDepthChart duplicates", () => {
  const pos = (abbr: string, id: string) => ({ position: { abbreviation: abbr }, athletes: [{ id, displayName: `P${id}`, injuries: [] }] });
  it("lists a player once when the depth chart has him at several positions, joining the positions", () => {
    const l = mapDepthChart({ depthchart: [
      { name: "3WR 1TE", positions: { qb: pos("QB", "1"), rb: pos("RB", "2") } },
      { name: "Special Teams", positions: { p: pos("P", "3"), h: pos("H", "3"), kr: pos("KR", "2") } },
    ] }, "T")!;
    const ids = l.starters.map((p) => p.id);
    expect(ids).toEqual([...new Set(ids)]);
    expect(l.starters.find((p) => p.id === "3")!.position).toBe("P/H");
    expect(l.starters.find((p) => p.id === "2")!.position).toBe("RB/KR");
    expect(l.starters).toHaveLength(3);
  });
});

import { mapPlayerPage, mapSearch } from "./espn";

describe("mapPlayerPage", () => {
  const bio = { athlete: { id: "3908809", displayName: "Donovan Mitchell", jersey: "45", displayHeight: "6' 2\"", displayWeight: "215 lbs", age: 30, displayExperience: "10th Season", displayBirthPlace: "Greenwich, CT", displayDraft: "2017: Rd 1, Pk 13 (DEN)", position: { displayName: "Guard" }, headshot: { href: "h.png" }, status: { name: "Active" }, team: { id: "5", displayName: "Cleveland Cavaliers", logos: [{ href: "cle.png" }] } } };
  const overview = {
    statistics: { labels: ["GP", "PTS"], splits: [{ displayName: "Regular Season", stats: ["18", "25.0"] }, { displayName: "Career", stats: ["627", "25.1"] }] },
    gameLog: {
      statistics: [{ displayName: "totals", labels: ["MIN", "PTS"], events: [{ eventId: "2", stats: ["37", "28"] }, { eventId: "1", stats: ["34", "30"] }] }],
      events: { "1": { gameDate: "2026-11-25", atVs: "vs", score: "121-102", gameResult: "W", opponent: { abbreviation: "NY" } }, "2": { gameDate: "2026-11-24", atVs: "@", score: "122-108", gameResult: "L", opponent: { abbreviation: "CHI" } } },
    },
  };
  it("maps bio, season stats and the game log joined to its events", () => {
    const p = mapPlayerPage(bio, overview)!;
    expect(p).toMatchObject({ id: "3908809", name: "Donovan Mitchell", jersey: "45", position: "Guard", headshot: "h.png", status: "Active" });
    expect(p.team).toEqual({ id: "5", name: "Cleveland Cavaliers", logo: "cle.png" });
    expect(p.bio).toEqual(["6' 2\" · 215 lbs", "Age 30", "10th Season", "Greenwich, CT", "Drafted 2017: Rd 1, Pk 13 (DEN)"]);
    expect(p.season).toEqual({ labels: ["GP", "PTS"], rows: [{ label: "Regular Season", values: ["18", "25.0"] }, { label: "Career", values: ["627", "25.1"] }] });
    expect(p.games[0].title).toBe("totals");
    expect(p.games[0].rows[0]).toMatchObject({ gameId: "2", date: "2026-11-24", atVs: "@", opponent: "CHI", result: "L", score: "122-108", values: ["37", "28"] });
  });
  it("copes with a missing overview (soccer) and skips empty bio fields", () => {
    const p = mapPlayerPage({ athlete: { id: "1", displayName: "A", age: 25 } }, undefined)!;
    expect(p.bio).toEqual(["Age 25"]);
    expect(p.season).toBeUndefined();
    expect(p.games).toEqual([]);
  });
  it("tolerates game-log rows whose event is missing", () => {
    const p = mapPlayerPage(bio, { gameLog: { statistics: [{ displayName: "x", labels: ["PTS"], events: [{ eventId: "9", stats: ["5"] }] }], events: {} } })!;
    expect(p.games[0].rows[0]).toMatchObject({ gameId: "9", opponent: "", result: "", values: ["5"] });
  });
  it("returns null without an athlete id", () => {
    expect(mapPlayerPage({}, undefined)).toBeNull();
    expect(mapPlayerPage(undefined, undefined)).toBeNull();
  });
});

describe("mapSearch", () => {
  const data = { results: [
    { type: "player", contents: [
      { uid: "s:40~l:46~a:3908809", displayName: "Donovan Mitchell", subtitle: "Cleveland Cavaliers", defaultLeagueSlug: "nba", sport: "basketball", image: { default: "p.png" } },
      { uid: "s:20~l:23~a:1", displayName: "College Guy", defaultLeagueSlug: "college-football", sport: "football" },
    ] },
    { type: "team", contents: [
      { uid: "s:40~l:46~t:18", displayName: "New York Knicks", defaultLeagueSlug: "nba", sport: "basketball", image: { default: "ny.png" } },
      { uid: "s:600~l:700~t:393", displayName: "Nottingham Forest", defaultLeagueSlug: "eng.1", sport: "soccer" },
    ] },
    { type: "article", contents: [{ displayName: "ignored" }] },
  ] };
  it("keeps only players and teams in leagues we support, with ids parsed from uid and our league ids", () => {
    const r = mapSearch(data);
    expect(r.players).toEqual([{ id: "3908809", name: "Donovan Mitchell", leagueId: "nba", leagueLabel: "NBA", team: "Cleveland Cavaliers", image: "p.png" }]);
    expect(r.teams.map((t) => [t.id, t.leagueId])).toEqual([["18", "nba"], ["393", "epl"]]);
    expect(r.teams[0]).toMatchObject({ name: "New York Knicks", logo: "ny.png" });
  });
  it("is empty for junk", () => {
    expect(mapSearch(undefined)).toEqual({ teams: [], players: [] });
    expect(mapSearch({ results: [{ type: "team", contents: [{ uid: "bad", displayName: "x", defaultLeagueSlug: "nba", sport: "basketball" }] }] })).toEqual({ teams: [], players: [] });
  });
});

describe("mapSearch suggestions", () => {
  it("passes through ESPN's spelling suggestion", () => {
    expect(mapSearch({ didYouMean: "jaylen green", results: [] })).toEqual({ teams: [], players: [], didYouMean: "jaylen green" });
  });
  it("omits the suggestion when there is none", () => {
    expect(mapSearch({ results: [] })).not.toHaveProperty("didYouMean");
  });
});

describe("mapSearch unsupported leagues", () => {
  it("reports leagues we do not cover instead of silently dropping the match", () => {
    const r = mapSearch({ results: [{ type: "player", contents: [
      { uid: "s:20~l:23~a:1", displayName: "Jaylen Green", defaultLeagueSlug: "college-football", sport: "football" },
      { uid: "s:20~l:23~a:2", displayName: "Jaylen Green", defaultLeagueSlug: "college-football", sport: "football" },
      { uid: "s:40~l:41~a:3", displayName: "Jaylen Green", defaultLeagueSlug: "mens-college-basketball", sport: "basketball" },
    ] }] });
    expect(r.players).toEqual([]);
    expect(r.unsupportedLeagues).toEqual(["college football", "mens college basketball"]);
  });
  it("omits the field when everything matched", () => {
    expect(mapSearch({ results: [] })).not.toHaveProperty("unsupportedLeagues");
  });
});

describe("mapSearch league names", () => {
  it("prefers ESPN's league name over the slug", () => {
    const r = mapSearch({ results: [
      { type: "player", contents: [{ uid: "s:20~l:23~a:1", displayName: "X", description: "NCAAF", defaultLeagueSlug: "college-football", sport: "football" }] },
      { type: "team", contents: [{ uid: "s:20~l:23~t:2", displayName: "Y", subtitle: "Argentine Primera C", defaultLeagueSlug: "arg.3", sport: "soccer" }] },
    ] });
    expect(r.unsupportedLeagues).toEqual(["NCAAF", "Argentine Primera C"]);
  });
});

import { mapStatuses } from "./espn";

describe("player availability", () => {
  it("uses the injury report over the profile status, which says Active even for injured players", () => {
    const injured = { athlete: { id: "1", displayName: "A", status: { name: "Active" }, injuries: [{ status: "Day-To-Day", shortComment: "A (groin) is questionable." }] } };
    const p = mapPlayerPage(injured, undefined)!;
    expect(p.status).toBe("Day-To-Day");
    expect(p.statusNote).toBe("A (groin) is questionable.");
  });
  it("falls back to the profile status, and to nothing when there is none", () => {
    expect(mapPlayerPage({ athlete: { id: "1", displayName: "A", status: { name: "Active" } } }, undefined)!.status).toBe("Active");
    expect(mapPlayerPage({ athlete: { id: "1", displayName: "A" } }, undefined)!.status).toBeUndefined();
  });
  it("maps the game injury report by athlete id", () => {
    const data = { injuries: [
      { team: { displayName: "Knicks" }, injuries: [{ status: "Out", athlete: { id: "10" } }, { status: "Day-To-Day", athlete: { id: "11" } }] },
      { team: { displayName: "Heat" }, injuries: [] },
    ] };
    expect(mapStatuses(data)).toEqual({ "10": "Out", "11": "Day-To-Day" });
  });
  it("is undefined when the feed has no injury report, so nobody is wrongly shown as Active", () => {
    expect(mapStatuses({})).toBeUndefined();
    expect(mapStatuses({ injuries: [] })).toBeUndefined();
  });
  it("keeps the injury status on depth-chart starters", () => {
    const chart = { depthchart: [{ name: "Offense qb", positions: { qb: { position: { abbreviation: "QB" }, athletes: [{ id: "1", displayName: "Q", injuries: [{ status: "Questionable" }] }] } } }] };
    expect(mapDepthChart(chart, "T")!.starters[0].status).toBe("Questionable");
  });
});

describe("mapGame red cards", () => {
  const event = (details: unknown[]) => ({
    id: "1",
    date: "2025-11-09T14:00Z",
    status: { type: { state: "post", shortDetail: "FT" } },
    competitions: [{ details, competitors: [{ homeAway: "home", team: { id: "10", displayName: "Home" }, score: "1" }, { homeAway: "away", team: { id: "20", displayName: "Away" }, score: "2" }] }],
  });

  it("attaches a red card to the team that received it", () => {
    const g = mapGame(event([{ redCard: true, team: { id: "20" }, clock: { displayValue: "73'" }, athletesInvolved: [{ displayName: "Dan Burn" }] }]), "epl");
    expect(g.away.redCards).toEqual([{ minute: "73'", player: "Dan Burn" }]);
    expect(g.home.redCards).toBeUndefined();
  });
  it("reads the player from the summary-style participants shape and ignores other events", () => {
    const g = mapGame(event([{ redCard: true, team: { id: "10" }, participants: [{ athlete: { displayName: "A B" } }] }, { yellowCard: true, team: { id: "10" } }]), "epl");
    expect(g.home.redCards).toEqual([{ minute: undefined, player: "A B" }]);
  });
  it("leaves teams untouched when there are no red cards", () => {
    expect(mapGame(event([]), "epl").home).not.toHaveProperty("redCards");
  });
});
