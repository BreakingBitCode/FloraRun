# FloraRun — Project Init Plan

> Status: **done** (2026-12-18). All checks in section 6 pass. Extra: added `@types/node@22` (needed by `playwright.config.ts` under TS 6).

## 1. Goal

Repository: https://github.com/BreakingBitCode/FloraRun (`origin`, branch `main`).

Set up the `FloraRun` project **directly in this folder** (`BreakingBitCode/FloraRun`, no nested
`FloraRun/FloraRun`) with:

| Area        | Tool                                                                         |
| ----------- | ---------------------------------------------------------------------------- |
| Framework   | Astro                                                                        |
| Styles      | Tailwind CSS (v4, through the Vite plugin)                                   |
| E2E tests   | Playwright (plus the Chrome DevTools skill for manual checks in the browser) |
| Unit tests  | Vitest                                                                       |
| Lint        | ESLint (flat config)                                                         |
| Format      | Prettier                                                                     |
| Editor      | EditorConfig                                                                 |
| Runtime     | Node 22 (managed with `nvm`)                                                 |
| Package mgr | pnpm                                                                         |

## 2. Environment found (2026-12-18)

- Folder is empty, not a git repo.
- `nvm` installed. Node 22 versions available: 22.14.0, 22.16.0, 22.21.1, 22.23.1, **22.23.4 (current)**.
- Global `pnpm` is **9.15.9** (latest is 12.29.0). `corepack` 0.36.0 is available.

## 3. Versions (latest on npm today) and compatibility check

| Package                       | Latest    | Planned      | Notes                                                                                                                    |
| ----------------------------- | --------- | ------------ | ------------------------------------------------------------------------------------------------------------------------ |
| `astro`                       | 7.5.2     | **7.5.2**    | Requires **Node >= 22.23.4** → we must pin exactly 22.23.4 (older 22.x installs won't work). Uses Vite ^8.4.2.           |
| `tailwindcss`                 | 4.3.5     | **4.3.5**    |                                                                                                                          |
| `@tailwindcss/vite`           | 4.3.5     | **4.3.5**    | Peer Vite ^5–^8 ✅                                                                                                       |
| `vitest`                      | 5.1.2     | **5.1.2**    | Node ^22.12 ✅, peer Vite ^6–^8 ✅ (shares Astro's Vite 8 via `getViteConfig`)                                           |
| `@playwright/test`            | 1.66.0    | **1.66.0**   | Node >= 20 ✅                                                                                                            |
| `eslint`                      | 10.17.0   | **10.17.0**  |                                                                                                                          |
| `@eslint/js`                  | 10.0.1    | **10.0.1**   | Peer eslint ^10 ✅                                                                                                       |
| `typescript-eslint`           | 8.76.0    | **8.76.0**   | Peer eslint ^10 ✅, **TypeScript < 6.1** ⚠️                                                                              |
| `eslint-plugin-astro`         | 3.2.3     | **3.2.3**    | Peer eslint >= 10, typescript-eslint >= 8.61 ✅, Node ^22.22.3 ✅                                                        |
| `eslint-config-prettier`      | 10.2.0    | **10.2.0**   |                                                                                                                          |
| `globals`                     | 17.15.0   | **17.15.0**  |                                                                                                                          |
| `prettier`                    | 3.10.3    | **3.10.3**   |                                                                                                                          |
| `prettier-plugin-astro`       | 1.1.2     | **1.1.2**    |                                                                                                                          |
| `prettier-plugin-tailwindcss` | 0.8.1     | **0.8.1**    | Must be the **last** plugin in the list                                                                                  |
| `typescript`                  | **7.1.2** | **6.0.3** ⚠️ | TS 7 is **not** supported yet by `typescript-eslint` (`<6.1.0`) nor `@astrojs/check` (`^5 \|\| ^6`). Using latest 6.0.x. |
| `@astrojs/check`              | 0.9.12    | **0.9.12**   | For `astro check` (type checking `.astro` files)                                                                         |
| `pnpm`                        | 12.29.0   | see question |                                                                                                                          |

Exact versions will be re-verified with `pnpm view` right before installing, and `pnpm install`
must finish with **no peer-dependency warnings**.

## 4. Steps

1. **Node**
   - `nvm use 22.23.4`
   - Create `.nvmrc` → `22.23.4`
   - `package.json` → `"engines": { "node": ">=22.23.4 <23" }`
2. **pnpm**
   - Pin it with `"packageManager": "pnpm@<version>"` in `package.json` + `corepack enable`
     (so everyone uses the same pnpm, no matter the global one).
   - `.npmrc` → `engine-strict=true`
3. **Scaffold Astro in the current folder**
   - `pnpm create astro@latest . --template minimal --typescript strict --no-install --no-git --skip-houston`
   - Rename package to `flora-run`.
4. **Tailwind**
   - `pnpm astro add tailwind` (adds `@tailwindcss/vite` to `astro.config.mjs` and creates
     `src/styles/global.css` with `@import "tailwindcss";`).
   - Import `global.css` in a base layout `src/layouts/Layout.astro`.
5. **Vitest**
   - `vitest.config.ts` using Astro's `getViteConfig()`.
   - Tests in `src/**/*.test.ts`. Example test for a small util + one for an Astro component using
     the Astro Container API.
   - Coverage with `@vitest/coverage-v8` (optional, see questions).
6. **Playwright**
   - `pnpm create playwright` equivalent done by hand: `playwright.config.ts`, tests in `e2e/`.
   - `webServer` runs `pnpm build && pnpm preview` so tests hit the production build.
   - `pnpm exec playwright install --with-deps <browsers>`.
   - Example smoke test: home page loads and has the expected title.
7. **ESLint** — `eslint.config.js` (flat config):
   `@eslint/js` recommended + `typescript-eslint` recommended + `eslint-plugin-astro` recommended +
   `eslint-config-prettier` (last, disables style rules that fight Prettier). Ignore `dist/`,
   `.astro/`, `playwright-report/`, `test-results/`, `coverage/`.
8. **Prettier** — `.prettierrc.json` with plugins `prettier-plugin-astro`,
   `prettier-plugin-tailwindcss` (last) and `.prettierignore`.
9. **EditorConfig** — `.editorconfig`: UTF-8, LF, 2 spaces, final newline, trim trailing
   whitespace (except `*.md`).
10. **Scripts** in `package.json`:

    ```jsonc
    "dev": "astro dev",
    "build": "astro check && astro build",
    "preview": "astro preview",
    "check": "astro check",
    "lint": "eslint .",
    "lint:fix": "eslint . --fix",
    "format": "prettier --write .",
    "format:check": "prettier --check .",
    "test": "vitest run",
    "test:watch": "vitest",
    "test:e2e": "playwright test",
    "test:e2e:ui": "playwright test --ui",
    "validate": "pnpm lint && pnpm format:check && pnpm check && pnpm test && pnpm test:e2e"
    ```

11. **VS Code** (optional) — `.vscode/extensions.json` recommending Astro, ESLint, Prettier,
    Tailwind CSS IntelliSense, EditorConfig, Playwright.
12. **`.gitignore`** — Astro defaults + Playwright/Vitest outputs.

## 5. Final folder layout

```
FloraRun/
├── .editorconfig
├── .gitignore
├── .npmrc
├── .nvmrc
├── .prettierrc.json
├── .prettierignore
├── .vscode/extensions.json
├── .husky/pre-commit
├── CLAUDE.md
├── docs/               (event info, poster, brand colours)
├── astro.config.mjs
├── e2e/home.spec.ts
├── eslint.config.js
├── package.json
├── playwright.config.ts
├── pnpm-lock.yaml
├── public/
├── src/
│   ├── components/
│   ├── layouts/Layout.astro
│   ├── lib/            (plain TS utils + *.test.ts)
│   ├── pages/index.astro
│   └── styles/global.css
├── tsconfig.json
├── vitest.config.ts
└── PLAN.md
```

## 6. Verification (definition of done)

- [x] `node -v` → v22.23.4, `pnpm -v` → pinned version
- [x] `pnpm install` → no peer-dependency warnings
- [x] `pnpm dev` → page renders with a Tailwind class applied (checked in the browser)
- [x] `pnpm build` → `astro check` 0 errors, build OK
- [x] `pnpm lint` → 0 problems
- [x] `pnpm format:check` → clean
- [x] `pnpm test` → example unit tests pass
- [x] `pnpm test:e2e` → smoke test passes
- [x] No nested `FloraRun/FloraRun` folder

## 7. Decisions (answered 2026-12-18)

- pnpm **12.29.0**, pinned via `packageManager` + corepack.
- TypeScript **6.0.3** (TS 7 not supported yet by typescript-eslint / @astrojs/check).
- **Static site (SSG)**, no adapter.
- Extras: **`git init` + first commit**, **Husky + lint-staged** (pre-commit: ESLint `--fix` +
  Prettier `--write` on staged files). No CI and no coverage for now.

## 8. Defaults accepted (2026-12-18)

- Playwright: **Chromium only**.
- Unit tests: logic + Astro Container API (no happy-dom).
- Prettier: semicolons, double quotes, print width 100.
- Chrome DevTools: use the existing skill, no `.mcp.json`.
- Project: **FloraRun Cieza 2027** race website, UI in **Spanish (`lang="es"`)**. Event info in
  [`docs/event.md`](docs/event.md), poster in `docs/florarun-2027-poster.png`, palette in
  [`docs/brand-colors.md`](docs/brand-colors.md).
- A `CLAUDE.md` with project conventions is created at the end of the init.
