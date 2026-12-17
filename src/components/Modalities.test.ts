import { experimental_AstroContainer as AstroContainer } from "astro/container";
import { describe, expect, it } from "vitest";
import { EVENT } from "../lib/event";
import Modalities from "./Modalities.astro";

describe("Modalities", () => {
  it("renders one card per modality", async () => {
    const container = await AstroContainer.create();
    const html = await container.renderToString(Modalities, {
      props: { modalities: EVENT.modalities },
    });

    expect(html.match(/<li/g)).toHaveLength(EVENT.modalities.length);
    expect(html).toContain("Carrera 10K");
    expect(html).toContain("Con paradas interpretativas");
  });
});
