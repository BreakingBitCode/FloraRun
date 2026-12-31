import { EVENT } from "./event";

/** iCalendar UTC date-time, e.g. "20270221T090000Z". */
function utc(date: Date): string {
  return date.toISOString().replace(/[-:]|\.\d{3}/g, "");
}

/** Escapes a text value (RFC 5545, 3.3.11). */
export function escapeText(text: string): string {
  return text.replace(/[\\;,]/g, "\\$&").replace(/\n/g, "\\n");
}

/** Splits a line so none is longer than 75 bytes, without cutting a character (RFC 5545, 3.1). */
export function foldLine(line: string): string {
  const encoder = new TextEncoder();
  const lines = [""];
  let size = 0;
  for (const char of line) {
    const bytes = encoder.encode(char).length;
    if (size + bytes > 75) {
      // A continuation line starts with a space, which counts towards its 75 bytes.
      lines.push(" ");
      size = 1;
    }
    lines[lines.length - 1] += char;
    size += bytes;
  }
  return lines.join("\r\n");
}

/** The race as an .ics file, so visitors can save it in their calendar. */
export function eventCalendar(site: URL, now: Date = new Date()): string {
  const starts = [...EVENT.modalities]
    .sort((a, b) => a.startTime.localeCompare(b.startTime))
    .map(({ name, startTime }) => `${startTime} ${name}`);
  const location = `${EVENT.startArea}, ${EVENT.location}`;
  const url = new URL("/", site).href;
  const end = new Intl.DateTimeFormat("es-ES", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Europe/Madrid",
  }).format(EVENT.end);

  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//FloraRun Cieza//florarun.es//ES",
    "BEGIN:VEVENT",
    "UID:florarun-2027@florarun.es",
    `DTSTAMP:${utc(now)}`,
    `DTSTART:${utc(EVENT.date)}`,
    `DTEND:${utc(EVENT.end)}`,
    `SUMMARY:${escapeText(EVENT.name)}`,
    `LOCATION:${escapeText(location)}`,
    `DESCRIPTION:${escapeText(["Salidas:", ...starts, `Fin orientativo: ${end}`, url].join("\n"))}`,
    `URL:${url}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ]
    .map(foldLine)
    .join("\r\n")
    .concat("\r\n");
}
