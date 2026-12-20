import { describe, expect, it } from "vitest";
import { GET } from "./route";

const call = (favs?: string) => GET(new Request(`http://x/api/my-teams${favs === undefined ? "" : `?favs=${encodeURIComponent(favs)}`}`));

describe("GET /api/my-teams", () => {
  it("answers 400 for junk input", async () => {
    for (const bad of ["xyz:1", "nba:abc", "nba", Array.from({ length: 61 }, (_, i) => `nba:${i + 1}`).join(",")]) {
      const res = await call(bad);
      expect(res.status, bad).toBe(400);
    }
  });
  it("returns an empty list when there are no favorites", async () => {
    const res = await call("");
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ games: [] });
    expect(await (await call()).json()).toEqual({ games: [] });
  });
});
