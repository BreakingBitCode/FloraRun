import { experimental_AstroContainer as AstroContainer } from "astro/container";
import { beforeAll, describe, expect, it } from "vitest";
import { CONTACT_LIMITS } from "../lib/contact";
import ContactForm from "./ContactForm.astro";

describe("ContactForm", () => {
  let html: string;

  beforeAll(async () => {
    const container = await AstroContainer.create();
    html = await container.renderToString(ContactForm, {
      props: { siteKey: "test-site-key", social: "@floraruncieza" },
    });
  });

  it.each([
    ["name", "Nombre", CONTACT_LIMITS.name.max],
    ["email", "Email", CONTACT_LIMITS.email.max],
    ["message", "Descripción", CONTACT_LIMITS.message.max],
  ])("labels the required %s field and links it to its error", (name, label, max) => {
    const field = new RegExp(`<(?:input|textarea)[^>]*name="${name}"[^>]*>`).exec(html)?.[0];

    expect(html).toMatch(new RegExp(`<label for="contact-${name}"[^>]*>${label}</label>`));
    expect(field).toContain(`id="contact-${name}"`);
    expect(field).toMatch(/\srequired/);
    expect(field).toContain(`maxlength="${max}"`);
    expect(field).toContain(`aria-describedby="contact-${name}-error"`);
    expect(html).toContain(`<p id="contact-${name}-error"`);
  });

  it("passes the site key to the browser", () => {
    expect(html).toContain('data-site-key="test-site-key"');
  });

  it("says who receives the data and links the privacy policy", () => {
    expect(html).toContain("Responsable: Asociación Cultural Kabila Alamines");
    expect(html).toContain('href="/privacidad/"');
    expect(html).toContain("consientes que usemos tus datos");
  });

  it("has a status region for screen readers", () => {
    expect(html).toMatch(/<p[^>]*data-contact-status[^>]*role="status"/);
  });

  it("can't be sent until the script is ready", () => {
    expect(html).toMatch(/<button[^>]*type="submit"[^>]*\sdisabled/);
  });

  it("offers the social account without JavaScript, before the fields", () => {
    expect(html.indexOf("<noscript>")).toBeLessThan(html.indexOf("<input"));
    expect(html).toMatch(/<noscript>[\s\S]*@floraruncieza[\s\S]*<\/noscript>/);
  });
});
