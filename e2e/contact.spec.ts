import { expect, test, type Page } from "@playwright/test";

const TURNSTILE = "https://challenges.cloudflare.com/**";

/** Stands in for Cloudflare's script: every check passes at once with a new token. */
const FAKE_TURNSTILE = `
  let options;
  let checks = 0;
  const pass = () => setTimeout(() => options.callback("token-" + ++checks));
  window.turnstile = {
    render(_element, value) { options = value; pass(); return "widget"; },
    reset() { pass(); },
  };
`;

/** Answers /api/contact and returns the bodies it receives. */
async function mockApi(page: Page, status: number, answer: object) {
  const requests: unknown[] = [];
  await page.route("**/api/contact", async (route) => {
    requests.push(route.request().postDataJSON());
    await route.fulfill({ status, json: answer });
  });
  return requests;
}

async function fillForm(page: Page) {
  await page.getByLabel("Nombre").fill("Ana");
  await page.getByLabel("Email").fill("ana@example.com");
  await page.getByLabel("Descripción").fill("¿Hay parking cerca?");
}

const submit = (page: Page) => page.getByRole("button", { name: "Enviar" }).click();
const status = (page: Page) => page.getByRole("status");

test.describe("Contact form", () => {
  test.beforeEach(async ({ page }) => {
    await page.route(TURNSTILE, (route) =>
      route.fulfill({ contentType: "text/javascript", body: FAKE_TURNSTILE }),
    );
  });

  test("sits between the modalities and the footer", async ({ page }) => {
    await page.goto("/");

    const tops = await Promise.all(
      [
        page.getByRole("heading", { name: "Elige tu dorsal" }),
        page.getByRole("heading", { name: "¿Tienes dudas?" }),
        page.getByRole("contentinfo"),
      ].map(async (locator) => (await locator.boundingBox())!.y),
    );
    expect(tops).toEqual([...tops].sort((a, b) => a - b));
  });

  test("sends the message and clears the form", async ({ page }) => {
    const requests = await mockApi(page, 200, { ok: true });
    await page.goto("/");
    await fillForm(page);
    await submit(page);

    await expect(status(page)).toHaveText("¡Mensaje enviado! Te responderemos por email.");
    await expect(page.getByLabel("Nombre")).toHaveValue("");
    await expect(page.getByLabel("Descripción")).toHaveValue("");
    expect(requests).toEqual([
      {
        name: "Ana",
        email: "ana@example.com",
        message: "¿Hay parking cerca?",
        token: "token-1",
      },
    ]);
  });

  test("shows an error next to each empty field and sends nothing", async ({ page }) => {
    const requests = await mockApi(page, 200, { ok: true });
    await page.goto("/");
    await submit(page);

    await expect(page.getByLabel("Nombre")).toBeFocused();
    await expect(page.getByLabel("Nombre")).toHaveAccessibleDescription("Escribe tu nombre.");
    await expect(page.getByLabel("Email")).toHaveAccessibleDescription(/email válido/);
    await expect(page.getByLabel("Descripción")).toHaveAccessibleDescription(/un poco más/);
    await expect(page.locator("[aria-invalid=true]")).toHaveCount(3);
    expect(requests).toEqual([]);
  });

  test("keeps the text when the email can't be sent, and retries with a new token", async ({
    page,
  }) => {
    const requests = await mockApi(page, 502, { ok: false, error: "send" });
    await page.goto("/");
    await fillForm(page);
    await submit(page);

    await expect(status(page)).toContainText("No hemos podido enviar tu mensaje");
    await expect(page.getByLabel("Descripción")).toHaveValue("¿Hay parking cerca?");

    await submit(page);
    await expect.poll(() => requests).toHaveLength(2);
    expect(requests).toMatchObject([{ token: "token-1" }, { token: "token-2" }]);
  });

  test("explains a failed robot check", async ({ page }) => {
    await mockApi(page, 403, { ok: false, error: "captcha" });
    await page.goto("/");
    await fillForm(page);
    await submit(page);

    await expect(status(page)).toContainText("No hemos podido comprobar que no eres un robot");
    await expect(page.getByLabel("Nombre")).toHaveValue("Ana");
  });

  test("offers an alternative when Turnstile is blocked", async ({ page }) => {
    await page.unroute(TURNSTILE);
    await page.route(TURNSTILE, (route) => route.abort());
    const requests = await mockApi(page, 200, { ok: true });
    await page.goto("/");
    await fillForm(page);
    await submit(page);

    await expect(status(page)).toContainText("escríbenos a @floraruncieza");
    expect(requests).toEqual([]);
  });
});
