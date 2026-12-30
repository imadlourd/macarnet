import { describe, expect, test } from "bun:test";

import { detectWave } from "@/utils/detect-wave";

const near = (t: number) => ({ near: true, t });
const far = (t: number) => ({ near: false, t });

describe("detectWave", () => {
  test("near then far within 1.5 s is one wave, timed at the far reading", () => {
    expect(detectWave([far(0), near(1000), far(1300)])).toEqual([1300]);
    expect(detectWave([near(0), far(1500)])).toEqual([1500]);
  });

  test("a cover longer than 1.5 s, like a pocket or a face-down phone, is not a wave", () => {
    expect(detectWave([near(0), far(1501)])).toEqual([]);
    expect(detectWave([near(0), far(60_000)])).toEqual([]);
  });

  test("a second wave within 1 s of the last one is ignored, and one after it counts", () => {
    expect(detectWave([near(0), far(200), near(500), far(700), near(1100), far(1300)])).toEqual([200, 1300]);
  });

  test("an ignored wave does not extend the quiet second", () => {
    expect(detectWave([near(0), far(200), near(600), far(800), near(1100), far(1250)])).toEqual([200, 1250]);
  });

  test("far readings alone, repeated nears or no readings are not waves", () => {
    expect(detectWave([])).toEqual([]);
    expect(detectWave([far(0), far(100)])).toEqual([]);
    expect(detectWave([near(0), near(2000), far(2400)])).toEqual([]);
  });
});
