import { describe, expect, test } from "bun:test";

import type { ShopItem } from "@/modules/shopping";
import { mergeInto } from "@/modules/shopping/merge";

type Add = Parameters<typeof mergeInto>[1][number];

const line = (name: string, value: number | null, unit: Add["unit"], recipe: string): Add => ({
  name,
  amount: value === null ? null : { kind: "exact", value },
  unit,
  fromRecipes: [recipe],
});

const merged = (adds: Add[], start: ShopItem[] = []) => mergeInto(start, adds, {});

describe("mergeInto", () => {
  test("adds the same mass of one name into one line with both recipes", () => {
    const out = merged([line("butter", 200, "g", "r1"), line("butter", 150, "g", "r2")]);

    expect(out).toHaveLength(1);
    expect(out[0]).toMatchObject({
      name: "butter",
      amount: { kind: "exact", value: 350 },
      unit: "g",
      section: "dairy",
      checked: false,
      fromRecipes: ["r1", "r2"],
    });
  });

  test("a cup and millilitres of milk become one line in ml", () => {
    const out = merged([line("milk", 1, "cup", "r1"), line("milk", 200, "ml", "r2")]);

    expect(out).toHaveLength(1);
    expect(out[0]?.unit).toBe("ml");
    expect(out[0]?.amount).toEqual({ kind: "exact", value: 236.588 + 200 });
  });

  test("plural and singular names with no unit add up", () => {
    const out = merged([line("onions", 2, null, "r1"), line("onion", 1, null, "r2")]);

    expect(out).toHaveLength(1);
    expect(out[0]?.amount).toEqual({ kind: "exact", value: 3 });
  });

  test("a mass and a volume of one name stay two lines", () => {
    const out = merged([line("flour", 100, "g", "r1"), line("flour", 1, "cup", "r2")]);

    expect(out).toHaveLength(2);
  });

  test("two different count units stay apart", () => {
    expect(merged([line("garlic", 2, "clove", "r1"), line("garlic", 1, "piece", "r2")])).toHaveLength(2);
  });

  test("a checked line is not added to; a new line starts", () => {
    const first = merged([line("butter", 200, "g", "r1")]);
    const checked = first.map(item => Object.assign({}, item, { checked: true }));

    const out = merged([line("butter", 100, "g", "r2")], checked);

    expect(out).toHaveLength(2);
    expect(out[1]?.amount).toEqual({ kind: "exact", value: 100 });
  });

  test("ranges add end to end", () => {
    const out = merged([
      { name: "milk", amount: { kind: "range", min: 1, max: 2 }, unit: "cup", fromRecipes: ["r1"] },
      line("milk", 1, "cup", "r2"),
    ]);

    expect(out[0]?.amount).toEqual({ kind: "range", min: 2, max: 3 });
  });

  test("lines with no amount merge by name; one recipe is listed once", () => {
    const out = merged([line("salt", null, null, "r1"), line("Salt", null, null, "r1")]);

    expect(out).toHaveLength(1);
    expect(out[0]?.fromRecipes).toEqual(["r1"]);
  });

  test("a learned section places a new line", () => {
    const out = mergeInto([], [line("sumac", 1, "tsp", "r1")], { sumac: "spices" });

    expect(out[0]?.section).toBe("spices");
  });

  test("does not change the items it is given", () => {
    const start = merged([line("butter", 200, "g", "r1")]);
    const before = JSON.stringify(start);

    merged([line("butter", 50, "g", "r2")], start);

    expect(JSON.stringify(start)).toBe(before);
  });
});
