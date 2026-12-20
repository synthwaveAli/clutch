# Clutch

Free live scores, game stories and news for web. It covers the core of apps like Real – Sports (scores, game pages, news, favorites) and fixes what reviewers complain about: missing women's leagues, paywalled games, a pushy in-app currency, opaque moderation.

> Unofficial project, not affiliated with ESPN or any league.
>
> Prototype: scores come from ESPN's **unofficial** public endpoints. Switch to a licensed data source before any public launch (see [Data](#data)).

## Features

- **Scoreboards** for the NBA, NFL, MLB, NHL, 20+ soccer leagues, the WNBA, NWSL, WSL and NCAA women's basketball, with a day-by-day slider and a calendar.
- **My Teams**: star teams across leagues; their games are pinned to the top of every scoreboard. Follow players and check their season stats.
- **Game pages**: scoreboard with logos, team stat comparison, player ratings (calculated 0-10), lineups with photos, soccer red cards, and win prediction.
- **Game story** ("Catch me up"): an AI-written headline, summary and animated timeline of key moments. Falls back to the key scoring plays when AI isn't configured.
- **Worth-watching flame** for live and finished games that are close or exciting.
- **Spoiler-free mode** hides scores for your teams until you tap a game.
- **Onboarding** for first-time visitors: pick leagues, then teams (and players).

## Getting started

```bash
npm install
npm run dev      # http://localhost:3000  (use -- -p 3100 for another port)
```

Open `/demo` to wipe this browser's saved picks and replay the first-visit experience.

| Command | What it does |
| --- | --- |
| `npm run dev` | Dev server |
| `npm run build` / `npm start` | Production build and server |
| `npm test` | Vitest |
| `npm run lint` | ESLint (0 errors expected; 4 `<img>` warnings are known) |
| `npx tsc --noEmit` | Typecheck |

## AI game stories

The story endpoint is `GET /api/recap/[league]/[id]`. Copy `.env.example` to `.env.local` and choose a provider:

- **GitHub Copilot** (`AI_PROVIDER=github-copilot`): uses the signed-in Copilot CLI of the user running the server (run `/login` in the Copilot CLI). Each story gets a fresh tool-free session that is deleted afterwards.
- **Anthropic** (`AI_PROVIDER=anthropic`, plus `ANTHROPIC_API_KEY`): uses `claude-haiku-5-5`.

With no provider configured the endpoint answers `503 no-key` and the page shows key scoring moments instead. Stories are generated only from the score and recent plays. Responses are cached in server memory (keyed on score and status) with a limit of 10 requests per minute per IP; move both to Redis/KV before running more than one instance.

Never commit credentials: `.env*` is gitignored except `.env.example`.

## Data

All sports data goes through one adapter, `src/lib/providers/espn.ts`, which reads ESPN's public JSON (`site.api.espn.com`). It is free but unofficial, so it is fine for a prototype or demo but not for a public launch. To change source, implement `SportsProvider` (`src/lib/providers/types.ts`) and swap it in `src/lib/providers/index.ts`. Team logos and headshots also come from the feed and belong to their owners.

## Tech

Next.js 16 (App Router) · React · TypeScript · Tailwind · Vitest · `@anthropic-ai/sdk` and the GitHub Copilot SDK for AI. Starred teams and players, spoiler mode and onboarding state live in `localStorage` until accounts exist. This Next.js version has breaking changes, so check `node_modules/next/dist/docs/` before writing Next code.

## Roadmap

News context lines, Supabase (auth, favorites sync, live chat with visible moderation), points-only predictions and friend leaderboards (no money, no purchasable currency), then polish and a Vercel deploy.
