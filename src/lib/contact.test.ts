import { describe, expect, it } from "vitest";
import { CONTACT_LIMITS, validateContact } from "./contact";

const valid = { name: "Ana", email: "ana@example.com", message: "¿Hay parking cerca?" };

/** Names of the fields that have an error. */
function invalidFields(input: Record<string, unknown>): string[] {
  const result = validateContact(input);
  return result.ok ? [] : Object.keys(result.errors);
}

describe("validateContact", () => {
  it("accepts valid data and trims it", () => {
    const result = validateContact({
      name: "  Ana ",
      email: " ana@example.com ",
      message: ` ${valid.message}\n`,
    });

    expect(result).toEqual({ ok: true, data: valid });
  });

  it("keeps the name on one line, because it goes in the email subject", () => {
    const result = validateContact({ ...valid, name: "Ana\r\nBcc: x@example.com" });

    expect(result).toMatchObject({ ok: true, data: { name: "Ana Bcc: x@example.com" } });
  });

  it("keeps the line breaks of the message", () => {
    const message = "Primera línea\nSegunda línea";

    expect(validateContact({ ...valid, message })).toMatchObject({ data: { message } });
  });

  it.each([
    ["name", CONTACT_LIMITS.name],
    ["message", CONTACT_LIMITS.message],
  ])("enforces the length limits of %s", (field, { min, max }) => {
    expect(invalidFields({ ...valid, [field]: "a".repeat(min) })).toEqual([]);
    expect(invalidFields({ ...valid, [field]: "a".repeat(max) })).toEqual([]);
    expect(invalidFields({ ...valid, [field]: "a".repeat(min - 1) })).toEqual([field]);
    expect(invalidFields({ ...valid, [field]: "a".repeat(max + 1) })).toEqual([field]);
  });

  it("enforces the maximum email length", () => {
    const domain = "@example.com";
    const longest = "a".repeat(CONTACT_LIMITS.email.max - domain.length) + domain;

    expect(invalidFields({ ...valid, email: longest })).toEqual([]);
    expect(invalidFields({ ...valid, email: `a${longest}` })).toEqual(["email"]);
  });

  it.each(["", "ana", "ana@", "@example.com", "ana@example", "a na@example.com", "a@b.es,c@d.es"])(
    "rejects the email %j",
    (email) => {
      expect(invalidFields({ ...valid, email })).toEqual(["email"]);
    },
  );

  it("reports every missing or non-text field", () => {
    expect(invalidFields({})).toEqual(["name", "email", "message"]);
    expect(invalidFields({ name: 12345, email: ["a@b.es"], message: {} })).toEqual([
      "name",
      "email",
      "message",
    ]);
  });
});
