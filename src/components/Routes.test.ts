import { experimental_AstroContainer as AstroContainer } from "astro/container";
import { describe, expect, it } from "vitest";
import { EVENT } from "../lib/event";
import Routes from "./Routes.astro";

async function render() {
  const container = await AstroContainer.create();
  return container.renderToString(Routes, {
    props: { modalities: EVENT.modalities, startArea: EVENT.startArea },
  });
}

describe("Routes", () => {
  it("pairs each modality with its own route", async () => {
    const items = (await render()).split("<li").slice(1);

    expect(items).toHaveLength(EVENT.modalities.length);
    EVENT.modalities.forEach((modality, index) => {
      expect(items[index]).toContain(modality.name);
      expect(items[index]).toContain(modality.route);
    });
  });

  it("says where the routes start and that they may change", async () => {
    const html = await render();

    expect(html).toContain("Salida y meta en el Área Recreativa de El Horno.");
    expect(html).toContain("pequeños cambios");
  });
});
