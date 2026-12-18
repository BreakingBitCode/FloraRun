import { describe, expect, it } from "vitest";
import { EVENT, daysLabel, daysUntil, formatEventDate } from "./event";

describe("daysUntil", () => {
  it("counts the whole days left until the race", () => {
    expect(daysUntil(EVENT.date, new Date("2027-02-14T09:00:00+01:00"))).toBe(7);
  });

  it("rounds partial days up", () => {
    expect(daysUntil(EVENT.date, new Date("2027-02-20T20:00:00+01:00"))).toBe(1);
  });

  it("never returns negative numbers", () => {
    expect(daysUntil(EVENT.date, new Date("2027-03-01T00:00:00+01:00"))).toBe(0);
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
