import { describe, expect, it } from "vitest";
import { etDate, isDateParam, shiftDate, toEspnDate } from "./dates";

describe("dates", () => {
  it("validates YYYY-MM-DD params, including real calendar dates", () => {
    expect(isDateParam("2026-11-25")).toBe(true);
    expect(isDateParam("2026-02-30")).toBe(false);
    expect(isDateParam("2026-13-01")).toBe(false);
    expect(isDateParam("20261125")).toBe(false);
    expect(isDateParam("")).toBe(false);
    expect(isDateParam(undefined)).toBe(false);
    expect(isDateParam("2026-11-25; rm")).toBe(false);
  });
  it("shifts across month and year boundaries and leap days", () => {
    expect(shiftDate("2026-11-30", 1)).toBe("2026-12-01");
    expect(shiftDate("2026-01-01", -1)).toBe("2025-12-31");
    expect(shiftDate("2028-02-28", 1)).toBe("2028-02-29");
    expect(shiftDate("2026-03-01", -1)).toBe("2026-02-28");
  });
  it("converts to ESPN's compact format", () => {
    expect(toEspnDate("2026-11-25")).toBe("20261125");
  });
  it("gets the Eastern calendar date of an instant", () => {
    expect(etDate("2026-11-28T00:00:00Z")).toBe("2026-11-27"); // 7pm ET
    expect(etDate("2026-11-27T14:00:00Z")).toBe("2026-11-27");
    expect(etDate("garbage")).toBeNull();
  });
});
