import { access } from "node:fs/promises";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { aiProvider, buildPrompt, classifyError, generateRecap, isRecapConfigured } from "./recap";
import type { GameDetail } from "./providers/types";

const sdk = vi.hoisted(() => ({
  configure: vi.fn(),
  authStatus: vi.fn(),
  createSession: vi.fn(),
  send: vi.fn(),
  deleteSession: vi.fn(),
  disposeClient: vi.fn(),
}));
vi.mock("@microsoft/copilot-sdk", () => ({
  RuntimeConnection: { forSpawnedStdio: (options: object) => options },
  CopilotClient: class {
    constructor(options: object) { sdk.configure(options); }
    async start() {}
    getAuthStatus = sdk.authStatus;
    createSession = sdk.createSession;
    deleteSession = sdk.deleteSession;
    [Symbol.asyncDispose] = sdk.disposeClient;
  },
}));

const detail = (state: "in" | "post"): GameDetail => ({
  game: {
    id: "1",
    leagueId: "nba",
    state,
    statusText: state === "post" ? "Final" : "Q3 4:10",
    startTime: "",
    home: { id: "h", name: "Celtics", abbreviation: "BOS", score: "101" },
    away: { id: "a", name: "Heat", abbreviation: "MIA", score: "98" },
  },
  // newest first, as the ESPN adapter returns them
  plays: [
    { id: "3", clock: "4:10", period: 3, text: "Tatum makes 3-pt shot" },
    { id: "2", clock: "4:30", period: 3, text: "Butler makes layup" },
    { id: "1", clock: "5:00", period: 3, text: "Jump ball" },
  ],
  boxscore: [], players: [], lineups: [],
});

describe("buildPrompt", () => {
  it("includes teams, score and status", () => {
    const p = buildPrompt(detail("post"));
    expect(p).toContain("Heat at Celtics");
    expect(p).toContain("Heat 98 - Celtics 101");
    expect(p).toContain("Final");
  });

  it("lists plays oldest to newest", () => {
    const p = buildPrompt(detail("in"));
    expect(p.indexOf("Jump ball")).toBeLessThan(p.indexOf("Tatum makes 3-pt shot"));
  });

  describe("GitHub Copilot recaps", () => {
    beforeEach(() => {
      vi.resetAllMocks();
      vi.stubEnv("AI_PROVIDER", "github-copilot");
      vi.stubEnv("COPILOT_GITHUB_TOKEN", undefined);
      vi.stubEnv("ANTHROPIC_API_KEY", "test-anthropic-key");
      sdk.authStatus.mockResolvedValue({ isAuthenticated: true, authType: "user" });
      sdk.createSession.mockImplementation(async () => ({
        sessionId: `recap-${sdk.createSession.mock.calls.length}`,
        sendAndWait: sdk.send,
      }));
    });

    afterEach(() => vi.unstubAllEnvs());

    it("requires opt-in to use the saved CLI account, not a token", () => {
      expect(aiProvider()).toBe("github-copilot");
      expect(isRecapConfigured()).toBe(true);
      vi.stubEnv("AI_PROVIDER", undefined);
      vi.stubEnv("COPILOT_GITHUB_TOKEN", "old-token");
      expect(aiProvider()).toBe("anthropic");
    });

    it("uses isolated, tool-free sessions and returns the recap text", async () => {
      vi.stubEnv("COPILOT_GITHUB_TOKEN", "old-token");
      vi.stubEnv("GITHUB_TOKEN", "generic-token");
      sdk.send.mockResolvedValue({ data: { content: " Celtics won 101-98. " } });

      await expect(generateRecap(detail("post"))).resolves.toBe("Celtics won 101-98.");
      await expect(generateRecap(detail("in"))).resolves.toBe("Celtics won 101-98.");
      expect(sdk.configure).toHaveBeenCalledWith(expect.objectContaining({
        mode: "coding-agent",
        github: { useLoggedInUser: true },
      }));
      const [{ runtime }] = sdk.configure.mock.calls[0];
      expect(runtime.env).not.toHaveProperty("COPILOT_GITHUB_TOKEN");
      expect(runtime.env).not.toHaveProperty("GITHUB_TOKEN");
      expect(sdk.createSession).toHaveBeenCalledWith(expect.objectContaining({
        tools: { availableTools: [] },
        systemMessage: { mode: "append", content: expect.stringContaining("Use ONLY the facts") },
      }));
      expect(sdk.send).toHaveBeenCalledWith({ prompt: expect.stringContaining("Heat 98 - Celtics 101") }, 30_000);
      expect(sdk.deleteSession.mock.calls).toEqual([["recap-1"], ["recap-2"]]);
      expect(sdk.disposeClient).toHaveBeenCalledTimes(2);
      const [first, second] = sdk.createSession.mock.calls.map(([options]) => options.workingDirectory);
      expect(first).not.toBe(second);
      await expect(access(first)).rejects.toMatchObject({ code: "ENOENT" });
      await expect(access(second)).rejects.toMatchObject({ code: "ENOENT" });
    });

    it.each([{ isAuthenticated: false }, { isAuthenticated: true, authType: "gh-cli" }])(
      "requires a saved Copilot login without sending game data when auth is %j",
      async (status) => {
        sdk.authStatus.mockResolvedValue(status);
        await generateRecap(detail("post")).then(
          () => expect.unreachable("Expected an authentication error"),
          (error: unknown) => expect(classifyError(error)).toBe("no-key"),
        );
        expect(sdk.createSession).not.toHaveBeenCalled();
        expect(sdk.disposeClient).toHaveBeenCalledOnce();
      },
    );
  });
  it("asks for a catch-up while live and a recap when final", () => {
    expect(buildPrompt(detail("in"))).toContain("catch them up");
    expect(buildPrompt(detail("post"))).toContain("3-sentence recap");
  });
});
