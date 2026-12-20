import { describe, expect, it } from "vitest";
import { playerKey, togglePlayer } from "./favoritePlayers";

const p = { leagueId: "nba", id: "123", name: "A Player" };

describe("togglePlayer", () => {
  it("adds a missing player with its key", () => {
    expect(togglePlayer([], p)).toEqual([{ ...p, key: "nba:123" }]);
  });
  it("removes a player that is already starred", () => {
    expect(togglePlayer(togglePlayer([], p), p)).toEqual([]);
  });
  it("keeps other players", () => {
    const other = { leagueId: "wnba", id: "9", name: "B" };
    const list = togglePlayer(togglePlayer([], p), other);
    expect(togglePlayer(list, p).map((x) => x.key)).toEqual([playerKey("wnba", "9")]);
  });
});
