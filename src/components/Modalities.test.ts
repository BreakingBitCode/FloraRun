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

  it("shows each start time", async () => {
    const container = await AstroContainer.create();
    const html = await container.renderToString(Modalities, {
      props: { modalities: EVENT.modalities },
    });

    const bibs = html.split("<li").slice(1);
    const times = bibs.map((bib) => [
      /<h3[^>]*>([^<]+)<\/h3>/.exec(bib)?.[1],
      /<time[^>]*>([^<]+)<\/time>/.exec(bib)?.[1],
    ]);
    expect(times).toEqual([
      ["Carrera 5K", "10:15"],
      ["Carrera 10K", "10:00"],
      ["Senderismo 5K", "10:20"],
    ]);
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
