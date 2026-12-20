import { describe, expect, it } from "vitest";
import { refreshInterval } from "./refresh";

const NOW = Date.parse("2026-11-27T23:00:00Z");
const g = (state: "pre" | "in" | "post", startTime = "2026-11-28T00:00:00Z") => ({ state, startTime });

describe("refreshInterval", () => {
  it("polls every 20s while any game is live", () => {
    expect(refreshInterval([g("post"), g("in")], NOW)).toBe(20_000);
  });
  it("polls every 20s for a game about to start or already past its start time", () => {
    expect(refreshInterval([g("pre", "2026-11-28T00:00:00Z")], NOW)).toBe(20_000);
    expect(refreshInterval([g("pre", "2026-11-27T22:30:00Z")], NOW)).toBe(20_000);
  });
  it("polls every 60s for a game starting within 3 hours", () => {
    expect(refreshInterval([g("pre", "2026-11-28T01:30:00Z")], NOW)).toBe(60_000);
  });
  it("polls every 5 min for later games, so an open tab still catches tip-off", () => {
    expect(refreshInterval([g("pre", "2026-11-28T10:00:00Z")], NOW)).toBe(300_000);
  });
  it("does not poll when everything is finished or the list is empty", () => {
    expect(refreshInterval([g("post")], NOW)).toBeNull();
    expect(refreshInterval([], NOW)).toBeNull();
  });
  it("ignores an unparseable start time without crashing", () => {
    expect(refreshInterval([g("pre", "")], NOW)).toBe(300_000);
  });
  it("lets a single-game page poll faster while live", () => {
    expect(refreshInterval([g("in")], NOW, 5_000)).toBe(5_000);
    expect(refreshInterval([g("pre", "2026-11-28T10:00:00Z")], NOW, 5_000)).toBe(300_000); // only live speeds up
  });
});
