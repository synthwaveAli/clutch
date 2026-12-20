import { describe, expect, it } from "vitest";
import { compareStats } from "./compareStats";

const s = (label: string, value: string) => ({ label, value });

describe("compareStats", () => {
  it("computes shares and the leader", () => {
    const [r] = compareStats([s("Rebounds", "45")], [s("Rebounds", "55")]);
    expect(r.awayShare).toBeCloseTo(0.45);
    expect(r.homeShare).toBeCloseTo(0.55);
    expect(r.leader).toBe("home");
  });
  it("handles ties and zeros without NaN", () => {
    const [r] = compareStats([s("Blocks", "0")], [s("Blocks", "0")]);
    expect(r).toMatchObject({ awayShare: 0.5, homeShare: 0.5, leader: null });
    const [t] = compareStats([s("Steals", "6")], [s("Steals", "6")]);
    expect(t.leader).toBeNull();
  });
  it("tolerates placeholders and made-attempt values", () => {
    const [a, b] = compareStats([s("A", "--"), s("FG", "12-25")], [s("A", "3"), s("FG", "20-40")]);
    expect(a.awayShare).toBe(0);
    expect(a.leader).toBe("home");
    expect(b.away).toBe("12-25");
    expect(Number.isNaN(b.homeShare)).toBe(false);
  });
  it("drops labels missing on one side and caps rows", () => {
    expect(compareStats([s("A", "1"), s("B", "2")], [s("B", "3")]).map((r) => r.label)).toEqual(["B"]);
    const many = Array.from({ length: 20 }, (_, i) => s(`L${i}`, "1"));
    expect(compareStats(many, many, 8)).toHaveLength(8);
  });
  it("treats turnovers and fouls as lower-is-better", () => {
    expect(compareStats([s("Turnovers", "5")], [s("Turnovers", "12")])[0].leader).toBe("away");
    expect(compareStats([s("Fouls", "20")], [s("Fouls", "10")])[0].leader).toBe("home");
  });

  it("treats cards and offsides as lower-is-better", () => {
    const [r] = compareStats([{ label: "Red Cards", value: "0" }], [{ label: "Red Cards", value: "1" }]);
    expect(r!.leader).toBe("away");
  });
});
