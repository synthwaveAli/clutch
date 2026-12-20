import { describe, expect, it } from "vitest";
import { firstRunTarget } from "./onboarding";

describe("firstRunTarget", () => {
  it("sends brand-new visitors to pick teams", () => {
    expect(firstRunTarget({ onboarded: false, favCount: 0 })).toBe("/welcome");
  });
  it("sends everyone who already has teams to the scores, even if the flag was never set", () => {
    expect(firstRunTarget({ onboarded: false, favCount: 2 })).toBe("/nba");
  });
  it("does not ask again after the visitor finished or skipped", () => {
    expect(firstRunTarget({ onboarded: true, favCount: 0 })).toBe("/nba");
    expect(firstRunTarget({ onboarded: true, favCount: 3 })).toBe("/nba");
  });
});
