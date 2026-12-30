import { describe, expect, test } from "bun:test";

import { formatAmount, scaleAmount } from "@/modules/recipe";
import type { Amount } from "@/modules/splitter";

const exact = (value: number): Amount => ({ kind: "exact", value });
const range = (min: number, max: number): Amount => ({ kind: "range", min, max });
const show = (a: Amount, f: number, unit: Parameters<typeof formatAmount>[1]) => formatAmount(scaleAmount(a, f), unit);

describe("scaleAmount", () => {
  test("scales exact values and both ends of a range", () => {
    expect(scaleAmount(exact(2), 1.5)).toEqual(exact(3));
    expect(scaleAmount(range(2, 3), 2)).toEqual(range(4, 6));
  });

  test("treats 0, negative, NaN and Infinity factors as 1", () => {
    for (const f of [0, -2, Number.NaN, Number.POSITIVE_INFINITY]) {
      expect(scaleAmount(exact(2), f)).toEqual(exact(2));
    }
  });
});

describe("formatAmount", () => {
  test("spoons round to friendly fractions", () => {
    expect(show(exact(1.5), 1.5, "tsp")).toBe("2¼ tsp");
    expect(show(exact(1 / 3), 2, "tsp")).toBe("⅔ tsp");
    expect(show(exact(0.5), 3, "cup")).toBe("1½ cups");
    expect(show(exact(1), 1, "cup")).toBe("1 cup");
    expect(show(exact(0.05), 1, "tsp")).toBe("¼ tsp");
  });

  test("grams and ml", () => {
    expect(formatAmount(exact(13.4), "g")).toBe("13 g");
    expect(formatAmount(exact(347), "g")).toBe("345 g");
    expect(formatAmount(exact(1640), "g")).toBe("1.6 kg");
    expect(formatAmount(exact(1000), "ml")).toBe("1 l");
    expect(formatAmount(exact(473.176), "ml")).toBe("475 ml");
    expect(formatAmount(exact(0.2), "g")).toBe("1 g");
  });

  test("pieces round to whole or halves", () => {
    expect(show(exact(2), 0.37, null)).toBe("½");
    expect(show(exact(3), 1.5, null)).toBe("4½");
    expect(show(exact(1), 0.1, null)).toBe("½");
    expect(show(exact(3), 1, "clove")).toBe("3 cloves");
    expect(show(exact(1), 1, "can")).toBe("1 can");
  });

  test("ranges", () => {
    expect(show(range(2, 3), 1.5, null)).toBe("3–4½");
    expect(formatAmount(range(1.01, 1.02), "cup")).toBe("1 cup");
    expect(formatAmount(range(2, 3), "tbsp")).toBe("2–3 tbsp");
  });

  test("missing amount", () => {
    expect(formatAmount(exact(0), null)).toBe("");
  });
});
