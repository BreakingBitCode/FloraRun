import { experimental_AstroContainer as AstroContainer } from "astro/container";
import { describe, expect, it } from "vitest";
import poster from "../../docs/florarun-2027-poster.png";
import type { Sponsor } from "../lib/event";
import Sponsorship from "./Sponsorship.astro";

async function render(sponsors: readonly Sponsor[]) {
  const container = await AstroContainer.create();
  return container.renderToString(Sponsorship, { props: { sponsors } });
}

describe("Sponsorship", () => {
  it("offers the benefits and links to the contact form", async () => {
    const html = await render([]);

    expect(html).toContain("Zona de meta");
    expect(html).toContain('href="#contacto"');
  });

  it("shows no sponsor list while there are no sponsors", async () => {
    const html = await render([]);

    expect(html).not.toContain("Ya nos apoyan");
    expect(html).not.toContain("<img");
  });

  it("lists each sponsor's logo, linked when it has a website", async () => {
    // Any image will do as a stand-in logo.
    const html = await render([
      { name: "Con web", logo: poster, url: "https://example.com/" },
      { name: "Sin web", logo: poster },
    ]);

    expect(html).toContain("Ya nos apoyan");
    expect(html).toContain('alt="Con web"');
    expect(html).toContain('alt="Sin web"');
    expect(html.match(/href="https:\/\/example\.com\/"/g)).toHaveLength(1);
  });
});
