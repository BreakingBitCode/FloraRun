import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import worker, { type Env } from "./index";

const valid = {
  name: "Ana",
  email: "ana@example.com",
  message: "¿Hay parking cerca?",
  token: "token",
};

const send = vi.fn<Env["EMAIL"]["send"]>();
const siteverify = vi.fn<typeof fetch>();

const env: Env = {
  ASSETS: { fetch: async () => new Response("static file") },
  EMAIL: { send },
  TURNSTILE_SECRET_KEY: "secret",
  TURNSTILE_HOSTNAMES: "florarun.es, www.florarun.es",
  CONTACT_FROM: "web@florarun.es",
  CONTACT_TO: "organizer@example.com",
};

function post(body: unknown, headers: HeadersInit = {}): Promise<Response> {
  return worker.fetch(
    new Request("https://florarun.es/api/contact", {
      method: "POST",
      headers,
      body: typeof body === "string" ? body : JSON.stringify(body),
    }),
    env,
  );
}

describe("contact worker", () => {
  beforeEach(() => {
    send.mockReset().mockResolvedValue({});
    siteverify
      .mockReset()
      .mockImplementation(async () => Response.json({ success: true, hostname: "florarun.es" }));
    vi.stubGlobal("fetch", siteverify);
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.spyOn(console, "warn").mockImplementation(() => {});
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("emails a verified message so that Reply goes to the visitor", async () => {
    const response = await post(valid, { "CF-Connecting-IP": "203.0.113.7" });

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true });
    expect(send).toHaveBeenCalledExactlyOnceWith({
      from: "web@florarun.es",
      to: "organizer@example.com",
      replyTo: "ana@example.com",
      subject: "[FloraRun] Mensaje de Ana",
      text: "Nombre: Ana\nEmail: ana@example.com\n\n¿Hay parking cerca?\n",
    });
    const body = siteverify.mock.calls[0]![1]!.body as URLSearchParams;
    expect(Object.fromEntries(body)).toEqual({
      secret: "secret",
      response: "token",
      remoteip: "203.0.113.7",
    });
  });

  it.each([
    ["broken JSON", "{", 400, "invalid"],
    ["a body that is not an object", "null", 400, "invalid"],
    ["invalid fields", { ...valid, email: "ana" }, 400, "invalid"],
    ["a huge body", "x".repeat(20_001), 413, "too-large"],
  ])("rejects %s without using up the token", async (_case, body, status, error) => {
    const response = await post(body);

    expect(response.status).toBe(status);
    expect(await response.json()).toMatchObject({ ok: false, error });
    expect(siteverify).not.toHaveBeenCalled();
    expect(send).not.toHaveBeenCalled();
  });

  it("rejects a declared huge body before reading it", async () => {
    const response = await post(valid, { "Content-Length": "20001" });

    expect(response.status).toBe(413);
    expect(siteverify).not.toHaveBeenCalled();
  });

  it("only accepts POST", async () => {
    const response = await worker.fetch(new Request("https://florarun.es/api/contact"), env);

    expect(response.status).toBe(405);
  });

  it.each([
    ["missing", undefined],
    ["empty", ""],
    ["too long", "x".repeat(2049)],
  ])("rejects a %s token without asking Cloudflare", async (_case, token) => {
    const response = await post({ ...valid, token });

    expect(response.status).toBe(403);
    expect(siteverify).not.toHaveBeenCalled();
    expect(send).not.toHaveBeenCalled();
  });

  it.each<[string, () => Promise<Response>]>([
    ["is rejected", async () => Response.json({ success: false })],
    ["comes from another site", async () => Response.json({ success: true, hostname: "x.test" })],
    ["has no hostname", async () => Response.json({ success: true })],
    ["can't be checked", async () => Promise.reject(new Error("timeout"))],
    ["gets an unreadable answer", async () => new Response("<html>")],
  ])("sends nothing when the token %s", async (_case, answer) => {
    siteverify.mockImplementation(answer);

    const response = await post(valid);

    expect(response.status).toBe(403);
    expect(await response.json()).toEqual({ ok: false, error: "captcha" });
    expect(send).not.toHaveBeenCalled();
  });

  it("logs why a token was rejected, without the token or the visitor's data", async () => {
    siteverify.mockImplementation(async () =>
      Response.json({ success: false, "error-codes": ["invalid-input-secret"] }),
    );

    await post({ ...valid, token: "private-token" });

    const logged = JSON.stringify(vi.mocked(console.warn).mock.calls);
    expect(logged).toContain("invalid-input-secret");
    expect(logged).not.toMatch(/private-token|Ana|example\.com|parking/);
  });

  it("reports a failed email", async () => {
    send.mockRejectedValue(new Error("E_DAILY_LIMIT_EXCEEDED"));

    const response = await post(valid);

    expect(response.status).toBe(502);
    expect(await response.json()).toEqual({ ok: false, error: "send" });
  });

  it.each(["GET", "POST"])("answers %s to an unknown API path with a JSON 404", async (method) => {
    const response = await worker.fetch(
      new Request("https://florarun.es/api/nope", { method }),
      env,
    );

    expect(response.status).toBe(404);
    expect(await response.json()).toEqual({ ok: false, error: "not-found" });
  });

  it("serves every other path from the static files", async () => {
    const response = await worker.fetch(new Request("https://florarun.es/other"), env);

    expect(await response.text()).toBe("static file");
  });
});
