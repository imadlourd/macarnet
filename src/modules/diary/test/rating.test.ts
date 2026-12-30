import { describe, expect, test } from "bun:test";

import { plateFills, plateStep, plateTap, showAs } from "@/modules/diary";

describe("showAs", () => {
  test("a fork up shows as 5 plates, a fork down as 1", () => {
    expect(showAs({ style: "fork", up: true }, "plates")).toEqual({ style: "plates", value: 5 });
    expect(showAs({ style: "fork", up: false }, "plates")).toEqual({ style: "plates", value: 1 });
  });

  test("3 plates or more shows as a fork up, less as a fork down", () => {
    expect(showAs({ style: "plates", value: 3 }, "fork")).toEqual({ style: "fork", up: true });
    expect(showAs({ style: "plates", value: 4.5 }, "fork")).toEqual({ style: "fork", up: true });
    expect(showAs({ style: "plates", value: 2.5 }, "fork")).toEqual({ style: "fork", up: false });
    expect(showAs({ style: "plates", value: 0.5 }, "fork")).toEqual({ style: "fork", up: false });
  });

  test("a rating already in that style is unchanged", () => {
    expect(showAs({ style: "plates", value: 3.5 }, "plates")).toEqual({ style: "plates", value: 3.5 });
    expect(showAs({ style: "fork", up: false }, "fork")).toEqual({ style: "fork", up: false });
  });
});

describe("plateFills", () => {
  test("whole plates full, a half step half, the rest empty", () => {
    expect(plateFills(3.5)).toEqual(["full", "full", "full", "half", "empty"]);
    expect(plateFills(5)).toEqual(["full", "full", "full", "full", "full"]);
    expect(plateFills(0)).toEqual(["empty", "empty", "empty", "empty", "empty"]);
    expect(plateFills(0.5)).toEqual(["half", "empty", "empty", "empty", "empty"]);
  });
});

describe("plateTap", () => {
  test("the right half picks the whole plate, the left half the half", () => {
    expect(plateTap(0, 2, "right")).toBe(3);
    expect(plateTap(0, 2, "left")).toBe(2.5);
  });

  test("tapping the whole plate already chosen makes it a half", () => {
    expect(plateTap(3, 2, "right")).toBe(2.5);
    expect(plateTap(1, 0, "right")).toBe(0.5);
  });
});

describe("plateStep", () => {
  test("moves by half a plate between a half and 5", () => {
    expect(plateStep(0, 1)).toBe(0.5);
    expect(plateStep(3, 1)).toBe(3.5);
    expect(plateStep(5, 1)).toBe(5);
    expect(plateStep(3, -1)).toBe(2.5);
    expect(plateStep(0.5, -1)).toBe(0.5);
  });
});
