import { expect, test, type Page } from "@playwright/test";

const notice = (page: Page) => page.getByRole("region", { name: "Aviso de cookies" });

test.describe("cookie notice", () => {
  test("stays closed after closing it, on this and other pages", async ({ page }) => {
    await page.goto("/");
    await notice(page).getByRole("button", { name: "Entendido" }).click();
    await expect(notice(page)).toBeHidden();
    await expect(page.locator("body")).toHaveCSS("padding-bottom", "0px");

    await page.reload();
    await expect(notice(page)).toBeHidden();
    await page.goto("/privacidad/");
    await expect(notice(page)).toBeHidden();
  });

  test("can be closed with the keyboard", async ({ page }) => {
    await page.goto("/");
    await expect(notice(page)).toBeVisible();

    await page.keyboard.press("Tab");
    await page.keyboard.press("Tab");
    await page.keyboard.press("Enter");
    await expect(notice(page)).toBeHidden();
    await expect(page.getByRole("main")).toBeFocused();
  });

  for (const [width, height] of [
    [320, 568],
    [375, 548],
    [1024, 600],
    [1366, 600],
  ] as const) {
    test(`leaves the signup button free at ${width}×${height}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await page.goto("/");
      await expect(notice(page)).toBeVisible();

      const button = await page.getByRole("link", { name: "Inscríbete" }).first().boundingBox();
      const banner = await notice(page).boundingBox();
      const apart =
        button!.y + button!.height <= banner!.y || button!.x + button!.width <= banner!.x;
      expect(apart).toBe(true);
    });
  }

  test("does not cover the field with the keyboard focus", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 568 });
    await page.goto("/");
    await expect(notice(page)).toBeVisible();

    const message = page.getByLabel("Descripción");
    await page.getByLabel("Email").focus();
    await page.keyboard.press("Tab");
    await expect(message).toBeFocused();
    await expect
      .poll(async () => {
        const field = await message.boundingBox();
        const banner = await notice(page).boundingBox();
        return field!.y + field!.height <= banner!.y + 1;
      })
      .toBe(true);
  });

  test("never hides the end of the page on a phone", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto("/");
    await expect(notice(page)).toBeVisible();

    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await expect
      .poll(async () => {
        const footer = await page.getByRole("contentinfo").boundingBox();
        const banner = await notice(page).boundingBox();
        return footer!.y + footer!.height <= banner!.y + 1;
      })
      .toBe(true);
  });

  test("leads to the cookie page, also linked from the footer", async ({ page }) => {
    await page.goto("/");
    await notice(page).getByRole("link", { name: "Más sobre las cookies" }).click();
    await expect(page).toHaveURL("/cookies/");
    await expect(
      page.getByRole("heading", { level: 1, name: "Política de cookies" }),
    ).toBeVisible();
    await expect(page.getByRole("main")).toContainText("el anexo de privacidad");

    await page.goto("/");
    await page.getByRole("contentinfo").getByRole("link", { name: "Cookies" }).click();
    await expect(page).toHaveURL("/cookies/");
  });
});
