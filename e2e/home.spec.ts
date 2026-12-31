import { expect, test } from "@playwright/test";

test.describe("Home", () => {
  test("shows the race name, date and registration link", async ({ page }) => {
    await page.goto("/");

    await expect(page).toHaveTitle(/FloraRun Cieza 2027/);
    await expect(page.locator("html")).toHaveAttribute("lang", "es");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(/FloraRun/i);
    await expect(page.getByText("21 de febrero de 2027")).toBeVisible();
    await expect(page.getByRole("link", { name: "Inscríbete" })).toHaveAttribute(
      "href",
      /alcanzatumeta\.es/,
    );
  });

  test("applies the Tailwind brand colour", async ({ page }) => {
    await page.goto("/");
    const color = await page
      .getByRole("heading", { level: 1 })
      .evaluate((el) => getComputedStyle(el).color);
    // flora-magenta = #fb0568
    expect(color).toBe("rgb(251, 5, 104)");
  });

  test("lists the three modalities", async ({ page }) => {
    await page.goto("/");

    const bibs = page.locator("section", {
      has: page.getByRole("heading", { name: "Elige tu dorsal" }),
    });
    await expect(bibs.getByRole("heading", { level: 3 })).toHaveText([
      "Carrera 5K",
      "Carrera 10K",
      "Senderismo 5K",
    ]);
  });

  test("describes each route and where it starts", async ({ page }) => {
    await page.goto("/");
    const routes = page.locator("#recorridos");

    await expect(routes.getByRole("heading", { level: 2 })).toHaveText("Recorridos");
    await expect(routes.getByRole("heading", { level: 3 })).toHaveText([
      "Carrera 5K",
      "Carrera 10K",
      "Senderismo 5K",
    ]);
    await expect(routes).toContainText("Salida y meta en el Área Recreativa de El Horno.");
  });

  test("invites sponsors and takes them to the contact form", async ({ page }) => {
    await page.goto("/");
    const sponsorship = page.locator("#patrocina");

    await expect(sponsorship.getByRole("heading", { level: 2 })).toHaveText("Patrocina FloraRun");
    await sponsorship.getByRole("link", { name: "Quiero patrocinar" }).click();
    await expect(page).toHaveURL(/#contacto$/);
    await expect(page.locator("#contacto")).toBeInViewport();
  });

  test("shows its own page for an address that does not exist", async ({ page }) => {
    const response = await page.goto("/no/existe");

    expect(response?.status()).toBe(404);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Te has salido del recorrido");
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex");
    await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
    await expect(page.getByRole("link", { name: "Contacto" })).toHaveAttribute(
      "href",
      "/#contacto",
    );

    await page.getByRole("link", { name: "Volver a la portada" }).click();
    await expect(page).toHaveURL(/\/$/);
  });

  test("offers the race as a calendar file", async ({ page, request }) => {
    await page.goto("/");
    const link = page.getByRole("link", { name: "Añadir al calendario" });
    await expect(link).toHaveAttribute("href", "/florarun-2027.ics");
    // With `download`, phones would save the file instead of offering to add the event.
    await expect(link).not.toHaveAttribute("download");

    const file = await request.get("/florarun-2027.ics");
    expect(file.status()).toBe(200);
    expect(file.headers()["content-type"]).toContain("text/calendar");
    const text = await file.text();
    expect(text).toContain("DTSTART:20270221T090000Z\r\n");
    expect(text).toContain("DTEND:20270221T120000Z\r\n");
  });

  test("counts the days left until the race", async ({ page }) => {
    await page.clock.setFixedTime(new Date("2027-02-11T10:00:00+01:00"));
    await page.goto("/");

    await expect(page.locator("[data-countdown-number]")).toHaveText("10");
    await expect(page.locator("[data-countdown-today]")).toBeHidden();
  });

  test("announces the race day instead of a number", async ({ page }) => {
    await page.clock.setFixedTime(new Date("2027-02-21T12:00:00+01:00"));
    await page.goto("/");

    await expect(page.getByText("¡Hoy es la carrera!")).toBeVisible();
    await expect(page.locator("[data-countdown-number]")).toBeHidden();
  });

  test("hides the countdown after the race", async ({ page }) => {
    await page.clock.setFixedTime(new Date("2027-03-01T10:00:00+01:00"));
    await page.goto("/");

    await expect(page.locator("[data-countdown]")).toBeHidden();
    await expect(page.locator("[data-calendar-link]")).toBeHidden();
  });

  test("loads everything from our own domain", async ({ page, baseURL }) => {
    const origin = new URL(baseURL ?? "http://localhost:4321").origin;
    const external: string[] = [];
    page.on("request", (request) => {
      const url = new URL(request.url());
      if (url.protocol !== "data:" && url.origin !== origin) external.push(request.url());
    });

    await page.goto("/", { waitUntil: "load" });
    await page.evaluate(() => document.fonts.ready);

    expect(external).toEqual([]);
  });

  test("renders the heading with the self-hosted display font", async ({ page }) => {
    await page.goto("/");

    // Astro registers the family with a content hash (e.g. "Big Shoulders Display-1a2b3c").
    const result = await page.evaluate(async () => {
      await document.fonts.ready;
      const isDisplayFamily = (name: string) => /^"?Big Shoulders Display-[0-9a-f]+"?$/.test(name);
      const faces = [...document.fonts].filter((face) => isDisplayFamily(face.family));
      const h1Family = getComputedStyle(document.querySelector("h1")!).fontFamily;
      return {
        registered: faces.length,
        loaded: faces.some((face) => face.status === "loaded"),
        h1UsesIt: isDisplayFamily(h1Family.split(",")[0]!.trim()),
      };
    });

    expect(result.registered).toBeGreaterThan(0);
    expect(result.loaded).toBe(true);
    expect(result.h1UsesIt).toBe(true);
  });

  test("describes the social preview with absolute URLs", async ({ page, request }) => {
    await page.goto("/");
    const meta = (property: string) => page.locator(`meta[property="${property}"]`);

    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      "https://florarun.es/",
    );
    await expect(meta("og:url")).toHaveAttribute("content", "https://florarun.es/");
    await expect(meta("og:title")).toHaveAttribute("content", await page.title());
    await expect(meta("og:image")).toHaveAttribute("content", "https://florarun.es/og-image.jpg");

    const description =
      "Carreras de 5K y 10K y senderismo de 5K en Paraje El Horno, Cieza, el domingo, 21 de febrero de 2027.";
    await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", description);
    await expect(meta("og:description")).toHaveAttribute("content", description);
    await expect(meta("og:type")).toHaveAttribute("content", "website");
    await expect(meta("og:locale")).toHaveAttribute("content", "es_ES");
    await expect(meta("og:site_name")).toHaveAttribute("content", "FloraRun Cieza");
    await expect(meta("og:image:width")).toHaveAttribute("content", "1200");
    await expect(meta("og:image:height")).toHaveAttribute("content", "630");
    await expect(meta("og:image:alt")).toHaveAttribute(
      "content",
      "FloraRun Cieza 2027: domingo, 21 de febrero de 2027, Paraje El Horno, Cieza",
    );
    await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute(
      "content",
      "summary_large_image",
    );

    const image = await request.get("/og-image.jpg");
    expect(image.status()).toBe(200);
    expect(image.headers()["content-type"]).toBe("image/jpeg");
  });

  test("links its own icons and serves them", async ({ page, request }) => {
    await page.goto("/");

    for (const [selector, path] of [
      ['link[rel="icon"][type="image/svg+xml"]', "/favicon.svg"],
      ['link[rel="icon"][sizes="32x32"]', "/favicon.ico"],
      ['link[rel="apple-touch-icon"]', "/apple-touch-icon.png"],
    ] as const) {
      await expect(page.locator(selector)).toHaveAttribute("href", path);
      expect((await request.get(path)).status()).toBe(200);
    }
  });

  test("lets search engines find and understand the event", async ({ page, request }) => {
    const robots = await (await request.get("/robots.txt")).text();
    expect(robots).toContain("Sitemap: https://florarun.es/sitemap-index.xml");

    expect(await (await request.get("/sitemap-index.xml")).text()).toContain("sitemap-0.xml");
    expect(await (await request.get("/sitemap-0.xml")).text()).toContain(
      "<loc>https://florarun.es/</loc>",
    );

    await page.goto("/");
    const json = await page.locator('script[type="application/ld+json"]').textContent();
    expect(JSON.parse(json ?? "")).toMatchObject({
      "@type": "SportsEvent",
      name: "FloraRun Cieza 2027",
    });
  });

  test("serves the hero image as AVIF with a WebP fallback", async ({ page }) => {
    await page.goto("/");
    const hero = page.locator("picture");

    await expect(hero.locator("source")).toHaveAttribute("type", "image/avif");
    await expect(hero.locator("img")).toHaveAttribute("src", /\.webp$/);
    await expect(hero.locator("img")).toHaveAttribute("fetchpriority", "high");
  });
});
