import { afterEach, describe, expect, test } from "bun:test";

import { type CookEntry, dayHeading, groupByDay, localDay, monthCount, monthHeading } from "@/modules/diary";

const entry = (id: string, date: string): CookEntry => ({
  id,
  recipeId: "r",
  title: id,
  photo: null,
  date,
  rating: null,
  notes: "",
});

const ids = (groups: ReturnType<typeof groupByDay>) => groups.map(g => [g.day, g.entries.map(e => e.id)]);

describe("groupByDay", () => {
  test("newest day first, each day's entries together", () => {
    const entries = [
      entry("a", "2026-12-20"),
      entry("b", "2026-12-22"),
      entry("c", "2026-11-30"),
      entry("d", "2026-12-20"),
    ];
    expect(ids(groupByDay(entries))).toEqual([
      ["2026-12-22", ["b"]],
      ["2026-12-20", ["d", "a"]],
      ["2026-11-30", ["c"]],
    ]);
  });

  test("on one day the entry added last comes first", () => {
    const entries = [entry("first", "2026-12-22"), entry("second", "2026-12-22"), entry("third", "2026-12-22")];
    expect(ids(groupByDay(entries))).toEqual([["2026-12-22", ["third", "second", "first"]]]);
  });

  test("no entries, no days", () => {
    expect(groupByDay([])).toEqual([]);
  });
});

describe("monthCount", () => {
  test("counts the entries in that month of that year only", () => {
    const entries = [
      entry("a", "2026-12-01"),
      entry("b", "2026-12-31"),
      entry("c", "2026-11-30"),
      entry("d", "2025-12-15"),
    ];
    expect(monthCount(entries, 2026, 12)).toBe(2);
    expect(monthCount(entries, 2026, 11)).toBe(1);
    expect(monthCount(entries, 2026, 1)).toBe(0);
  });
});

describe("headings", () => {
  test("a day as weekday, date and month, with the year only when it is not this year", () => {
    expect(dayHeading("2026-12-22", "2026-12-29")).toBe("Tue 22 Dec");
    expect(dayHeading("2025-03-02", "2026-12-29")).toBe("Sun 2 Mar 2025");
  });

  test("the month count", () => {
    expect(monthHeading([entry("a", "2026-12-22"), entry("b", "2026-12-01")], "2026-12-29")).toBe(
      "2 dishes in December"
    );
    expect(monthHeading([entry("a", "2026-12-22")], "2026-12-29")).toBe("1 dish in December");
  });
});

describe("localDay", () => {
  const zone = process.env.TZ;
  afterEach(() => {
    process.env.TZ = zone;
  });

  test("a dish cooked at 00:30 belongs to that local day, not the UTC one", () => {
    process.env.TZ = "Asia/Tokyo";
    const halfPastMidnight = new Date(2026, 11, 22, 0, 30);
    expect(halfPastMidnight.toISOString().slice(0, 10)).toBe("2026-12-21");
    expect(localDay(halfPastMidnight)).toBe("2026-12-22");
  });

  test("late in the evening west of UTC stays on that day", () => {
    process.env.TZ = "America/Los_Angeles";
    const lateEvening = new Date(2026, 11, 22, 23, 30);
    expect(lateEvening.toISOString().slice(0, 10)).toBe("2026-12-23");
    expect(localDay(lateEvening)).toBe("2026-12-22");
  });
});
