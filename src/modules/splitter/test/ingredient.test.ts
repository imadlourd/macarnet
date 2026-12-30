import { describe, expect, test } from "bun:test";

import type { UnitId } from "@/modules/lang";
import type { Amount } from "@/modules/splitter";
import { ingredientScore, parseIngredient, parseQuantity } from "@/modules/splitter";

type Row = [string, Amount | null, UnitId | null, string, string | null];

const exact = (value: number): Amount => ({ kind: "exact", value });

const TABLE: Row[] = [
  ["2 tbsp olive oil", exact(2), "tbsp", "olive oil", null],
  ["125g/4½oz green olives", exact(125), "g", "green olives", null],
  ["200ml/7fl oz milk", exact(200), "ml", "milk", null],
  ["285g/10oz plain flour", exact(285), "g", "plain flour", null],
  ["285 g /10oz plain flour", exact(285), "g", "plain flour", null],
  ["85ml/3fl oz buttermilk", exact(85), "ml", "buttermilk", null],
  ["85 ml /3fl oz buttermilk", exact(85), "ml", "buttermilk", null],
  ["1.5kg/3lb 5oz chicken", exact(1.5), "kg", "chicken", null],
  ["100ml/3½fl oz olive oil", exact(100), "ml", "olive oil", null],
  ["1 1/2 cups flour", exact(1.5), "cup", "flour", null],
  ["1½ tsp ground ginger", exact(1.5), "tsp", "ground ginger", null],
  ["½ cup milk", exact(0.5), "cup", "milk", null],
  ["2-3 garlic cloves, crushed", { kind: "range", min: 2, max: 3 }, "clove", "garlic", "crushed"],
  ["2 to 3 carrots", { kind: "range", min: 2, max: 3 }, null, "carrots", null],
  ["400g chopped tomatoes", exact(400), "g", "chopped tomatoes", null],
  ["1 onion, finely chopped", exact(1), null, "onion", "finely chopped"],
  ["butter (softened), 100 g", exact(100), "g", "butter", "softened"],
  ["a pinch of salt", exact(1), "pinch", "salt", null],
  ["half a lemon", exact(0.5), null, "lemon", null],
  ["Salt and pepper to taste", null, null, "Salt and pepper to taste", null],
  ["- 3 eggs", exact(3), null, "eggs", null],
  ["2. 200 ml water", exact(200), "ml", "water", null],
  ["1 T butter", exact(1), "tbsp", "butter", null],
  ["2 t salt", exact(2), "tsp", "salt", null],
  ["1 c flour", exact(1), "cup", "flour", null],
  ["2 cans chickpeas", exact(2), "can", "chickpeas", null],
  ["You can add chili", null, null, "You can add chili", null],
  ["• 2 large eggs", exact(2), null, "large eggs", null],
  ["1 cup (240 ml) milk", exact(1), "cup", "milk", "240 ml"],
  ["a dozen eggs", exact(12), null, "eggs", null],
  ["3 tsp. sugar", exact(3), "tsp", "sugar", null],
  ["1-1/2 cups flour", exact(1.5), "cup", "flour", null],
  ["½-1 tsp chili", { kind: "range", min: 0.5, max: 1 }, "tsp", "chili", null],
  ["10-12 oz pasta", { kind: "range", min: 10, max: 12 }, "oz", "pasta", null],
  ["1,000 g sugar", exact(1000), "g", "sugar", null],
];

describe("parseIngredient", () => {
  test.each(TABLE)("%s", (input, ...expected) => {
    const [amount, unit, name, note] = expected;
    expect(parseIngredient(input)).toEqual({ amount, unit, name, note, raw: input });
  });

  test("a capital C after a number is not a cup", () => {
    expect(parseIngredient("Bake at 180 C").unit).not.toBe("cup");
  });

  test("keeps the original line as raw", () => {
    expect(parseIngredient("  - 3 eggs  ").raw).toBe("  - 3 eggs  ");
  });

  test("a bare number keeps its name", () => {
    expect(parseIngredient("2 cups").name).toBe("2 cups");
  });
});

describe("parseQuantity", () => {
  test("returns the amount and the rest", () => {
    expect(parseQuantity("1 1/2 cups flour")).toEqual({ amount: exact(1.5), rest: "cups flour" });
  });
  test("reads ranges", () => {
    expect(parseQuantity("2 - 3 apples")).toEqual({ amount: { kind: "range", min: 2, max: 3 }, rest: "apples" });
  });
  test("reads number words only as whole words", () => {
    expect(parseQuantity("one egg")?.amount).toEqual(exact(1));
    expect(parseQuantity("Half-and-half")).toBeNull();
    expect(parseQuantity("onion")).toBeNull();
  });
  test("returns null when there is no quantity", () => {
    expect(parseQuantity("flour")).toBeNull();
    expect(parseQuantity("")).toBeNull();
  });
});

describe("ingredientScore", () => {
  test("an ingredient line scores high", () => {
    expect(ingredientScore("2 tbsp olive oil")).toBeGreaterThan(0.7);
  });
  test("a step scores low", () => {
    expect(ingredientScore("Fry the onion until soft.")).toBeLessThan(0.3);
  });
  test("stays within 0..1", () => {
    for (const [line] of TABLE) {
      const score = ingredientScore(line);
      expect(score).toBeGreaterThanOrEqual(0);
      expect(score).toBeLessThanOrEqual(1);
    }
  });
});
