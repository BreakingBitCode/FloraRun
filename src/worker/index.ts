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

  // Turns a declared oversized body away before reading it; the header can be absent.
  if (Number(request.headers.get("Content-Length")) > MAX_BODY_LENGTH) {
    return fail(413, "too-large");
  }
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
    if (pathname === "/api/contact") return handleContact(request, env);
    // An unknown API path is not a page: don't answer it with the 404 HTML.
    if (pathname.startsWith("/api/")) return fail(404, "not-found");
    return env.ASSETS.fetch(request);
  },
};
