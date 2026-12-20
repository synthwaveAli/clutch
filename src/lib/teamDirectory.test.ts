import { describe, expect, it } from "vitest";
import { teamDirectory } from "./teamDirectory";
import type { Standings } from "./providers/types";

const row = (teamId: string, name: string) => ({ teamId, name }) as never;

describe("teamDirectory", () => {
  it("returns [] for missing standings", () => { expect(teamDirectory(null)).toEqual([]); });
  it("dedupes teams across groups and sorts A-Z", () => {
    const s = { groups: [{ rows: [row("2", "Zebras"), row("1", "Aces")] }, { rows: [row("1", "Aces")] }] } as unknown as Standings;
    expect(teamDirectory(s).map((t) => t.name)).toEqual(["Aces", "Zebras"]);
  });
});
