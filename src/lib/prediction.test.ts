import { describe, expect, it } from "vitest";
import { fromMoneylines } from "./prediction";

describe("fromMoneylines", () => {
  it("converts American odds to probabilities that sum to 1 (vig removed)", () => {
    const p = fromMoneylines({ home: -155, away: 130 })!;
    expect(p.home + p.away).toBeCloseTo(1);
    expect(p.home).toBeGreaterThan(0.55);
    expect(p.home).toBeLessThan(0.65);
    expect(p.draw).toBeUndefined();
  });
  it("handles a 3-way market with a draw", () => {
    const p = fromMoneylines({ home: 150, away: 185, draw: 235 })!;
    expect(p.home + p.away + p.draw!).toBeCloseTo(1);
    expect(p.draw).toBeGreaterThan(0.2);
  });
  it("even odds split 50/50", () => {
    expect(fromMoneylines({ home: 100, away: 100 })).toMatchObject({ home: 0.5, away: 0.5 });
  });
  it("returns null for missing or nonsense odds", () => {
    expect(fromMoneylines({ home: NaN, away: 120 })).toBeNull();
    expect(fromMoneylines({ home: 0, away: 0 })).toBeNull();
    expect(fromMoneylines({ home: 120, away: undefined as unknown as number })).toBeNull();
  });
});
