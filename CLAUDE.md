# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Abhiram Nagabothu's personal website: a single static page built with Next.js 16 (App Router, Turbopack), React 19 and Tailwind CSS 4.

## Commands

```bash
npm run dev         # http://localhost:3000
npm run build       # production build
npm run lint
npm run typecheck   # generates Next's route types, then runs tsc
npm test            # all tests, using Node's built-in runner (no Jest or Vitest)
node --test tests/chess.test.ts                             # one file
node --test --test-name-pattern="stalemate" tests/chess.test.ts   # one test
```

## Architecture

- `lib/content.ts` holds the facts: jobs, projects, research, education, links. Update the site there first. Short prose that belongs to one section is in `app/page.tsx`.
- `app/page.tsx` is a Server Component that lays out every section. Only the interactive pieces in `components/` are Client Components.
- The three demos in the Play section keep their logic in pure, tested modules, separate from the UI:
  - `lib/chess.ts` with `ChessLab`: follows the rules of Abhiram's Java ChessEngine repo, plus legal-move filtering, queen promotion and a two-ply opponent. No castling or en passant, and the page says so.
  - `lib/tokens.ts` with `TokenLab`: a word-level tokenizer and sliding window. It is not GPT-2's BPE.
  - `lib/quantum.ts` with `QuantumLab`: closed-form solution of the two-level Lindblad equation. The steady state depends only on gain and loss, which is the research finding the demo exists to show.
- `components/ParticleHero.tsx` is the hero: raw WebGL2, no 3D library. `lib/shapes.ts` builds the point clouds and the vertex shader morphs between two of them. It stops when off screen and draws one still frame under reduced motion. Its "Pause motion" button sets `data-paused` on `<html>`, so any new endless animation must also stop under `[data-paused]` in `app/globals.css`.
- `components/Artwork.tsx` holds an SVG drawing for each project and research card, chosen by the `art` key in `lib/content.ts`. Round computed coordinates, or server and browser markup can differ.

## Conventions that are easy to break

- Modules in `lib/` that tests import run directly in Node, so any relative import between them needs its `.ts` extension, and the `@/` alias won't resolve there.
- Tailwind runs through the `@tailwindcss/turbopack` loader set in `next.config.ts`. There is no PostCSS config.
- Tailwind 4 can't `@apply` classes defined in `@layer components`. Share styles by grouping selectors, as `.display, .h2` does in `app/globals.css`.
- Colour comes from tones. A `tone-*` class (night, navy, cobalt, steel, paper, hot) sets every colour variable for what's inside it, so components use `bg-surface`, `text-muted` and so on, never fixed colours. The chess board and hero particles are the exceptions. There is no separate dark mode. The look is meant to be professional: `hot` is the accent, used as a full background only for the current job and the contact section.
- Job cards stack with `position: sticky`, only on screens where a whole card fits. An `overflow: hidden` ancestor would break that, so use `overflow-x-clip`.
- Scroll reveals are pure CSS (`animation-timeline: view()`), so content stays visible without JavaScript or browser support. Keep new motion inside the `prefers-reduced-motion: no-preference` block.
- The typeface is Archivo with its width axis. The `widen` heading effect is only for headings that stay on one line, because longer ones re-wrap mid-scroll.

## Content rules

- Only publish facts found in the résumé (`public/Abhiram-Nagabothu-Resume.pdf`), the GitHub repos, or supplied by Abhiram. Don't invent metrics.
- Site copy uses no em dashes.
- The public résumé has the phone number removed. Remove it again whenever the PDF is replaced.
- Communication systems, networks, probability and statistics are not on the public résumé, but Abhi's other CV lists them.
- The rental and smartphone project has no repo link on purpose.

## Claude Code setup

- Hooks lint each edited file and check site source for em dashes and phone numbers. Both need `jq`.
- `/check-site` tests the running site in Chrome, `/update-content` covers adding jobs, projects or posts, and `/sync-github` compares projects with GitHub.
- The `fact-checker` agent compares the site with the résumé. The `design-reviewer` agent covers consistency, accessibility and mobile layout.
