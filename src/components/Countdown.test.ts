import { experimental_AstroContainer as AstroContainer } from "astro/container";
import { afterEach, describe, expect, it, vi } from "vitest";
import Countdown from "./Countdown.astro";

const target = new Date("2027-02-21T09:00:00+01:00");

async function renderCountdown() {
  const container = await AstroContainer.create();
  return container.renderToString(Countdown, { props: { target } });
}

/** Opening tag of the first element that carries `attribute`. */
function tag(html: string, attribute: string): string {
  const match = new RegExp(`<[a-z]+[^>]*${attribute}[^>]*>`).exec(html);
  if (!match) throw new Error(`No element with ${attribute}`);
  return match[0];
}

describe("Countdown", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("renders the whole days left until the target", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2027-02-11T10:00:00+01:00"));

    const html = await renderCountdown();

    expect(html).toContain("data-countdown");
    expect(html).toMatch(/>\s*10\s*</);
    expect(html).toContain("días");
  });

  it("uses the singular when one day is left", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2027-02-20T20:00:00+01:00"));

    const html = await renderCountdown();

    expect(html).toMatch(/>\s*1\s*</);
    expect(html).toMatch(/>\s*día\s*</);
  });

  it("announces the race day instead of a number", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2027-02-21T12:00:00+01:00"));

    const html = await renderCountdown();

    expect(html).toContain("¡Hoy es la carrera!");
    expect(tag(html, "data-countdown-today")).not.toContain("hidden");
    expect(tag(html, "data-countdown-upcoming")).toContain("hidden");
  });

  it("hides the countdown once the race day has passed", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2027-03-01T10:00:00+01:00"));

    const html = await renderCountdown();

    expect(tag(html, "data-countdown ")).toContain("hidden");
  });
});
