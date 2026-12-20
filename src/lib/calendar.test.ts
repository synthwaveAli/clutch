import { describe, expect, it } from "vitest";
import { monthLabel, monthMatrix, shiftMonth, toYearMonth } from "./calendar";

describe("calendar", () => {
  it("lays out November 2025 (starts on a Saturday, 30 days)", () => {
    const m = monthMatrix({ year: 2025, month: 10 });
    expect(m[0]).toEqual([null, null, null, null, null, null, "2025-11-01"]);
    expect(m.at(-1)!.filter(Boolean).at(-1)).toBe("2025-11-30");
    expect(m.every((w) => w.length === 7)).toBe(true);
    expect(m.flat().filter(Boolean)).toHaveLength(30);
  });
  it("handles leap-year February", () => {
    expect(monthMatrix({ year: 2024, month: 1 }).flat().filter(Boolean)).toHaveLength(29);
  });
  it("shifts months across year boundaries", () => {
    expect(shiftMonth({ year: 2025, month: 11 }, 1)).toEqual({ year: 2026, month: 0 });
    expect(shiftMonth({ year: 2025, month: 0 }, -1)).toEqual({ year: 2024, month: 11 });
    expect(shiftMonth({ year: 2025, month: 5 }, -12)).toEqual({ year: 2024, month: 5 });
  });
  it("parses and labels", () => {
    expect(toYearMonth("2025-11-09")).toEqual({ year: 2025, month: 10 });
    expect(monthLabel({ year: 2025, month: 10 })).toBe("November 2025");
  });
});
