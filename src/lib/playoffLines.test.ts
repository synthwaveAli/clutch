import { describe, expect, it } from "vitest";
import { lineAfter, zoneFor } from "./playoffLines";

describe("playoff lines", () => {
  it("NBA: 1-6 playoffs, 7-10 play-in, rest out", () => {
    expect(zoneFor("nba", 1)).toBe("Playoffs");
    expect(zoneFor("nba", 6)).toBe("Playoffs");
    expect(zoneFor("nba", 7)).toBe("Play-in");
    expect(zoneFor("nba", 10)).toBe("Play-in");
    expect(zoneFor("nba", 11)).toBeNull();
  });
  it("marks where each zone ends so the table can draw a divider", () => {
    expect(lineAfter("nba", 6)).toBe(true);
    expect(lineAfter("nba", 10)).toBe(true);
    expect(lineAfter("nba", 5)).toBe(false);
    expect(lineAfter("nfl", 7)).toBe(true);
  });
  it("leagues without configured lines have none", () => {
    expect(zoneFor("mls", 1)).toBeNull();
    expect(lineAfter("laliga", 4)).toBe(false);
    expect(zoneFor("nba", 0)).toBeNull();
  });
});
