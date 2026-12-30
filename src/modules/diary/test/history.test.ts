import { describe, expect, test } from "bun:test";

import { cookHistory, type CookEntry, dayLabel } from "@/modules/diary";

const entry = (id: string, recipeId: string, date: string, rating: CookEntry["rating"] = null): CookEntry => ({
  id,
  recipeId,
  title: "x",
  photo: null,
  date,
  rating,
  notes: "",
});

describe("cookHistory", () => {
  test("counts a recipe's entries and finds the last one and its rating", () => {
    const entries = [
      entry("1", "a", "2026-12-20", { style: "plates", value: 3 }),
      entry("2", "a", "2026-12-22", { style: "plates", value: 4.5 }),
      entry("3", "b", "2026-12-27"),
      entry("4", "a", "2026-12-21"),
    ];
    expect(cookHistory(entries, "a")).toEqual({
      count: 3,
      lastDate: "2026-12-22",
      rating: { style: "plates", value: 4.5 },
    });
  });

  test("the rating is the newest entry that has one", () => {
    const entries = [entry("1", "a", "2026-12-20", { style: "fork", up: true }), entry("2", "a", "2026-12-22")];
    expect(cookHistory(entries, "a").rating).toEqual({ style: "fork", up: true });
  });

  test("never cooked", () => {
    expect(cookHistory([], "a")).toEqual({ count: 0, lastDate: null, rating: null });
  });
});

describe("dayLabel", () => {
  test("today, yesterday, a weekday this week, then the date", () => {
    expect(dayLabel("2026-12-28", "2026-12-28")).toBe("today");
    expect(dayLabel("2026-12-27", "2026-12-28")).toBe("yesterday");
    expect(dayLabel("2026-12-22", "2026-12-28")).toBe("Tue");
    expect(dayLabel("2026-12-21", "2026-12-28")).toBe("21 Dec");
    expect(dayLabel("2025-03-02", "2026-12-28")).toBe("2 Mar 2025");
  });
});
