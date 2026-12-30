import { describe, expect, test } from "bun:test";

import type { UnitId } from "@/modules/lang";
import { type Ingredient, type Step, stepParts } from "@/modules/recipe";
import { parseIngredient } from "@/modules/splitter";

const ing = (name: string, value: number | null, unit: UnitId | null = null, id = name): Ingredient => ({
  id,
  name,
  amount: value === null ? null : { kind: "exact", value },
  unit,
  note: null,
  raw: name,
});
const step = (text: string): Step => ({ id: "s", text, timers: [] });

describe("stepParts", () => {
  test("puts scaled amounts into the step text", () => {
    const parts = stepParts(step("Add the onions and ginger"), [ing("onions", 2), ing("ginger", 1.5, "tsp")], 1, "us");
    expect(parts).toEqual([
      { text: "Add the " },
      { text: "2 onions", amount: "2 onions" },
      { text: " and " },
      { text: "1½ tsp ginger", amount: "1½ tsp ginger" },
    ]);
  });

  test("scales and converts", () => {
    const parts = stepParts(step("Pour in the milk."), [ing("milk", 1, "cup")], 2, "metric");
    expect(parts).toEqual([{ text: "Pour in the " }, { text: "475 ml milk", amount: "475 ml milk" }, { text: "." }]);
  });

  test("ignores names not in the step, and oil does not match boil", () => {
    const parts = stepParts(step("Boil the pasta"), [ing("oil", 2, "tbsp"), ing("salt", 1)], 1, "us");
    expect(parts).toEqual([{ text: "Boil the pasta" }]);
  });

  test("head noun, longest match wins, once per ingredient", () => {
    const parts = stepParts(
      step("Heat the oil, then add more oil and the olive oil"),
      [ing("olive oil", 2, "tbsp"), ing("oil", 1, "tbsp", "plain")],
      1,
      "us"
    );
    const amounts = parts.filter(p => "amount" in p).map(p => p.text);
    expect(amounts).toEqual(["1 tbsp oil", "2 tbsp olive oil"]);
  });

  test("head noun matches a longer ingredient name", () => {
    const parts = stepParts(step("Stir in the tomatoes"), [ing("cherry tomatoes", 200, "g")], 1, "metric");
    expect(parts[1]).toEqual({ text: "200 g tomatoes", amount: "200 g tomatoes" });
  });

  test("ingredients without an amount stay plain", () => {
    expect(stepParts(step("Season with salt"), [ing("salt", null)], 1, "us")).toEqual([{ text: "Season with salt" }]);
  });

  test("a full-name match beats a head-noun match", () => {
    const list = [ing("olive oil", 2, "tbsp"), ing("oil", 1, "tsp", "plain")];
    expect(stepParts(step("Add oil"), list, 1, "us")[1]).toEqual({ text: "1 tsp oil", amount: "1 tsp oil" });
    expect(stepParts(step("Add the olive oil"), list, 1, "us")[1]).toEqual({
      text: "2 tbsp olive oil",
      amount: "2 tbsp olive oil",
    });
  });

  test("punctuation and bracketed notes in the name do not block a match", () => {
    const list = [ing("salt (kosher)", 1, "tsp")];
    expect(stepParts(step("Add salt"), list, 1, "us")[1]).toEqual({ text: "1 tsp salt", amount: "1 tsp salt" });
    expect(stepParts(step("Add kosher salt"), list, 1, "us")[1]).toEqual({ text: "1 tsp salt", amount: "1 tsp salt" });
  });

  test("metric keeps spoons in steps", () => {
    const parts = stepParts(step("Add the ginger"), [ing("ginger", 1, "tsp")], 1, "metric");
    expect(parts[1]).toEqual({ text: "1 tsp ginger", amount: "1 tsp ginger" });
  });

  test("BBC dual amounts read cleanly in a step", () => {
    const olives = { ...parseIngredient("125g/4½oz green olives"), id: "o" };
    const oil = { ...parseIngredient("100ml/3½fl oz olive oil"), id: "l" };
    const parts = stepParts(step("Heat the olive oil, then add the olives."), [olives, oil], 1, "metric");
    expect(parts).toEqual([
      { text: "Heat the " },
      { text: "100 ml olive oil", amount: "100 ml olive oil" },
      { text: ", then add the " },
      { text: "125 g olives", amount: "125 g olives" },
      { text: "." },
    ]);
  });
});
