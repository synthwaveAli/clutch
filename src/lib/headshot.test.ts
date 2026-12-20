import { describe, expect, it } from "vitest";
import { headshotUrl } from "./headshot";

describe("headshotUrl", () => {
  it("uses the league slug for US leagues", () => {
    expect(headshotUrl({ sport: "basketball", slug: "nba" }, "3945274")).toBe("https://a.espncdn.com/i/headshots/nba/players/full/3945274.png");
    expect(headshotUrl({ sport: "basketball", slug: "womens-college-basketball" }, "1")).toContain("/womens-college-basketball/");
  });
  it("shares one folder for every soccer league", () => {
    expect(headshotUrl({ sport: "soccer", slug: "eng.1" }, "9")).toBe("https://a.espncdn.com/i/headshots/soccer/players/full/9.png");
  });
});
