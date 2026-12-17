# FloraRun — notes for Claude

@AGENTS.md

## Project

Static (SSG) Astro site for **FloraRun Cieza 2027**, a 5K/10K trail race + 5K interpretive hike on
21 Feb 2027 at Paraje El Horno, Cieza. **UI language: Spanish** (`<html lang="es">`); code,
comments and commit messages in English. Event facts: `docs/event.md`. Poster:
`docs/florarun-2027-poster.png`. Brand palette: `docs/brand-colors.md` → Tailwind `@theme`
tokens (`flora-*`) in `src/styles/global.css`. Event data lives in `src/lib/event.ts`.

## Tooling

- Node 22.23.4 via `nvm use` (Astro 7.5 requires >= 22.23.4). pnpm 12 via corepack. Never npm.
- TypeScript is pinned to **6.0.x**: TS 7 is not supported yet by `typescript-eslint` and
  `@astrojs/check`. Don't bump it until both allow it.
- Tailwind v4 through `@tailwindcss/vite` (no `tailwind.config.js`); customise in `global.css`.
- ESLint flat config (`eslint.config.js`, `defineConfig` from `eslint/config`), Prettier with
  astro + tailwind plugins (tailwind last). Double quotes, semicolons, width 100.
- Unit tests: `src/**/*.test.ts` (Vitest via Astro `getViteConfig`; components through the Astro
  Container API). E2E: `e2e/*.spec.ts`, Chromium only, against `build` + `preview`.
- Playwright's webServer uses `astro preview --ignore-lock`: Astro 7 auto-backgrounds
  dev/preview when it detects an agent, which makes Playwright think the server died.
- Pre-commit hook (Husky + lint-staged) runs ESLint --fix + Prettier on staged files.

## Before finishing a task

Run `pnpm validate` (lint, format:check, astro check, unit, e2e).
