import { describe, expect, it } from "vitest";
import { parsePlayers } from "./myPlayers";

describe("parsePlayers", () => {
  it("parses valid refs", () => {
    expect(parsePlayers("nba:123,wnba:45")).toEqual([{ leagueId: "nba", id: "123" }, { leagueId: "wnba", id: "45" }]);
  });
  it("treats empty as none", () => { expect(parsePlayers(null)).toEqual([]); });
  it("rejects unknown league, bad id and too many", () => {
    expect(parsePlayers("zzz:1")).toBeNull();
    expect(parsePlayers("nba:abc")).toBeNull();
    expect(parsePlayers(Array.from({ length: 31 }, () => "nba:1").join(","))).toBeNull();
  });
});
