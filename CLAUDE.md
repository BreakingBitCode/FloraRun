# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## How to Use This Guide

- Start here for cross-project norms.
- Each component/folder can have a `CLAUDE.md` file with specific guidelines.
- Component/folder docs override this file when guidance conflicts.

## Repository Layout (relevant for tooling)

- `.agents/` — source-of-truth for skills and project subagents. Skills are `skills/<name>/SKILL.md`, subagents `agents/<name>.md`.
- `.<claude|gemini|cursor>/` — read by specific agent. For example, if you use Claude Code: `.claude/skills` and `.claude/agents` are **symlinks** to `.agents/`, created by running `/sync-ai` (they are missing until then). Editing a file under either path edits the same inode; git tracks only `.agents/`.

## Project

Static (SSG) Astro site, hosted on Cloudflare Workers, for **FloraRun Cieza 2027**, a 5K/10K trail race + 5K interpretive hike on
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
- Contact form: `src/components/ContactForm.astro` posts to `/api/contact`, handled by the Cloudflare
  Worker in `src/worker/index.ts` (config in `wrangler.jsonc`). It verifies Turnstile and sends the
  email; `src/lib/contact.ts` holds the validation shared by both sides.
- `pnpm dev` and `pnpm preview` do **not** serve `/api/contact`: use `pnpm dev:worker` (port 8787,
  simulated email). E2E tests mock both the API and Turnstile.
- The repo is public: `TURNSTILE_SECRET_KEY` and `CONTACT_TO` (the destination address) are Worker
  secrets. Never write them in a committed file. `pnpm run deploy` goes to production: ask first.
  When the repository variable `AUTO_DEPLOY` is `true`, merging into `main` deploys too: ask before
  merging.
- Pre-commit hook (Husky + lint-staged) runs ESLint --fix + Prettier on staged files.

## Before finishing a task

Run `pnpm validate` (lint, format:check, astro check, unit, e2e).

## External Dependencies

Tools an agent (or a developer pairing with one) needs on the machine to use the workflows below. Verify with the listed check; install only what's missing.

### Runtime baseline

| Tool                | Why                                                 | Check / install                         |
| ------------------- | --------------------------------------------------- | --------------------------------------- |
| Node.js 22.23.4     | Runtime for Astro and all CLIs (Astro 7.5 minimum)  | `node -v` · `nvm use` (reads `.nvmrc`)  |
| pnpm 12.29.0        | Package manager. Never use `npm`                    | `pnpm -v` · `corepack enable`           |
| Git                 | Version control; Husky installs the pre-commit hook | `git --version`                         |
| Playwright Chromium | E2E tests (`pnpm test:e2e`)                         | `pnpm exec playwright install chromium` |

Run `pnpm install` first: ESLint, Prettier, Vitest, Playwright, TypeScript, `ctx7` and `playwright-cli` all come from the dev dependencies.

### AI documentation & automation CLIs

| Tool             | Why / used by                                                                                | Check / install                                                                         |
| ---------------- | -------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| `ctx7`           | Up-to-date library docs ([`context7-cli`](.claude/skills/context7-cli/SKILL.md))             | `pnpm exec ctx7 --version` · dev dependency; `pnpm exec ctx7 login` once per machine    |
| `playwright-cli` | Agent-driven browser automation ([`playwright-cli`](.claude/skills/playwright-cli/SKILL.md)) | `pnpm exec playwright-cli --version` · dev dependency; uses the installed Google Chrome |
| `gh`             | All GitHub operations ([`gh`](.claude/skills/gh/SKILL.md))                                   | `gh --version` · `brew install gh`, then `gh auth login`                                |

### Hook & MCP dependencies

There are no agent hooks (`.agents/hooks/` does not exist). The only hook is the Git pre-commit one.

| Tool                | Why / used by                                                           | Check / install                |
| ------------------- | ----------------------------------------------------------------------- | ------------------------------ |
| Husky + lint-staged | `.husky/pre-commit` runs ESLint `--fix` + Prettier on staged files      | Installed by `pnpm install`    |
| `pnpm dlx`          | Runs the `chrome-devtools` MCP server on demand                         | Ships with pnpm                |
| Google Chrome       | Browser driven by the `chrome-devtools` MCP server and `playwright-cli` | Install from google.com/chrome |
| Network access      | The `astro-docs` MCP server is a remote HTTP server                     | No install needed              |

## AI Assistant Guidelines

**Context7 CLI (`ctx7`)**: Always use the `ctx7` CLI (via Bash) to fetch up-to-date library / framework / SDK documentation when working with:

- Code generation against external APIs (Astro, Tailwind CSS, Vitest, Playwright, ESLint, …)
- Setup or configuration steps for a library
- Migration questions between library versions
- Any "how does X work in library Y" question

Two-step pattern:

1. **Resolve the library ID**: `pnpm exec ctx7 library <name> "<question>"` returns the canonical `/org/project` ID plus snippet counts and source reputation.
2. **Fetch focused docs**: `pnpm exec ctx7 docs /org/project "<specific question>"` returns the most relevant snippets. Use `--json` for structured output.

```bash
pnpm exec ctx7 library "Astro" "How to define content collections"
pnpm exec ctx7 docs /withastro/docs "How to define content collections with a schema"
```

`ctx7` is a project dev dependency, so always prefix it with `pnpm exec` (the skill's bare `ctx7` / `zsh -l -c` examples assume a global install). Log in once per machine with `pnpm exec ctx7 login`, or set `CONTEXT7_API_KEY`.

**Fallback**: if the CLI is unavailable, fetch the library's official documentation directly (WebFetch), pinned to the version this project uses.

**Best practices**:

- Phrase queries as full sentences rather than keywords; retrieval is much better.
- Library IDs are stable: once resolved, reuse them.
- Never put secrets or personal data in a query.

**GitHub CLI (`gh`)**: Always use the `gh` CLI (via Bash) for any GitHub remote operation:

- Pull requests (`gh pr create`, `gh pr view`, `gh pr checks`, …)
- Issues (`gh issue create`, `gh issue list`, …)
- Repository information, labels, releases, search (`gh repo view`, `gh release`, `gh search`, …)

The repository is [BreakingBitCode/FloraRun](https://github.com/BreakingBitCode/FloraRun). Use local `git` for local operations: commits, status, diffs, branches, stashing, rebasing.

**Fallback**: if `gh` is not installed, push with `git push -u origin <branch>` and ask the user to manage the PR or issue in the GitHub web UI.

Git conventions are defined in the [`git-workflow`](.claude/skills/git-workflow/SKILL.md) skill (see [Skill overrides](#skill-overrides)).

**Playwright CLI (`playwright-cli`)**: Use `pnpm exec playwright-cli` for agent-driven browser automation, following the [`playwright-cli` skill](.claude/skills/playwright-cli/SKILL.md): manual UI flows, screenshots, accessibility snapshots, form interaction, console and network checks.

```bash
pnpm dev                                        # http://localhost:4321
pnpm exec playwright-cli open http://localhost:4321
pnpm exec playwright-cli snapshot
pnpm exec playwright-cli screenshot
pnpm exec playwright-cli close
```

It writes snapshots to `.playwright-cli/` in the current directory; don't commit that folder. It is not a test runner: tests are Vitest (`pnpm test`) and Playwright Test (`pnpm test:e2e`).

## Project Subagents

Project-level subagents live under `.claude/agents/`. Use them when their domain matches the request.

| Subagent                      | Use for                                                                                                                                               |
| ----------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `architecture-reviewer`       | Reviewing the architecture against an installed architecture skill. None is installed yet, so it will only advise how to create one.                  |
| `mr-pr-reviewer`              | Senior-level review of a GitHub PR (security, correctness, performance). **It posts comments on the PR**, so run it only when the user asks for that. |
| `principal-software-engineer` | Principal-level guidance on design trade-offs, technical direction and pragmatic implementation.                                                      |

Invoke via the `Agent` tool with `subagent_type: <name>` (Claude Code needs the `.claude/agents` symlinks first).

## Available Skills

Use these skills for detailed patterns on-demand. This is a single static site (not a monorepo), so skills are split into generic and site skills.

### Generic Skills (Any Project)

| Skill                       | Description                                                 | URL                                                           |
| --------------------------- | ----------------------------------------------------------- | ------------------------------------------------------------- |
| `git-workflow`              | Branch naming, commit format, PR conventions                | [SKILL.md](.claude/skills/git-workflow/SKILL.md)              |
| `create-mr-pr`              | Open a PR with a generated description and review checklist | [SKILL.md](.claude/skills/create-mr-pr/SKILL.md)              |
| `gh`                        | GitHub CLI usage                                            | [SKILL.md](.claude/skills/gh/SKILL.md)                        |
| `context7-cli`              | Current library documentation through `ctx7`                | [SKILL.md](.claude/skills/context7-cli/SKILL.md)              |
| `playwright-cli`            | Browser automation from the command line                    | [SKILL.md](.claude/skills/playwright-cli/SKILL.md)            |
| `chrome-devtools`           | Debugging and performance analysis through the DevTools MCP | [SKILL.md](.claude/skills/chrome-devtools/SKILL.md)           |
| `typescript`                | Strict TypeScript patterns                                  | [SKILL.md](.claude/skills/typescript/SKILL.md)                |
| `typescript-advanced-types` | Generics, conditional, mapped and template literal types    | [SKILL.md](.claude/skills/typescript-advanced-types/SKILL.md) |
| `security-review`           | Security audit of the codebase                              | [SKILL.md](.claude/skills/security-review/SKILL.md)           |
| `create-readme`             | Create or update the README                                 | [SKILL.md](.claude/skills/create-readme/SKILL.md)             |
| `sync-ai`                   | Symlink `.agents/` into a tool folder (run manually)        | [SKILL.md](.claude/skills/sync-ai/SKILL.md)                   |
| `sync-ai-doc`               | Mirror `AGENTS.md` into other tools' instruction files      | [SKILL.md](.claude/skills/sync-ai-doc/SKILL.md)               |

### Site-Specific Skills (Astro web)

| Skill           | Description                                             | URL                                               |
| --------------- | ------------------------------------------------------- | ------------------------------------------------- |
| `astro`         | Astro CLI, project structure, config and adapters       | [SKILL.md](.claude/skills/astro/SKILL.md)         |
| `new-component` | Scaffold an Astro component with a co-located test      | [SKILL.md](.claude/skills/new-component/SKILL.md) |
| `page`          | Scaffold an Astro page with layout and SEO meta         | [SKILL.md](.claude/skills/page/SKILL.md)          |
| `vitest`        | Vitest unit testing patterns                            | [SKILL.md](.claude/skills/vitest/SKILL.md)        |
| `astro-testing` | Astro Container API and Playwright testing              | [SKILL.md](.claude/skills/astro-testing/SKILL.md) |
| `e2e-testing`   | Playwright Test suite structure, page objects, fixtures | [SKILL.md](.claude/skills/e2e-testing/SKILL.md)   |

### Installed but not applicable yet

| Skill      | Why                                                                   | URL                                          |
| ---------- | --------------------------------------------------------------------- | -------------------------------------------- |
| `core`     | Documents a `src/core/` module (pricing, modals) that this site lacks | [SKILL.md](.claude/skills/core/SKILL.md)     |
| `i18n-add` | The site is Spanish only and has no `src/i18n/`                       | [SKILL.md](.claude/skills/i18n-add/SKILL.md) |

### Skill overrides

Several skills were written for other projects. Where a skill conflicts with this file, **this file wins**:

- Use `pnpm` / `pnpm exec`, never `npm`, `npx` or global installs.
- There is no `dev` branch: branch from `main` and target PRs at `main`.
- Pre-commit checks are `pnpm validate`; ignore the `poetry` / `athletics-tech-*` commands.
- Ignore references to Wesog, Jest, `/telephony/*`, `@core/*`, `ui-kit/`, `--fp-*` tokens and i18n helpers. Use the `flora-*` tokens from `src/styles/global.css`.
- Scripts are those in `package.json` (there is no `test:run` or `test:coverage`).

### Auto-invoke Skills

When performing these actions, ALWAYS invoke the corresponding skill FIRST:

| Action                                                      | Skill                          |
| ----------------------------------------------------------- | ------------------------------ |
| Creating a branch or a commit                               | `git-workflow`                 |
| Creating a pull request                                     | `create-mr-pr`, `git-workflow` |
| Working with GitHub PRs, issues, checks or releases         | `gh`                           |
| Looking up library or framework documentation               | `context7-cli`                 |
| Working on Astro config, routing or project structure       | `astro`                        |
| Creating a new component                                    | `new-component`                |
| Creating a new page                                         | `page`                         |
| Writing TypeScript types or interfaces                      | `typescript`                   |
| Building generic or reusable type utilities                 | `typescript-advanced-types`    |
| Writing or modifying unit tests                             | `vitest`, `astro-testing`      |
| Writing or modifying E2E tests                              | `e2e-testing`, `astro-testing` |
| Checking a UI flow or taking screenshots                    | `playwright-cli`               |
| Debugging console / network issues or profiling             | `chrome-devtools`              |
| Reviewing security                                          | `security-review`              |
| Creating or updating the README                             | `create-readme`                |
| Linking `.agents/` into a tool folder (user runs it)        | `sync-ai`                      |
| Editing `AGENTS.md`                                         | `sync-ai-doc`                  |
| Working with `src/core/` (only if it is ever added)         | `core`                         |
| Adding translations (only if the site becomes multilingual) | `i18n-add`                     |

`CLAUDE.md` is generated from `AGENTS.md` by `sync-ai-doc`: edit `AGENTS.md` and re-sync, never `CLAUDE.md` by hand.

## MCP Server Tools Summary

Servers are defined in [`.agents/mcp/mcp.json`](.agents/mcp/mcp.json) (source of truth). Claude Code reads them once `/sync-ai` has linked it to `.mcp.json` at the repo root. Neither server needs an API key.

### Chrome DevTools (Advanced Browser Debugging & Performance)

**Prefix**: `mcp__chrome-devtools__*`
**Server**: local stdio, `pnpm --silent dlx chrome-devtools-mcp@latest` (usage statistics and CrUX lookups disabled)

Use it over `playwright-cli` when you need DevTools-specific features:

- Performance traces and Core Web Vitals (`performance_start_trace`, `performance_analyze_insight`)
- Lighthouse audits (`lighthouse_audit`)
- Console errors and network timing (`list_console_messages`, `list_network_requests`)
- Network / CPU throttling and device emulation (`emulate`, `resize_page`)

Start the site first (`pnpm dev`, or `pnpm build && pnpm preview` for performance measurements) and navigate to `http://localhost:4321`.

### Astro Docs (Official Astro Documentation)

**Prefix**: `mcp__astro-docs__*`
**Server**: HTTP at `https://mcp.docs.astro.build/mcp`
**Primary tool**: `search_astro_docs`

Use it before writing Astro-specific code or configuration when unsure about APIs, directives, integrations or migration steps. For other libraries use `ctx7`.

## Enabled Plugins

This project does not require any agent plugin. Personal plugins (terminal integrations, output styles, …) belong in each developer's own settings, not here.

## Tool Selection Strategy

**Prefer specialized tools over generic commands**:

- ✓ `astro-docs` MCP for Astro questions; `pnpm exec ctx7` for every other library
- ✓ `gh` for PR and issue operations instead of raw API calls
- ✓ `pnpm exec playwright-cli` for manual browser checks
- ✓ Chrome DevTools MCP for performance, Lighthouse and deep debugging
- ✓ Vitest and Playwright Test for anything that should stay verified

**Use local git for**: commits, status, diffs, local branches, stashing, rebasing.

**Use `gh` for**: PRs, issues, code review, check status, releases.

**Use Grep/Glob for code search**: the codebase is small, so no semantic index is needed.

**Use Explore agents** only for broad searches, and only when the user asks for subagents or the tool allows it.

## Project Overview

For a complete main README with project overview, architecture, development instructions, and documentation links, see [README.md](./README.md).
