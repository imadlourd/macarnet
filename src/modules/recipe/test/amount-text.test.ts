import { describe, expect, test } from "bun:test";

import type { UnitId } from "@/modules/lang";
import { type Ingredient, ingredientAmount } from "@/modules/recipe";

const ing = (value: number | null, unit: UnitId | null): Ingredient => ({
  id: "i",
  name: "x",
  amount: value === null ? null : { kind: "exact", value },
  unit,
  note: null,
  raw: "x",
});

describe("ingredientAmount", () => {
  test("4 to 6 servings scales 1½ tsp to 2¼ tsp", () => {
    expect(ingredientAmount(ing(1.5, "tsp"), 6 / 4, "metric")).toBe("2¼ tsp");
  });

  test("US shows cups for a metric volume", () => {
    expect(ingredientAmount(ing(250, "ml"), 1, "us")).toBe("1 cup");
  });

  test("no amount shows nothing, a count stays a count", () => {
    expect(ingredientAmount(ing(null, null), 2, "us")).toBe("");
    expect(ingredientAmount(ing(2, null), 1.5, "metric")).toBe("3");
  });
});
