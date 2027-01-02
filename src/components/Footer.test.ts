import { experimental_AstroContainer as AstroContainer } from "astro/container";
import { expect, it } from "vitest";
import Footer from "./Footer.astro";

it("Footer names the organizer and the social account", async () => {
  const container = await AstroContainer.create();
  const html = await container.renderToString(Footer, {
    props: { organizer: "Los Alamines", social: "@floraruncieza" },
  });

  expect(html).toContain("<footer");
  expect(html).toMatch(/Organiza\s+Los Alamines\s+·\s+@floraruncieza/);
  expect(html).toContain('href="/aviso-legal/"');
  expect(html).toContain('href="/privacidad/"');
  expect(html).toContain('href="/cookies/"');
});
