import { experimental_AstroContainer as AstroContainer } from "astro/container";
import { describe, expect, it } from "vitest";
import { EVENT } from "../lib/event";
import Modalities from "./Modalities.astro";

describe("Modalities", () => {
  it("renders one bib per modality", async () => {
    const container = await AstroContainer.create();
    const html = await container.renderToString(Modalities, {
      props: { modalities: EVENT.modalities },
    });

    expect(html.match(/<li/g)).toHaveLength(EVENT.modalities.length);
    expect(html).toContain("Con paradas interpretativas");
  });

  it("shows the distance and keeps the full name for screen readers", async () => {
    const container = await AstroContainer.create();
    const html = await container.renderToString(Modalities, {
      props: { modalities: EVENT.modalities },
    });

    expect(html).toContain("10K");
    expect(html).toMatch(/<h3[^>]*class="sr-only"[^>]*>Carrera 10K<\/h3>/);
  });
});
