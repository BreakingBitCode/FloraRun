import { expect, test } from "@playwright/test";

test.describe("legal pages", () => {
  for (const [link, heading, path] of [
    ["Aviso legal", "Aviso legal", "/aviso-legal/"],
    ["Privacidad", "Política de privacidad", "/privacidad/"],
  ] as const) {
    test(`opens ${path} from the footer`, async ({ page }) => {
      await page.goto("/");
      await page.getByRole("contentinfo").getByRole("link", { name: link }).click();

      await expect(page).toHaveURL(path);
      await expect(page.getByRole("heading", { level: 1, name: heading })).toBeVisible();
    });
  }

  test("keeps the space before the links inside sentences", async ({ page }) => {
    await page.goto("/privacidad/");
    await expect(page.getByRole("main")).toContainText(
      "en la política de privacidad de Cloudflare",
    );
    await expect(page.getByRole("main")).toContainText("en su anexo de privacidad");
    await expect(page.getByRole("main")).toContainText("ante la Agencia Española");

    await page.goto("/");
    await expect(page.locator("form")).toContainText("en la política de privacidad");
  });

  test("is linked from the contact form", async ({ page }) => {
    await page.goto("/");

    await expect(page.getByRole("link", { name: "política de privacidad" })).toHaveAttribute(
      "href",
      "/privacidad/",
    );
  });
});
