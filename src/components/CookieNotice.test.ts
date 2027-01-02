import { experimental_AstroContainer as AstroContainer } from "astro/container";
import { expect, it } from "vitest";
import CookieNotice from "./CookieNotice.astro";

it("CookieNotice starts hidden and links to the cookie page", async () => {
  const container = await AstroContainer.create();
  const html = await container.renderToString(CookieNotice);

  expect(html).toMatch(/<section[^>]*\shidden/);
  expect(html).toContain('aria-label="Aviso de cookies"');
  expect(html).toContain('href="/cookies/"');
  expect(html).toContain("Entendido");
});
