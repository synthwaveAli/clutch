import { describe, expect, it } from "vitest";
import { num, ratePlayer, summaryLine } from "./rating";

describe("num", () => {
  it("parses leading numbers and tolerates junk", () => {
    expect(num("28")).toBe(28);
    expect(num("3-7")).toBe(3);
    expect(num("+2")).toBe(2);
    expect(num("--")).toBe(0);
    expect(num("")).toBe(0);
  });
});

describe("ratePlayer", () => {
  it("rates a big basketball night highly", () => {
    const r = ratePlayer("basketball", { MIN: "34", PTS: "28", REB: "7", AST: "5", STL: "1", BLK: "0", TO: "2", FG: "10-18" })!;
    expect(r).toBeGreaterThanOrEqual(8);
    expect(r).toBeLessThanOrEqual(10);
  });
  it("rates a poor night below 5", () => {
    expect(ratePlayer("basketball", { MIN: "20", PTS: "2", REB: "1", AST: "0", TO: "3", FG: "1-8" })!).toBeLessThan(5);
  });
  it("returns null for DNP, empty or placeholder minutes", () => {
    expect(ratePlayer("basketball", { MIN: "0", PTS: "0" })).toBeNull();
    expect(ratePlayer("basketball", {})).toBeNull();
    expect(ratePlayer("basketball", { MIN: "--" })).toBeNull();
  });
  it("never decreases with more points and stays within 0-10", () => {
    const base = { MIN: "30", REB: "3", AST: "3", TO: "1", FG: "5-10" };
    let prev = -1;
    for (const pts of [0, 5, 15, 30, 60, 200]) {
      const r = ratePlayer("basketball", { ...base, PTS: String(pts) })!;
      expect(r).toBeGreaterThanOrEqual(prev);
      expect(r).toBeLessThanOrEqual(10);
      prev = r;
    }
  });
  it("rates hockey by goals, assists, plus/minus", () => {
    expect(ratePlayer("hockey", { G: "2", A: "1", "+/-": "+2", SOG: "5" })!).toBeGreaterThan(
      ratePlayer("hockey", { G: "0", A: "0", "+/-": "-2", SOG: "1" })!,
    );
  });
  it("rates soccer; an on-pitch player with no actions sits around the middle", () => {
    expect(ratePlayer("soccer", { G: "1", A: "1", SHOT: "3", SOG: "2" })!).toBeGreaterThan(ratePlayer("soccer", { G: "0", A: "0", SHOT: "0", SOG: "0" })!);
    const idle = ratePlayer("soccer", { G: "0", A: "0", SHOT: "0", SOG: "0" })!;
    expect(idle).toBeGreaterThanOrEqual(5);
    expect(idle).toBeLessThanOrEqual(6);
  });
  it("rates football and baseball with category-prefixed keys", () => {
    expect(ratePlayer("football", { "passing.YDS": "300", "passing.TD": "3", "passing.INT": "0" })!).toBeGreaterThan(
      ratePlayer("football", { "passing.YDS": "120", "passing.TD": "0", "passing.INT": "3" })!,
    );
    expect(ratePlayer("baseball", { "batting.H": "3", "batting.HR": "1", "batting.RBI": "4" })!).toBeGreaterThan(
      ratePlayer("baseball", { "batting.H": "0", "batting.HR": "0", "batting.RBI": "0", "batting.K": "3" })!,
    );
  });
  it("returns null for unknown sports", () => {
    expect(ratePlayer("curling", { PTS: "3" })).toBeNull();
  });
});

describe("summaryLine", () => {
  it("lists the headline stats", () => {
    expect(summaryLine("basketball", { PTS: "28", REB: "7", AST: "5" })).toBe("28 pts · 7 reb · 5 ast");
  });
  it("skips zero stats and has a fallback", () => {
    expect(summaryLine("hockey", { G: "0", A: "0" })).toBe("–");
    expect(summaryLine("soccer", { G: "1", A: "0" })).toBe("1 g");
  });
});
