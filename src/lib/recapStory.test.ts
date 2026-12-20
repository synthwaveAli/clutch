import { describe, expect, it } from "vitest";
import { fallbackStory, parseStory, periodLabel } from "./recapStory";
import type { Game, Play } from "./providers/types";

const game = (over: Partial<Game> = {}, a = "100", h = "124"): Game => ({
  id: "1", leagueId: "nba", state: "post", statusText: "Final", startTime: "",
  away: { id: "a", name: "Nets", abbreviation: "BKN", score: a },
  home: { id: "h", name: "Raptors", abbreviation: "TOR", score: h },
  ...over,
});

describe("periodLabel", () => {
  it("labels per sport", () => {
    expect(periodLabel("basketball", 2)).toBe("Q2");
    expect(periodLabel("basketball", 5)).toBe("OT");
    expect(periodLabel("basketball", 6)).toBe("OT2");
    expect(periodLabel("hockey", 3)).toBe("P3");
    expect(periodLabel("soccer", 2)).toBe("2H");
    expect(periodLabel("baseball", 7)).toBe("Inn 7");
  });
});

describe("parseStory", () => {
  it("parses JSON, even inside a code fence", () => {
    const s = parseStory('```json\n{"headline":"H","summary":"S","moments":[{"when":"Q4 1:00","title":"T","text":"x"},{"when":"","title":""}]}\n```');
    expect(s).toEqual({ headline: "H", summary: "S", moments: [{ when: "Q4 1:00", title: "T", text: "x" }] });
  });
  it("falls back to plain text as the summary", () => {
    expect(parseStory("Raptors won 124-100.")).toEqual({ summary: "Raptors won 124-100.", moments: [] });
  });
  it("treats broken JSON as plain text", () => {
    expect(parseStory("{oops").moments).toEqual([]);
  });
});

describe("fallbackStory", () => {
  const plays: Play[] = [ // newest first
    { id: "4", period: 4, clock: "0:10", text: "Late bucket", scoring: true },
    { id: "3", period: 4, clock: "2:00", text: "Mid bucket", scoring: true },
    { id: "2", period: 4, clock: "3:00", text: "Third bucket", scoring: true },
    { id: "1", period: 3, clock: "5:00", text: "Q3 bucket", scoring: true },
    { id: "0", period: 3, clock: "6:00", text: "Missed shot" },
  ];
  it("writes a headline and takes the last two scoring plays per period, oldest first", () => {
    const s = fallbackStory(game(), plays, "basketball");
    expect(s.headline).toBe("Raptors rout Nets, 124–100");
    expect(s.moments.map((m) => m.title)).toEqual(["Q3 bucket", "Mid bucket", "Late bucket"]);
    expect(s.moments[0]!.when).toBe("Q3 5:00");
  });
  it("uses soccer wording", () => {
    expect(fallbackStory(game({}, "1", "2"), [], "soccer").headline).toBe("Raptors edge Nets, 2–1");
  });
  it("handles draws, live games and upcoming games", () => {
    expect(fallbackStory(game({}, "1", "1"), [], "soccer").headline).toContain("draw");
    expect(fallbackStory(game({ state: "in" }), [], "basketball").headline).toContain("lead");
    expect(fallbackStory(game({ state: "pre" }), [], "basketball").moments).toEqual([]);
  });
});
