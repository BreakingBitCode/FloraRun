export interface Sponsor {
  name: string;
  /** Logo imported from src/assets. */
  logo: ImageMetadata;
  url?: string;
}

/** Empty until the organisers send names, logos and permission to publish them. */
export const SPONSORS: readonly Sponsor[] = [];

export interface Modality {
  name: string;
  distanceKm: number;
  kind: "carrera" | "senderismo";
  description: string;
  /** Where the route goes. */
  route: string;
  /** Local start time, "HH:MM". */
  startTime: string;
}

/** First start, Madrid time. Kept as text so search engines get the local offset. */
const FIRST_START = "2027-02-21T10:00:00+01:00";
/** Approximate end of the event, Madrid time. */
const END = "2027-02-21T13:00:00+01:00";
const VENUE = "Paraje El Horno";
const TOWN = "Cieza";

export const EVENT = {
  name: "FloraRun Cieza 2027",
  tagline: "Corre donde todo florece",
  edition: 1,
  /** Domingo 21 de febrero de 2027, hora peninsular (CET). */
  date: new Date(FIRST_START),
  end: new Date(END),
  venue: VENUE,
  town: TOWN,
  location: `${VENUE}, ${TOWN}`,
  /** Start and finish line of the three routes. */
  startArea: "Área Recreativa de El Horno",
  registrationUrl: "https://www.alcanzatumeta.es/inscrip-previa.php?id=1291432",
  social: "@floraruncieza",
  organizer: "Los Alamines",
  modalities: [
    {
      name: "Carrera 5K",
      distanceKm: 5,
      kind: "carrera",
      description: "De pura naturaleza",
      route: "Distancia accesible y rápida entre campos en flor.",
      startTime: "10:15",
    },
    {
      name: "Carrera 10K",
      distanceKm: 10,
      kind: "carrera",
      description: "De pura naturaleza",
      route: "Caminos agrícolas, el margen del río Segura y miradores.",
      startTime: "10:00",
    },
    {
      name: "Senderismo 5K",
      distanceKm: 5,
      kind: "senderismo",
      description: "Con paradas interpretativas",
      route:
        "Sin competición, con paradas sobre la agricultura local, el ciclo de los frutales y el patrimonio natural.",
      startTime: "10:20",
    },
  ] satisfies Modality[],
} as const;

const MS_PER_DAY = 24 * 60 * 60 * 1000;

/** Whole days left until `target` (0 once the day has arrived or passed). */
export function daysUntil(target: Date, now: Date = new Date()): number {
  return Math.max(0, Math.ceil((target.getTime() - now.getTime()) / MS_PER_DAY));
}

/** What the countdown shows: days left, the race day itself, or nothing once it is over. */
export type CountdownState = { phase: "upcoming"; days: number } | { phase: "today" | "past" };

const madridDay = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Madrid" });

/** Countdown phase for `target`, comparing calendar days in Madrid time. */
export function countdownState(target: Date, now: Date = new Date()): CountdownState {
  const today = madridDay.format(now);
  const raceDay = madridDay.format(target);
  if (today === raceDay) return { phase: "today" };
  if (today > raceDay) return { phase: "past" };
  return { phase: "upcoming", days: daysUntil(target, now) };
}

/** Spanish unit for a day count: "día" for 1, "días" otherwise. */
export function daysLabel(days: number): "día" | "días" {
  return days === 1 ? "día" : "días";
}

/** Formats a date in Spanish, e.g. "domingo, 21 de febrero de 2027". */
export function formatEventDate(date: Date): string {
  return new Intl.DateTimeFormat("es-ES", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Europe/Madrid",
  }).format(date);
}

/** schema.org description of the event, so search engines can show its date and place. */
export function eventStructuredData(site: URL) {
  return {
    "@context": "https://schema.org",
    "@type": "SportsEvent",
    name: EVENT.name,
    description: `Carreras de 5K y 10K y senderismo de 5K en ${EVENT.location}.`,
    startDate: FIRST_START,
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    location: {
      "@type": "Place",
      name: EVENT.venue,
      address: {
        "@type": "PostalAddress",
        addressLocality: EVENT.town,
        addressRegion: "Murcia",
        addressCountry: "ES",
      },
    },
    image: [new URL("/og-image.jpg", site).href],
    url: new URL("/", site).href,
    organizer: { "@type": "Organization", name: EVENT.organizer },
    offers: { "@type": "Offer", url: EVENT.registrationUrl },
  };
}
