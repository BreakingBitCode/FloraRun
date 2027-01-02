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

| Comando           | Acción                                                            |
| ----------------- | ----------------------------------------------------------------- |
| `pnpm install`    | Instala dependencias (y los hooks de Husky)                       |
| `pnpm dev`        | Servidor de desarrollo en `http://localhost:4321`                 |
| `pnpm build`      | Type-check (`astro check`) + build estático en `dist/`            |
| `pnpm preview`    | Sirve el build localmente                                         |
| `pnpm dev:worker` | Build + Worker local con el formulario en `http://localhost:8787` |
| `pnpm run deploy` | Build + despliegue en Cloudflare (producción)                     |
| `pnpm lint`       | ESLint (`lint:fix` para corregir)                                 |
| `pnpm format`     | Prettier (`format:check` para solo comprobar)                     |
| `pnpm test`       | Tests unitarios con Vitest (`test:watch` en modo watch)           |
| `pnpm test:e2e`   | Tests E2E con Playwright (Chromium)                               |
| `pnpm validate`   | Todo lo anterior en cadena                                        |

Primera vez con Playwright: `pnpm exec playwright install chromium`.

## Formulario de contacto

El formulario envía los mensajes a un Worker de Cloudflare (`src/worker/index.ts`), que comprueba
Turnstile y manda el email. Para probarlo en local, con claves de prueba y sin enviar emails reales:

```bash
cp .env.example .env
cp .dev.vars.example .dev.vars
pnpm dev:worker
```

`pnpm dev` muestra el formulario, pero no puede enviarlo porque no ejecuta el Worker.

### Despliegue

1. En Cloudflare: dominio activo, widget de Turnstile, dominio de envío (Email Sending) y dirección
   de destino verificada.
2. Pon la clave pública de Turnstile en `.env` (`PUBLIC_TURNSTILE_SITE_KEY`).
3. Guarda los secretos. El repositorio es público: no los escribas en ningún archivo versionado.

   ```bash
   pnpm exec wrangler login
   pnpm exec wrangler secret put TURNSTILE_SECRET_KEY
   pnpm exec wrangler secret put CONTACT_TO
   ```

4. `pnpm run deploy`. Se detiene si el build todavía usa la clave de prueba.

Guía completa: [`contact-form-plan.md`](contact-form-plan.md).

## Redirecciones

El dominio canónico es `https://florarun.es`. Las redirecciones se configuran en el panel de
Cloudflare, no en este repositorio:

- **SSL/TLS → Edge Certificates:** «Always Use HTTPS» activado.
- **Rules → Redirect Rule** (301, conservando la query): `https://www.florarun.es/*` →
  `https://florarun.es/${1}`.

La ruta `www` debe seguir en `wrangler.jsonc` para que sus peticiones lleguen a Cloudflare.

## Integración continua

GitHub Actions ejecuta `pnpm validate` en cada pull request y en cada push a `main`
([`ci.yml`](.github/workflows/ci.yml)). Si fallan los tests e2e, el informe de Playwright queda como
artefacto de la ejecución durante 7 días; los fallos anteriores solo aparecen en el log.

## Despliegue automático

Con la variable de repositorio `AUTO_DEPLOY` en `true`, cada push a `main` que pase la CI se publica en
producción. Mientras no lo esté, el despliegue es manual con `pnpm run deploy`.

Para activarlo, en GitHub → **Settings**:

1. **Environments** → crea `production` y, en _Deployment branches_, permite solo `main`. Si quieres
   aprobar cada despliegue, añade _Required reviewers_.
2. En ese environment, añade los secretos `CLOUDFLARE_API_TOKEN` (plantilla _Edit Cloudflare
   Workers_ sin los permisos de KV ni de R2, que la web no usa, y limitado a su cuenta y su zona) y
   `CLOUDFLARE_ACCOUNT_ID`, y la variable `PUBLIC_TURNSTILE_SITE_KEY`.
3. **Secrets and variables → Actions → Variables** → crea la variable de repositorio `AUTO_DEPLOY`
   con el valor `true`.

`TURNSTILE_SECRET_KEY` y `CONTACT_TO` siguen siendo secretos del Worker: no van en GitHub. El
despliegue se detiene, con la CI en rojo, si falta la clave de Turnstile o algún dato legal en
`src/lib/legal.ts`.

### Volver atrás

1. Pon `AUTO_DEPLOY` en `false` y cancela las ejecuciones de CI de `main` en curso o en espera.
2. `pnpm exec wrangler deployments list` y localiza la última versión buena. Las publicadas por la CI
   llevan el commit como mensaje.
3. `pnpm exec wrangler rollback <version-id>`.
4. Revierte el cambio en `main` con una PR y vuelve a poner `AUTO_DEPLOY` en `true`. Reactivarlo no
   publica nada: hace falta otro push o `pnpm run deploy`.

## Stack

Astro 7 · Tailwind CSS 4 · Cloudflare Workers · TypeScript 6 · Vitest 5 · Playwright · ESLint 10 · Prettier 3 ·
Husky + lint-staged · EditorConfig
