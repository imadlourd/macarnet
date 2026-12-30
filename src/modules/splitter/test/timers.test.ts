import { describe, expect, test } from "bun:test";

import { lang } from "@/modules/lang";
import { findTimers } from "@/modules/splitter";

describe("findTimers", () => {
  test("reads a plain duration with its verb", () => {
    expect(findTimers("Simmer for 20 minutes.")).toEqual([{ label: "Simmer", seconds: 1200, text: "20 minutes" }]);
    expect(findTimers("Bake 1 hour")[0]).toMatchObject({ label: "Bake", seconds: 3600 });
  });

  test("uses the larger end of a range and keeps the original words", () => {
    expect(findTimers("Cook 10-15 min")[0]).toMatchObject({ seconds: 900, text: "10-15 min" });
    expect(findTimers("Cook 10 to 15 min")[0]).toMatchObject({ seconds: 900, text: "10 to 15 min" });
  });

  test("adds trailing minutes to hours", () => {
    expect(findTimers("Roast 1 h 30")[0]?.seconds).toBe(5400);
    expect(findTimers("Roast for 1 hr 30 mins")[0]?.seconds).toBe(5400);
    expect(findTimers("Roast for 1 hour 30 minutes")[0]).toMatchObject({ seconds: 5400, text: "1 hour 30 minutes" });
  });

  test("finds several timers in one step", () => {
    const found = findTimers("Rest 30 sec, then fry 2 min");
    expect(found).toHaveLength(2);
    expect(found[0]).toMatchObject({ label: "Rest", seconds: 30 });
    expect(found[1]).toMatchObject({ label: "Fry", seconds: 120 });
  });

  test("ignores things that are not durations", () => {
    expect(findTimers("Leave overnight")).toEqual([]);
    expect(findTimers("Add 2 cups of water")).toEqual([]);
    expect(findTimers("Add 2 stars of anise and 3 hot peppers")).toEqual([]);
    expect(findTimers("Bake 1 hour 2 eggs")[0]?.seconds).toBe(3600);
    expect(findTimers("Bake 1 hour 180C")).toEqual([{ label: "Bake", seconds: 3600, text: "1 hour" }]);
    expect(findTimers("Roast 1h30")[0]).toMatchObject({ seconds: 5400, text: "1h30" });
    expect(findTimers("Roast 1 h30")[0]?.seconds).toBe(5400);
    expect(findTimers("Cook the stew 20 min")[0]?.label).toBe("Cook");
    expect(findTimers("Bake 1 hour 30. Next")[0]?.seconds).toBe(5400);
    expect(findTimers("Roast 1 h 30")[0]?.seconds).toBe(5400);
    expect(findTimers("Boil 1 min 30")[0]).toMatchObject({ seconds: 60, text: "1 min" });
    expect(findTimers("Boil 5 min 10 min more")).toHaveLength(2);
  });

  test("labels by the nearest verb in the sentence", () => {
    expect(findTimers("Stir it for 5 minutes")[0]?.label).toBe("Stir");
    expect(findTimers("For 5 minutes, whisk")[0]?.label).toBe("Whisk");
    expect(findTimers("Boil. Leave it 5 minutes")[0]?.label).toBe(lang.ui.timer.defaultName);
    expect(findTimers("Leave it 5 minutes")[0]?.label).toBe(lang.ui.timer.defaultName);
  });
});
