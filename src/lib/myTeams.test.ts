import { describe, expect, it } from "vitest";
import { gamesForFavs, parseFavs } from "./myTeams";
import type { Game } from "./providers/types";

describe("parseFavs", () => {
  it("parses valid league:team pairs", () => {
    expect(parseFavs("nba:18,epl:393")).toEqual([
      { leagueId: "nba", teamId: "18" },
      { leagueId: "epl", teamId: "393" },
    ]);
  });
  it("treats empty or missing as no favorites", () => {
    expect(parseFavs("")).toEqual([]);
    expect(parseFavs(null)).toEqual([]);
  });
  it("rejects unknown leagues, non-numeric ids, malformed pairs and oversized lists", () => {
    expect(parseFavs("xyz:1")).toBeNull();
    expect(parseFavs("nba:abc")).toBeNull();
    expect(parseFavs("nba")).toBeNull();
    expect(parseFavs("nba:1234567890123")).toBeNull();
    expect(parseFavs(Array.from({ length: 61 }, (_, i) => `nba:${i + 1}`).join(","))).toBeNull();
  });
});

const g = (id: string, state: Game["state"], startTime: string, home: string, away: string): Game => ({
  id, leagueId: "nba", state, statusText: "", startTime,
  home: { id: home, name: home, abbreviation: home, score: "" },
  away: { id: away, name: away, abbreviation: away, score: "" },
});

describe("gamesForFavs", () => {
  const games = [
    g("1", "post", "2026-11-27T00:00:00Z", "a", "b"),
    g("2", "pre", "2026-11-27T05:00:00Z", "c", "a"),
    g("3", "in", "2026-11-27T03:00:00Z", "a", "d"),
    g("4", "pre", "2026-11-27T01:00:00Z", "a", "e"),
    g("5", "in", "2026-11-27T02:00:00Z", "x", "y"),
  ];
  it("keeps only games with a starred team, live first, then upcoming by start, then finished", () => {
    expect(gamesForFavs(games, new Set(["a"])).map((x) => x.id)).toEqual(["3", "4", "2", "1"]);
  });
  it("returns nothing for no favorites", () => {
    expect(gamesForFavs(games, new Set())).toEqual([]);
  });
});
