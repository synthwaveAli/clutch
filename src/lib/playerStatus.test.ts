import { describe, expect, it } from "vitest";
import { statusTone } from "./playerStatus";

describe("statusTone", () => {
  it("green for active", () => {
    expect(statusTone("Active")).toBe("active");
    expect(statusTone("active")).toBe("active");
  });
  it("red for anyone who will not play", () => {
    for (const s of ["Out", "out", "Injured Reserve", "Suspended", "Inactive", "Out For Season"]) expect(statusTone(s), s).toBe("out");
  });
  it("amber for everything in between", () => {
    for (const s of ["Day-To-Day", "Questionable", "Doubtful", "Probable"]) expect(statusTone(s), s).toBe("questionable");
  });
  it("treats missing or blank as active", () => {
    expect(statusTone(undefined)).toBe("active");
    expect(statusTone("")).toBe("active");
  });
});
