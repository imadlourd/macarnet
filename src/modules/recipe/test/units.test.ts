import { describe, expect, test } from "bun:test";

import { convertUnit, formatAmount } from "@/modules/recipe";
import type { Amount } from "@/modules/splitter";

const exact = (value: number): Amount => ({ kind: "exact", value });
const text = (r: ReturnType<typeof convertUnit>) => formatAmount(r.amount, r.unit);

describe("convertUnit", () => {
  test("us to metric", () => {
    expect(text(convertUnit(exact(2), "cup", "metric"))).toBe("475 ml");
    expect(convertUnit(exact(2), "cup", "metric").unit).toBe("ml");
    expect(text(convertUnit(exact(8), "oz", "metric"))).toBe("225 g");
  });

  test("metric to us", () => {
    expect(text(convertUnit(exact(500), "g", "us"))).toBe("1.1 lb");
    expect(text(convertUnit(exact(100), "g", "us"))).toBe("3.5 oz");
    expect(text(convertUnit(exact(250), "ml", "us"))).toBe("1 cup");
    expect(text(convertUnit(exact(30), "ml", "us"))).toBe("2 tbsp");
    expect(text(convertUnit(exact(2.5), "ml", "us"))).toBe("½ tsp");
  });

  test("an amount too small to show in ounces stays metric", () => {
    expect(convertUnit(exact(0.5), "g", "us")).toEqual({ amount: exact(0.5), unit: "g" });
    expect(text(convertUnit(exact(0.5), "g", "us"))).toBe("1 g");
    expect(text(convertUnit(exact(5), "g", "us"))).toBe("0.2 oz");
  });

  test("ranges convert both ends", () => {
    expect(text(convertUnit({ kind: "range", min: 1, max: 2 }, "cup", "metric"))).toBe("235–475 ml");
  });

  test("metric keeps spoons, only cups and fluid ounces become ml", () => {
    expect(convertUnit(exact(3), "tsp", "metric")).toEqual({ amount: exact(3), unit: "tsp" });
    expect(convertUnit(exact(1), "tbsp", "metric")).toEqual({ amount: exact(1), unit: "tbsp" });
    expect(text(convertUnit(exact(2), "floz", "metric"))).toBe("60 ml");
  });

  test("same system, count and other units stay put", () => {
    expect(convertUnit(exact(2), "g", "metric")).toEqual({ amount: exact(2), unit: "g" });
    expect(convertUnit(exact(2), "cup", "us")).toEqual({ amount: exact(2), unit: "cup" });
    expect(convertUnit(exact(1), "pinch", "us")).toEqual({ amount: exact(1), unit: "pinch" });
    expect(convertUnit(exact(2), "clove", "metric")).toEqual({ amount: exact(2), unit: "clove" });
  });
});
