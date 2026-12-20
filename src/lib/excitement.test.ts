import { describe, expect, it } from "vitest";
import { excitement, excitementLabel, fireLabel, fireTier, gameProgress } from "./excitement";
import type { Game } from "./providers/types";

type Over = Omit<Partial<Game>, "home" | "away"> & { home?: string; away?: string };
const game = (over: Over): Game => ({
  id: "1",
  leagueId: "nba",
  state: "in",
  statusText: "",
  startTime: "",
  period: 4,
  clock: "1:00",
  ...over,
  home: { id: "h", name: "H", abbreviation: "H", score: over.home ?? "100" },
  away: { id: "a", name: "A", abbreviation: "A", score: over.away ?? "100" },
});

describe("gameProgress", () => {
  it("is 0 at tip-off and ~0.5 at halftime in the NBA", () => {
    expect(gameProgress("nba", 1, "12:00")).toBe(0);
    expect(gameProgress("nba", 3, "12:00")).toBeCloseTo(0.5);
  });
  it("treats overtime as fully played", () => {
    expect(gameProgress("nba", 5, "3:00")).toBe(1);
  });
  it("reads seconds-only clocks and soccer minutes", () => {
    expect(gameProgress("nba", 4, "34.5")).toBeGreaterThan(0.98);
    expect(gameProgress("epl", 2, "45'")).toBeCloseTo(0.5);
  });
});

describe("excitement", () => {
  it("is null unless the game is live", () => {
    expect(excitement(game({ state: "pre" }))).toBeNull();
    expect(excitement(game({ state: "post" }))).toBeNull();
  });
  it("rates a tied game in the final minute as must-watch", () => {
    const s = excitement(game({}))!;
    expect(s).toBeGreaterThanOrEqual(90);
    expect(excitementLabel(s)).toBe("Must watch");
  });
  it("rates a late blowout as casual", () => {
    const s = excitement(game({ home: "120", away: "90", clock: "2:00" }))!;
    expect(s).toBeLessThanOrEqual(5);
    expect(excitementLabel(s)).toBe("Casual");
  });
  it("rates a tied early game below the same game late", () => {
    const early = excitement(game({ period: 1, clock: "11:00" }))!;
    const late = excitement(game({}))!;
    expect(early).toBeLessThan(late);
  });
  it("handles soccer scale (a 1-goal game in the 85th minute is exciting)", () => {
    const s = excitement(game({ leagueId: "epl", home: "2", away: "1", period: 2, clock: "85'" }))!;
    expect(s).toBeGreaterThanOrEqual(50);
  });
});

describe("soccer leagues", () => {
  it("gives every soccer league in leagues.ts a worth-watching score", async () => {
    const { LEAGUES } = await import("./leagues");
    for (const l of LEAGUES.filter((x) => x.sport === "soccer")) {
      expect(excitement(game({ leagueId: l.id, period: 2, clock: "80'", home: "1", away: "1" })), l.id).not.toBeNull();
    }
  });
});

describe("fireTier", () => {
  it("lights up a tied game late as hot and a mild one as good", () => {
    expect(fireTier(game({}))).toBe("hot");
    expect(fireTier(game({ home: "100", away: "92", period: 4, clock: "5:00" }))).toBe("good");
  });
  it("ignores blowouts, upcoming games and unknown leagues", () => {
    expect(fireTier(game({ home: "130", away: "90" }))).toBeNull();
    expect(fireTier(game({ state: "pre" }))).toBeNull();
    expect(fireTier(game({ leagueId: "nope" }))).toBeNull();
  });
  it("rates finished basketball by final margin", () => {
    expect(fireTier(game({ state: "post", home: "101", away: "100" }))).toBe("hot");
    expect(fireTier(game({ state: "post", home: "104", away: "100" }))).toBe("good");
    expect(fireTier(game({ state: "post", home: "120", away: "100" }))).toBeNull();
  });
  it("needs a close, entertaining finish in low-scoring sports", () => {
    expect(fireTier(game({ state: "post", leagueId: "epl", home: "2", away: "2" }))).toBe("good");
    expect(fireTier(game({ state: "post", leagueId: "epl", home: "1", away: "0" }))).toBeNull();
    expect(fireTier(game({ state: "post", leagueId: "epl", home: "4", away: "0" }))).toBeNull();
  });
  it("labels by state", () => {
    expect(fireLabel(game({}), "hot")).toBe("Must watch");
    expect(fireLabel(game({ state: "post" }), "good")).toBe("Close game");
  });
});
