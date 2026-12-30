import { describe, expect, it } from "vitest";
import {
  EVENT,
  countdownState,
  daysLabel,
  daysUntil,
  eventStructuredData,
  formatEventDate,
} from "./event";

describe("daysUntil", () => {
  it("counts the whole days left until the race", () => {
    expect(daysUntil(EVENT.date, new Date("2027-02-14T10:00:00+01:00"))).toBe(7);
  });

  it("rounds partial days up", () => {
    expect(daysUntil(EVENT.date, new Date("2027-02-20T20:00:00+01:00"))).toBe(1);
  });

  it("never returns negative numbers", () => {
    expect(daysUntil(EVENT.date, new Date("2027-03-01T00:00:00+01:00"))).toBe(0);
  });
});

describe("countdownState", () => {
  it("counts days while the race is still ahead", () => {
    expect(countdownState(EVENT.date, new Date("2027-02-14T10:00:00+01:00"))).toEqual({
      phase: "upcoming",
      days: 7,
    });
  });

  it("is still upcoming the evening before", () => {
    expect(countdownState(EVENT.date, new Date("2027-02-20T23:30:00+01:00")).phase).toBe(
      "upcoming",
    );
  });

  it.each(["2027-02-21T00:30:00+01:00", "2027-02-21T12:00:00+01:00", "2027-02-21T23:30:00+01:00"])(
    "is today at any time of the race day (%s)",
    (now) => {
      expect(countdownState(EVENT.date, new Date(now)).phase).toBe("today");
    },
  );

  it("is past from the next day on", () => {
    expect(countdownState(EVENT.date, new Date("2027-02-22T00:30:00+01:00")).phase).toBe("past");
  });
});

describe("daysLabel", () => {
  it("uses the singular only for one day", () => {
    expect(daysLabel(1)).toBe("día");
  });

  it.each([0, 2, 65])("uses the plural for %i", (days) => {
    expect(daysLabel(days)).toBe("días");
  });
});

describe("formatEventDate", () => {
  it("formats the race date in Spanish", () => {
    expect(formatEventDate(EVENT.date)).toBe("domingo, 21 de febrero de 2027");
  });
});

describe("eventStructuredData", () => {
  const data = eventStructuredData(new URL("https://florarun.es"));

  it("describes the race with its date and place", () => {
    expect(data["@type"]).toBe("SportsEvent");
    // Local time with its offset, not UTC.
    expect(data.startDate).toBe("2027-02-21T10:00:00+01:00");
    expect(new Date(data.startDate)).toEqual(EVENT.date);
    expect(`${data.location.name}, ${data.location.address.addressLocality}`).toBe(EVENT.location);
  });

  it("uses absolute URLs", () => {
    expect(data.url).toBe("https://florarun.es/");
    expect(data.image).toEqual(["https://florarun.es/og-image.jpg"]);
    expect(data.offers.url).toBe(EVENT.registrationUrl);
  });
});
