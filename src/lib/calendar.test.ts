import { describe, expect, it } from "vitest";
import { escapeText, eventCalendar, foldLine } from "./calendar";

const calendar = eventCalendar(new URL("https://florarun.es"), new Date("2027-01-01T12:00:00Z"));
const unfolded = calendar.replace(/\r\n /g, "");

describe("eventCalendar", () => {
  it("runs from 10:00 to 13:00 Madrid time on race day", () => {
    expect(unfolded).toContain("DTSTART:20270221T090000Z\r\n");
    expect(unfolded).toContain("DTEND:20270221T120000Z\r\n");
    expect(unfolded).toContain("DTSTAMP:20270101T120000Z\r\n");
  });

  it("says what, where and when each modality starts", () => {
    expect(unfolded).toContain("SUMMARY:FloraRun Cieza 2027\r\n");
    expect(unfolded).toContain(
      "LOCATION:Área Recreativa de El Horno\\, Paraje El Horno\\, Cieza\r\n",
    );
    expect(unfolded).toContain(
      "DESCRIPTION:Salidas:\\n10:00 Carrera 10K\\n10:15 Carrera 5K\\n10:20 Senderismo 5K\\nFin orientativo: 13:00\\nhttps://florarun.es/\r\n",
    );
  });

  it("ends every line with CRLF and keeps it within 75 bytes", () => {
    expect(calendar.endsWith("END:VCALENDAR\r\n")).toBe(true);
    expect(calendar.replace(/\r\n/g, "")).not.toContain("\n");
    for (const line of calendar.split("\r\n")) {
      expect(new TextEncoder().encode(line).length).toBeLessThanOrEqual(75);
    }
  });
});

describe("escapeText", () => {
  it("escapes backslashes, separators and line breaks", () => {
    expect(escapeText("a\\b;c,d\ne")).toBe("a\\\\b\\;c\\,d\\ne");
  });
});

describe("foldLine", () => {
  it("does not split an accented character across lines", () => {
    const folded = foldLine("x".repeat(74) + "ñ");

    expect(folded).toBe("x".repeat(74) + "\r\n ñ");
  });
});
