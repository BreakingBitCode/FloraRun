# 🌸 FloraRun Cieza 2027

Web oficial de **FloraRun Cieza 2027** — I Carrera/Ruta de la Floración Cieza.
_Corre donde todo florece._

- 📅 Domingo, 21 de febrero de 2027
- 📍 Paraje El Horno, Cieza
- 🏃 Carreras 5K y 10K · 🚶 Senderismo interpretativo 5K

Más información del evento en [`docs/event.md`](docs/event.md) y paleta de marca en
[`docs/brand-colors.md`](docs/brand-colors.md).

Repositorio: https://github.com/BreakingBitCode/FloraRun

## Requisitos

- Node **22.23.4** (`nvm use`)
- pnpm **12.29.0** (vía `corepack enable`)

## Comandos

| Comando         | Acción                                                  |
| --------------- | ------------------------------------------------------- |
| `pnpm install`  | Instala dependencias (y los hooks de Husky)             |
| `pnpm dev`      | Servidor de desarrollo en `http://localhost:4321`       |
| `pnpm build`    | Type-check (`astro check`) + build estático en `dist/`  |
| `pnpm preview`  | Sirve el build localmente                               |
| `pnpm lint`     | ESLint (`lint:fix` para corregir)                       |
| `pnpm format`   | Prettier (`format:check` para solo comprobar)           |
| `pnpm test`     | Tests unitarios con Vitest (`test:watch` en modo watch) |
| `pnpm test:e2e` | Tests E2E con Playwright (Chromium)                     |
| `pnpm validate` | Todo lo anterior en cadena                              |

Primera vez con Playwright: `pnpm exec playwright install chromium`.

## Stack

Astro 7 · Tailwind CSS 4 · TypeScript 6 · Vitest 5 · Playwright · ESLint 10 · Prettier 3 ·
Husky + lint-staged · EditorConfig
