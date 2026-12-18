import { expect, test } from "@playwright/test";

test.describe("Home", () => {
  test("shows the race name, date and registration link", async ({ page }) => {
    await page.goto("/");

    await expect(page).toHaveTitle(/FloraRun Cieza 2027/);
    await expect(page.locator("html")).toHaveAttribute("lang", "es");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(/FloraRun/i);
    await expect(page.getByText("21 de febrero de 2027")).toBeVisible();
    await expect(page.getByRole("link", { name: "Inscríbete" })).toHaveAttribute(
      "href",
      /alcanzatumeta\.es/,
    );
  });

  test("applies the Tailwind brand colour", async ({ page }) => {
    await page.goto("/");
    const color = await page
      .getByRole("heading", { level: 1 })
      .evaluate((el) => getComputedStyle(el).color);
    // flora-magenta = #fb0568
    expect(color).toBe("rgb(251, 5, 104)");
  });

  test("lists the three modalities", async ({ page }) => {
    await page.goto("/");

    await expect(page.getByRole("heading", { level: 3 })).toHaveText([
      "Carrera 5K",
      "Carrera 10K",
      "Senderismo 5K",
    ]);
  });

  test("shows a numeric countdown to the race day", async ({ page }) => {
    await page.goto("/");

    await expect(page.locator("[data-countdown-number]")).toHaveText(/^\d+$/);
  });

  test("loads everything from our own domain", async ({ page, baseURL }) => {
    const external: string[] = [];
    page.on("request", (request) => {
      if (!request.url().startsWith(baseURL!) && !request.url().startsWith("data:")) {
        external.push(request.url());
      }
    });

    await page.goto("/");
    await page.waitForLoadState("networkidle");

    expect(external).toEqual([]);
  });

  test("renders the heading with the self-hosted display font", async ({ page }) => {
    await page.goto("/");

    const loaded = await page.evaluate(async () => {
      await document.fonts.ready;
      return document.fonts.check('900 16px "Big Shoulders Display"');
    });
    expect(loaded).toBe(true);
  });
});
