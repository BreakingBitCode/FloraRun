import { experimental_AstroContainer as AstroContainer } from "astro/container";
import { afterEach, describe, expect, it, vi } from "vitest";
import Countdown from "./Countdown.astro";

describe("Countdown", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("renders the whole days left until the target", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2027-02-11T10:00:00+01:00"));

    const container = await AstroContainer.create();
    const html = await container.renderToString(Countdown, {
      props: { target: new Date("2027-02-21T09:00:00+01:00") },
    });

    expect(html).toContain("data-countdown");
    expect(html).toMatch(/>\s*10\s*</);
    expect(html).toContain("días");
  });

  it("uses the singular when one day is left", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2027-02-20T20:00:00+01:00"));

    const container = await AstroContainer.create();
    const html = await container.renderToString(Countdown, {
      props: { target: new Date("2027-02-21T09:00:00+01:00") },
    });

    expect(html).toMatch(/>\s*1\s*</);
    expect(html).toMatch(/>\s*día\s*</);
  });

  it("shows 0 once the day has passed", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2027-03-01T10:00:00+01:00"));

    const container = await AstroContainer.create();
    const html = await container.renderToString(Countdown, {
      props: { target: new Date("2027-02-21T09:00:00+01:00") },
    });

    expect(html).toMatch(/>\s*0\s*</);
  });
});
