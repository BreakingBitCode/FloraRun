import { experimental_AstroContainer as AstroContainer } from "astro/container";
import { afterEach, describe, expect, it, vi } from "vitest";
import CalendarLink from "./CalendarLink.astro";

async function renderLink() {
  const container = await AstroContainer.create();
  const html = await container.renderToString(CalendarLink, {
    props: { target: new Date("2027-02-21T10:00:00+01:00") },
  });
  return /<a[^>]*data-calendar-link[^>]*>/.exec(html)?.[0] ?? "";
}

afterEach(() => {
  vi.useRealTimers();
});

describe("CalendarLink", () => {
  it("shows the calendar file until race day ends", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2027-02-21T23:00:00+01:00"));

    const link = await renderLink();

    expect(link).toContain('href="/florarun-2027.ics"');
    expect(link).not.toMatch(/\shidden/);
  });

  it("is hidden after the race", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2027-02-22T00:30:00+01:00"));

    expect(await renderLink()).toMatch(/\shidden/);
  });
});
