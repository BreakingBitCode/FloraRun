# FloraRun: Contact Form Plan

> Status: **steps 1 to 8 done** (2026-12-19). Steps 9 and 10 (Cloudflare setup and deployment) pending.

## 1. Goal

Add a contact form at the end of the landing page, just before the footer. Visitors enter their
name, email and a description. Cloudflare **Turnstile** checks that they are not a robot, and the
message arrives by email. Everything must run on free plans.

The page has no footer today, only the line "Organiza Los Alamines · @floraruncieza" inside the pink
section. That line moves into a new, small footer below the form.

## 2. Decisions

| Topic         | Decision                                                                                    |
| ------------- | ------------------------------------------------------------------------------------------- |
| Robot check   | Cloudflare Turnstile                                                                        |
| Hosting       | Cloudflare Workers, free plan. The Astro site stays fully static, with no adapter           |
| Backend       | One small Worker that only handles `POST /api/contact`                                      |
| Email         | Cloudflare Email Service through the Worker's `send_email` binding. No email library        |
| Validation    | Plain TypeScript shared by the browser and the Worker. No validation library                |
| New packages  | `wrangler` 4.176.0 (dev dependency only)                                                    |
| Visible texts | Spanish                                                                                     |
| Domain        | `florarun.es`, to be moved to Cloudflare DNS (option B in section 3). No existing mailboxes |

### Why it needs a backend

Turnstile gives the browser a token, but anyone can send a made-up token. It only protects the form
once a server verifies it with Cloudflare using the **secret key**, which must never reach the
browser.

### Free plan limits

| Service       | Free allowance                                                    |
| ------------- | ----------------------------------------------------------------- |
| Static pages  | Unlimited requests                                                |
| Worker        | 100,000 requests per day (only form submissions and unknown URLs) |
| Email Service | Free, but only to addresses **verified in your account**          |
| Turnstile     | Free, up to 10 hostnames per widget                               |

The email restriction is not a problem, because the form only writes to the organisers. It does mean
we can't send the visitor an automatic confirmation email on the free plan.

## 3. The domain

**Chosen: option B**, with `florarun.es`.

| Situation                                   | What to do                                                                  |
| ------------------------------------------- | --------------------------------------------------------------------------- |
| A. Domain already in Cloudflare             | Follow this plan as written                                                 |
| B. Domain registered somewhere else         | Add it to Cloudflare (free) by changing its nameservers, then follow plan   |
| C. No domain, and you don't want to buy one | Use the free `*.workers.dev` address and replace the email part with Resend |

**Option C in detail.** Without your own domain, Resend can send from `onboarding@resend.dev`, but only
to the email address of your Resend account, and it describes that sender as being for testing. Only
`sendEmail()` in step 4 changes: it becomes a `fetch` to `https://api.resend.com/emails` with a
`RESEND_API_KEY` secret. The form, Turnstile and tests stay the same.

Steps 1 to 8 can be done before choosing, using Cloudflare's test keys.

## 4. How it works

```text
Browser                             Worker (/api/contact)          Cloudflare
   │ form comes near the viewport          │                           │
   ├── load the Turnstile widget ──────────┼──────────────────────────►│
   │◄─ token (one use, valid 5 minutes) ───┼───────────────────────────┤
   │ user presses "Enviar"                 │                           │
   │ validate the fields                   │                           │
   ├── POST JSON (fields + token) ────────►│ validate the fields again │
   │                                       ├── verify token + secret ─►│ Turnstile
   │                                       ├── send the email ────────►│ Email Service
   │◄─ 200 / 400 / 403 / 502 ──────────────┤                           │
   │ show the result, reset the widget     │                           │
```

### API contract

`POST /api/contact` with `Content-Type: application/json`:

```json
{ "name": "Ana", "email": "ana@example.com", "message": "¿Hay parking?", "token": "…" }
```

| Status | Body                                                | Meaning                          |
| ------ | --------------------------------------------------- | -------------------------------- |
| 200    | `{ "ok": true }`                                    | Email accepted for delivery      |
| 400    | `{ "ok": false, "error": "invalid", "fields": {} }` | Malformed body or invalid fields |
| 403    | `{ "ok": false, "error": "captcha" }`               | Turnstile rejected the token     |
| 405    | `{ "ok": false, "error": "method" }`                | Not a POST                       |
| 413    | `{ "ok": false, "error": "too-large" }`             | Body over 20,000 characters      |
| 502    | `{ "ok": false, "error": "send" }`                  | The email could not be sent      |

## 5. Files

| File                                  | Change | Purpose                                       |
| ------------------------------------- | ------ | --------------------------------------------- |
| `src/lib/contact.ts`                  | new    | Field rules, limits and Spanish errors        |
| `src/lib/contact.test.ts`             | new    | Validation tests                              |
| `src/worker/index.ts`                 | new    | `/api/contact` endpoint                       |
| `src/worker/index.test.ts`            | new    | Endpoint tests                                |
| `src/components/ContactForm.astro`    | new    | Form markup and browser script                |
| `src/components/ContactForm.test.ts`  | new    | Markup and accessibility tests                |
| `src/components/Footer.astro`         | new    | Organiser line, moved from `index.astro`      |
| `src/components/Footer.test.ts`       | new    | Footer test                                   |
| `src/pages/index.astro`               | edit   | Contact section and footer                    |
| `e2e/contact.spec.ts`                 | new    | Form flows with Turnstile and the API mocked  |
| `wrangler.jsonc`                      | new    | Worker, static files and email binding        |
| `.env.example`, `.dev.vars.example`   | new    | Template for local keys (test keys only)      |
| `package.json`, `pnpm-lock.yaml`      | edit   | `wrangler`, `dev:worker` and `deploy` scripts |
| `.gitignore`                          | edit   | `.dev.vars` and `.wrangler/`                  |
| `eslint.config.js`, `.prettierignore` | edit   | Ignore `.wrangler/`                           |
| `README.md`, `AGENTS.md`              | edit   | Setup and deployment notes                    |
| `CLAUDE.md`                           | sync   | Regenerated from `AGENTS.md`                  |

## 6. Implementation, step by step

### Step 1: Branch and tooling

1. Create the branch from an up-to-date `main`:

   ```bash
   git switch main && git pull && git switch -c feature/contact-form
   ```

2. Install Wrangler. If pnpm reports blocked build scripts, allow only the ones Wrangler needs:

   ```bash
   pnpm add -D --save-exact wrangler@4.176.0
   ```

3. Add these scripts to `package.json`:

   ```json
   "dev:worker": "pnpm build && wrangler dev",
   "deploy": "pnpm build && if grep -rq 1x00000000000000000000AA dist; then echo 'Deploy stopped: set PUBLIC_TURNSTILE_SITE_KEY in .env' >&2; exit 1; fi && wrangler deploy"
   ```

4. Add `.dev.vars` and `.wrangler/` to `.gitignore`. Add `.wrangler/` to the ESLint and Prettier
   ignores too.

**Done when:** `pnpm exec wrangler --version` works and `pnpm lint` still passes.

### Step 2: Configuration and keys

1. Create `wrangler.jsonc`:

   ```jsonc
   {
     "$schema": "node_modules/wrangler/config-schema.json",
     "name": "flora-run",
     "main": "src/worker/index.ts",
     "compatibility_date": "2026-12-16",
     "observability": { "enabled": true },
     "assets": {
       "directory": "./dist/",
       "binding": "ASSETS",
       "run_worker_first": ["/api/*"],
     },
     "send_email": [{ "name": "EMAIL" }],
     "vars": {
       "CONTACT_FROM": "web@florarun.es",
       "TURNSTILE_HOSTNAMES": "florarun.es,www.florarun.es",
     },
     "secrets": { "required": ["TURNSTILE_SECRET_KEY", "CONTACT_TO"] },
   }
   ```

2. Keep each value in the right place:

   | Value                       | Public? | Local file  | Production               |
   | --------------------------- | ------- | ----------- | ------------------------ |
   | `PUBLIC_TURNSTILE_SITE_KEY` | Yes     | `.env`      | Environment of the build |
   | `TURNSTILE_SECRET_KEY`      | **No**  | `.dev.vars` | `wrangler secret put`    |
   | `CONTACT_TO`                | **No**  | `.dev.vars` | `wrangler secret put`    |
   | `CONTACT_FROM`              | Yes     | —           | `wrangler.jsonc`         |
   | `TURNSTILE_HOSTNAMES`       | Yes     | `.dev.vars` | `wrangler.jsonc`         |

   The GitHub repository is public, so the destination address is treated as a secret to keep it away
   from spammers.

3. Create `.env.example` and `.dev.vars.example` with Cloudflare's official "always passes" keys, then
   copy them to `.env` and `.dev.vars`:

   ```bash
   # .env.example
   PUBLIC_TURNSTILE_SITE_KEY=1x00000000000000000000AA
   ```

   ```bash
   # .dev.vars.example
   TURNSTILE_SECRET_KEY=1x0000000000000000000000000000000AA
   CONTACT_TO=test@example.com
   TURNSTILE_HOSTNAMES=example.com
   ```

   Check which `hostname` the test keys return when running step 7, and adjust the local
   `TURNSTILE_HOSTNAMES` if it isn't `example.com`.

**Done when:** `git status` does not list `.env` or `.dev.vars`.

### Step 3: Shared validation

Create `src/lib/contact.ts`. The browser uses it for quick feedback, and the Worker uses it because
browser checks can be bypassed.

| Field     | Rules                               |
| --------- | ----------------------------------- |
| `name`    | Required, 2 to 80 characters        |
| `email`   | Required, valid format, 254 at most |
| `message` | Required, 10 to 2,000 characters    |

```ts
// src/lib/contact.ts
export const CONTACT_LIMITS = {
  name: { min: 2, max: 80 },
  email: { max: 254 },
  message: { min: 10, max: 2000 },
} as const;

export interface ContactData {
  name: string;
  email: string;
  message: string;
}

export type ContactErrors = Partial<Record<keyof ContactData, string>>;

export type ContactResult = { ok: true; data: ContactData } | { ok: false; errors: ContactErrors };

const EMAIL_PATTERN = /^[^\s@<>",;]+@[^\s@<>",;]+\.[^\s@<>",;]+$/;

function text(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

/** Trims and checks the form fields. Errors are in Spanish, ready to show. */
export function validateContact(input: Record<string, unknown>): ContactResult {
  const data: ContactData = {
    // The name goes in the email subject, so it must stay on a single line.
    name: text(input.name).replace(/\s+/g, " "),
    email: text(input.email),
    message: text(input.message),
  };
  const errors: ContactErrors = {};
  const { name, email, message } = CONTACT_LIMITS;

  if (data.name.length < name.min) errors.name = "Escribe tu nombre.";
  else if (data.name.length > name.max) errors.name = `Usa ${name.max} caracteres como máximo.`;

  if (data.email.length > email.max || !EMAIL_PATTERN.test(data.email)) {
    errors.email = "Escribe un email válido, por ejemplo ana@correo.es.";
  }

  if (data.message.length < message.min) {
    errors.message = `Cuéntanos un poco más (mínimo ${message.min} caracteres).`;
  } else if (data.message.length > message.max) {
    errors.message = `Usa ${message.max} caracteres como máximo.`;
  }

  return Object.keys(errors).length > 0 ? { ok: false, errors } : { ok: true, data };
}
```

**Tests** (`src/lib/contact.test.ts`): valid data, trimming, each limit at and just past its edge,
invalid emails, line breaks in the name, and values that are missing or not text.

### Step 4: The Worker

Create `src/worker/index.ts`. Points to respect:

- Check the fields **before** Turnstile, because each token can be verified only once.
- Treat a Turnstile error or timeout as a rejection. Never send the email unverified.
- Put the visitor in `replyTo`, never in `from`. Sending as them would fail spam checks.
- Send plain text only, so nothing the visitor writes is treated as HTML.
- Log the error, not the visitor's data.
- Pass every other path to the static files, so unknown URLs return a normal 404.

The types are written by hand instead of using `wrangler types`, because those global types can clash
with the browser types used by the rest of the project.

```ts
// src/worker/index.ts
import { validateContact, type ContactData } from "../lib/contact";

const SITEVERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";
const MAX_BODY_LENGTH = 20_000;
const MAX_TOKEN_LENGTH = 2048;

export interface Env {
  ASSETS: { fetch(request: Request): Promise<Response> };
  EMAIL: {
    send(message: {
      from: string;
      to: string;
      replyTo: string;
      subject: string;
      text: string;
    }): Promise<unknown>;
  };
  TURNSTILE_SECRET_KEY: string;
  /** Comma-separated hostnames allowed to use the widget. */
  TURNSTILE_HOSTNAMES: string;
  CONTACT_FROM: string;
  CONTACT_TO: string;
}

interface SiteverifyResult {
  success?: boolean;
  hostname?: string;
  "error-codes"?: string[];
}

function fail(status: number, error: string, extra: object = {}): Response {
  return Response.json({ ok: false, error, ...extra }, { status });
}

function parseObject(raw: string): Record<string, unknown> | null {
  try {
    const value: unknown = JSON.parse(raw);
    return typeof value === "object" && value !== null ? (value as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

async function isHuman(token: unknown, ip: string | null, env: Env): Promise<boolean> {
  if (typeof token !== "string" || !token || token.length > MAX_TOKEN_LENGTH) return false;

  const body = new URLSearchParams({ secret: env.TURNSTILE_SECRET_KEY, response: token });
  if (ip) body.set("remoteip", ip);

  try {
    const response = await fetch(SITEVERIFY_URL, {
      method: "POST",
      body,
      signal: AbortSignal.timeout(10_000),
    });
    const result = (await response.json()) as SiteverifyResult;
    const allowed = env.TURNSTILE_HOSTNAMES.split(",").map((host) => host.trim());
    if (result.success === true && allowed.includes(result.hostname ?? "")) return true;

    // Tells a wrong secret or hostname from a real bot. Never log the token or the visitor's data.
    console.warn("Turnstile rejected", {
      errorCodes: result["error-codes"],
      hostname: result.hostname,
    });
    return false;
  } catch (error) {
    console.error("Turnstile verification failed", error);
    return false;
  }
}

async function sendEmail({ name, email, message }: ContactData, env: Env): Promise<void> {
  await env.EMAIL.send({
    from: env.CONTACT_FROM,
    to: env.CONTACT_TO,
    replyTo: email,
    subject: `[FloraRun] Mensaje de ${name}`,
    text: `Nombre: ${name}\nEmail: ${email}\n\n${message}\n`,
  });
}

async function handleContact(request: Request, env: Env): Promise<Response> {
  if (request.method !== "POST") return fail(405, "method");

  const raw = await request.text();
  if (raw.length > MAX_BODY_LENGTH) return fail(413, "too-large");

  const input = parseObject(raw);
  if (!input) return fail(400, "invalid", { fields: {} });

  const result = validateContact(input);
  if (!result.ok) return fail(400, "invalid", { fields: result.errors });

  const ip = request.headers.get("CF-Connecting-IP");
  if (!(await isHuman(input.token, ip, env))) return fail(403, "captcha");

  try {
    await sendEmail(result.data, env);
  } catch (error) {
    console.error("Contact email failed", error);
    return fail(502, "send");
  }
  return Response.json({ ok: true });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const { pathname } = new URL(request.url);
    return pathname === "/api/contact" ? handleContact(request, env) : env.ASSETS.fetch(request);
  },
};
```

**Tests** (`src/worker/index.test.ts`), with `fetch` and `env` mocked:

- Success sends one email with the right `from`, `to`, `replyTo`, subject and text.
- Another method returns 405, a huge body 413, and broken JSON or invalid fields 400. None of them
  calls Turnstile.
- A missing token, rejected token, wrong hostname or Turnstile timeout returns 403 and sends nothing.
- A failed send returns 502.
- Other paths go to the static files.

### Step 5: The form component

Create `src/components/ContactForm.astro`, with a `siteKey` prop.

**Design**

- A white race bib with `flora-ink` text and four pin holes, matching `Modalities.astro`. The holes use
  the section's background colour, `flora-ink`, so they look cut out.
- Uppercase, semibold labels above square inputs with a 2px `flora-ink` border.
- The same button style as "Inscríbete": `flora-magenta-dark`, large uppercase display font.
- Name and email side by side from the `sm` breakpoint up, stacked on mobile.
- Errors in `flora-magenta-dark`, which has about 4.9:1 contrast on white.

**Texts**

| Element         | Text                                                                                 |
| --------------- | ------------------------------------------------------------------------------------ |
| Labels          | Nombre · Email · Descripción                                                         |
| Button          | Enviar → / Enviando…                                                                 |
| Success         | ¡Mensaje enviado! Te responderemos por email.                                        |
| Send failure    | No hemos podido enviar tu mensaje. Inténtalo de nuevo o escríbenos a @floraruncieza. |
| Robot check     | No hemos podido comprobar que no eres un robot. Inténtalo de nuevo.                  |
| Check not ready | Completa la comprobación de seguridad y pulsa «Enviar» de nuevo.                     |
| Check finished  | Comprobación completada. Ya puedes pulsar «Enviar».                                  |
| No JavaScript   | Activa JavaScript para usar el formulario o escríbenos a @floraruncieza.             |
| Privacy (draft) | Usaremos tus datos solo para responder a tu consulta.                                |

**Accessibility**

- Each input has a real `<label>`, `required` and the right `autocomplete` (`name`, `email`).
- Each error is linked with `aria-describedby`, and an invalid input gets `aria-invalid="true"`.
- After a failed check, focus moves to the first invalid field.
- The result message uses `role="status"`, so screen readers announce it.
- Keyboard focus is clearly visible on inputs and the button.

**Browser script**

1. Load `https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit` only when an
   `IntersectionObserver` sees the form coming near, or when the form receives focus. The initial page
   load then makes no external requests.
2. Render the widget with `turnstile.render()`, `language: "es"` and `theme: "light"`. Save the token
   in its callback and clear it when it expires or fails.
3. On submit, set `novalidate` behaviour from the script and run `validateContact()`. Show the errors
   and stop if there are any.
4. Without a token, show "Completa la comprobación de seguridad y pulsa «Enviar» de nuevo", and say when it is done.
5. Disable the button, show "Enviando…" and send the JSON with `fetch`.
6. On success, clear the form. On failure, **keep what the visitor typed** and show the right message.
7. Always call `turnstile.reset()` afterwards, because the token has been used.

If the Turnstile script can't load, for example because of an ad blocker, show the robot check message
instead of waiting forever.

**Tests** (`src/components/ContactForm.test.ts`): the three labelled fields, `required`, length limits,
links between inputs and errors, the site key, and the status region.

### Step 6: Footer and landing page

1. Create `src/components/Footer.astro` with the organiser line as a `<footer>`, and remove that line
   from the pink section.
2. Add the section to `src/pages/index.astro` after "Elige tu dorsal". The footer goes after `</main>`:

   ```astro
   <section id="contacto" class="mx-auto max-w-6xl px-5 py-14">
     <h2 class="font-display text-5xl font-black uppercase">¿Tienes dudas?</h2>
     <p class="text-flora-petal mt-2">Escríbenos y te respondemos por email.</p>
     <div class="mt-8">
       <ContactForm siteKey={siteKey} social={EVENT.social} />
     </div>
   </section>
   ```

3. Read the key in the page's frontmatter. The test key is the fallback, so the project also builds
   without any setup:

   ```ts
   const siteKey = import.meta.env.PUBLIC_TURNSTILE_SITE_KEY || "1x00000000000000000000AA";
   ```

Existing E2E tests limit the new markup: don't add any `<h3>`, a second "Inscríbete" link, or the race
date in the footer.

### Step 7: E2E tests and manual check

`pnpm test:e2e` uses `astro preview`, which has no Worker. `e2e/contact.spec.ts` therefore uses
`page.route()` to replace the Turnstile script with a small fake and to mock `/api/contact`. No test
depends on Cloudflare or sends real email.

Cases:

1. A valid form sends the expected JSON, shows the success message and clears the fields.
2. An empty form shows three errors, focuses the name and sends nothing.
3. A 502 shows the failure message and keeps the text.
4. A 403 shows the robot check message and resets the widget.
5. A blocked Turnstile script shows a message.
6. The existing "loads everything from our own domain" test still passes **unchanged**.

Then check the real Worker locally with `pnpm dev:worker`. Wrangler simulates the email, so nothing is
sent:

- Submit the form with the "always passes" keys.
- Change the secret to the "always fails" key, `2x0000000000000000000000000000000AA`, and confirm
  that the form is rejected.
- Look at the section on mobile (375px) and desktop (1280px), and use it with only the keyboard.

### Step 8: Documentation and validation

1. `README.md` (Spanish): new scripts, local keys and how to deploy.
2. `AGENTS.md`: the Worker, its configuration, and that `pnpm dev` does not serve `/api/contact`. Then
   regenerate `CLAUDE.md` with the `sync-ai-doc` skill.
3. Run `pnpm validate`. Everything must pass.
4. Commit in small steps, following Conventional Commits:
   - `feat(contact): add shared form validation`
   - `feat(contact): add worker endpoint with Turnstile and email`
   - `feat(contact): add contact form and footer`
   - `test(e2e): cover the contact form`
   - `docs: document the contact form setup`
5. Open a pull request to `main`, once you approve it.

### Step 9: Cloudflare setup (you, in the dashboard)

1. **Domain:** add `florarun.es` to Cloudflare (Free plan), check that its DNS records were copied, turn
   off DNSSEC at the registrar if it is on, and change the nameservers there. Wait until it is Active.
2. **Turnstile:** create a widget in "Managed" mode and add the site's hostnames. Copy the **site key**
   and **secret key**. Never paste the secret key in a commit, issue or chat.
3. **Sending domain:** go to Compute > Email Service > Email Sending > Onboard Domain.

   > **Careful if the domain already sends email.** If it has no DMARC record, Cloudflare adds one with
   > `p=reject`, which can make other servers reject your existing mail if it isn't authenticated. In
   > that case, onboard a subdomain such as `mail.example.com` and use it in `CONTACT_FROM`.

4. **Destination address:** go to Compute > Email Service > Email Routing > Destination Addresses, add
   the address that should receive the messages, and click the link in the email you get.

### Step 10: Deployment (only with your confirmation)

1. `CONTACT_FROM` and `TURNSTILE_HOSTNAMES` already use `florarun.es` in `wrangler.jsonc`.
2. Log in and save the secrets. Wrangler asks for each value, so it doesn't end up in the shell
   history. It may offer to create the Worker, which is expected:

   ```bash
   pnpm exec wrangler login
   pnpm exec wrangler secret put TURNSTILE_SECRET_KEY
   pnpm exec wrangler secret put CONTACT_TO
   ```

3. Set the real `PUBLIC_TURNSTILE_SITE_KEY` in `.env`, then deploy:

   ```bash
   pnpm run deploy
   ```

4. The deploy stops if the build still has the test key. To check by hand, this should print nothing:

   ```bash
   grep -rl "1x00000000000000000000AA" dist
   ```

5. The deploy connects `florarun.es` and `www.florarun.es` to the Worker (`routes` in `wrangler.jsonc`).
   It fails if the zone already has DNS records for those names: delete them first.
6. Test on the live site:
   - Send a message and check that it arrives, including in the spam folder.
   - Press Reply and check that it goes to the visitor's address.
   - Call the API without a token. It must return 403:

     ```bash
     curl -i https://florarun.es/api/contact -H "Content-Type: application/json" \
       -d '{"name":"Prueba","email":"prueba@example.com","message":"Mensaje de prueba"}'
     ```

**If something goes wrong:** `pnpm exec wrangler rollback` returns to the previous version, and
`pnpm exec wrangler tail` shows live errors.

## 7. Risks

| Risk                                    | How the plan handles it                                          |
| --------------------------------------- | ---------------------------------------------------------------- |
| Bots call the API directly              | The Worker verifies every token with Cloudflare                  |
| The secret key leaks                    | Only in `.dev.vars` (ignored by Git) and Cloudflare secrets      |
| Turnstile is blocked or down            | Clear message with the social account as an alternative          |
| Email Service fails or hits its limit   | Error message, and the visitor's text is kept                    |
| The form collects personal data (GDPR)  | Nothing is stored by our code. You confirm the privacy text      |
| People repeatedly send messages by hand | Not limited at first. Add Cloudflare rate limiting if it happens |

## 8. Out of scope

- Confirmation emails to visitors, which need the paid Workers plan.
- Saving messages in a database, and attachments.
- Automatic deployment from GitHub.
- A full privacy policy page. Check whether the organisers need one before launch.

## 9. Definition of done

- [ ] The form appears after "Elige tu dorsal" and before the footer, in the site's style
- [ ] Name, email and description are validated in the browser and in the Worker
- [ ] Turnstile is verified on the server, and a missing or false token gets a 403
- [ ] The initial page load still makes no external requests
- [ ] The form works with only a keyboard, and messages are announced to screen readers
- [ ] No secret or destination address is in the repository
- [ ] `pnpm validate` passes
- [ ] A real message arrives from the live site, and Reply goes to the visitor

## 10. Needed from you

1. **Domain:** move `florarun.es` to Cloudflare (step 9).
2. **Destination:** confirm you have an address to receive the messages. You enter it yourself in
   steps 9 and 10.
3. **Texts:** approve or change the Spanish texts in step 5, especially the privacy note.
4. **Go-ahead** for the pull request and the deployment.

## 11. References

- [Turnstile server-side validation](https://developers.cloudflare.com/turnstile/get-started/server-side-validation/)
- [Turnstile test keys](https://developers.cloudflare.com/turnstile/troubleshooting/testing/)
- [Workers static assets](https://developers.cloudflare.com/workers/static-assets/)
- [Email Service pricing](https://developers.cloudflare.com/email-service/platform/pricing/)
- [Email Service Workers API](https://developers.cloudflare.com/email-service/api/send-emails/workers-api/)
- [Resend: `resend.dev` restrictions](https://resend.com/docs/knowledge-base/403-error-resend-dev-domain)
