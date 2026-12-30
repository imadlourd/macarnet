import { describe, expect, test } from "bun:test";

import {
  chipList,
  filterRecipes,
  matchesSearch,
  parseTags,
  type Ingredient,
  type Recipe,
  servingsFactor,
  tileIndex,
} from "@/modules/recipe";

const ing = (name: string): Ingredient => ({ id: name, name, amount: null, unit: null, note: null, raw: name });

const recipe = (id: string, title: string, extra: Partial<Recipe> = {}): Recipe => ({
  id,
  title,
  photo: null,
  source: { kind: "typed" },
  servings: null,
  prepMin: null,
  cookMin: null,
  totalMin: null,
  tags: [],
  ingredients: [],
  steps: [],
  nextTimeNote: "",
  createdAt: "2026-12-27T10:00:00.000Z",
  ...extra,
});

const tagine = recipe("a", "Chicken tagine with olives", {
  totalMin: 70,
  tags: ["Dinner"],
  ingredients: [{ title: null, items: [ing("chicken thighs"), ing("ginger")] }],
});
const crepes = recipe("b", "Crêpes Suzette", { totalMin: 25, tags: ["Sweet", "Dinner"] });
const soup = recipe("c", "Pea soup", { totalMin: 30, ingredients: [{ title: "Soup", items: [ing("jalapeño")] }] });
const all = [tagine, crepes, soup];

describe("matchesSearch", () => {
  test("an empty query matches everything", () => {
    expect(matchesSearch(tagine, "  ")).toBe(true);
  });

  test("matches the title and ingredient names, ignoring case", () => {
    expect(matchesSearch(tagine, "TAGINE")).toBe(true);
    expect(matchesSearch(tagine, "ginger")).toBe(true);
    expect(matchesSearch(crepes, "ginger")).toBe(false);
  });

  test("ignores accents on either side", () => {
    expect(matchesSearch(crepes, "crepes")).toBe(true);
    expect(matchesSearch(soup, "jalapeno")).toBe(true);
    expect(matchesSearch(soup, "péa")).toBe(true);
  });

  test("every word must match somewhere", () => {
    expect(matchesSearch(tagine, "chicken ginger")).toBe(true);
    expect(matchesSearch(tagine, "chicken lemon")).toBe(false);
  });
});

describe("chipList", () => {
  test("All with the count, Quick, then each tag once, sorted", () => {
    expect(chipList(all)).toEqual([
      { id: "all", label: "All 3" },
      { id: "quick", label: "Quick" },
      { id: "tag:Dinner", label: "Dinner" },
      { id: "tag:Sweet", label: "Sweet" },
    ]);
  });
});

describe("filterRecipes", () => {
  test("Quick keeps recipes of 30 minutes or less", () => {
    expect(filterRecipes(all, "", "quick").map(r => r.id)).toEqual(["b", "c"]);
  });

  test("a tag chip keeps recipes with that tag, and the search applies too", () => {
    expect(filterRecipes(all, "", "tag:Dinner").map(r => r.id)).toEqual(["a", "b"]);
    expect(filterRecipes(all, "olives", "tag:Dinner").map(r => r.id)).toEqual(["a"]);
  });

  test("newest first", () => {
    const newer = recipe("d", "Toast", { createdAt: "2026-12-28T10:00:00.000Z" });
    expect(filterRecipes([...all, newer], "", "all").map(r => r.id)).toEqual(["d", "a", "b", "c"]);
  });
});

describe("tileIndex", () => {
  test("is the same for the same id and stays in range", () => {
    expect(tileIndex("abc", 5)).toBe(tileIndex("abc", 5));
    for (const id of ["a", "b", "zz", "r1", "long-id-here"]) {
      const i = tileIndex(id, 5);
      expect(i >= 0 && i < 5 && Number.isInteger(i)).toBe(true);
    }
  });

  test("spreads different ids over the colours", () => {
    const seen = new Set(["a", "b", "c", "d", "e", "f", "g", "h"].map(id => tileIndex(id, 5)));
    expect(seen.size).toBeGreaterThan(2);
  });
});

describe("servingsFactor", () => {
  test("is chosen over the recipe's servings", () => {
    expect(servingsFactor(4, 6)).toBe(1.5);
    expect(servingsFactor(4, 4)).toBe(1);
  });

  test("with no servings the stepper is the factor itself", () => {
    expect(servingsFactor(null, 2)).toBe(2);
  });
});

describe("parseTags", () => {
  test("splits on commas, trims, drops blanks and repeats ignoring case", () => {
    expect(parseTags(" Dinner, sweet ,, dinner,Quick lunch ")).toEqual(["Dinner", "sweet", "Quick lunch"]);
    expect(parseTags("   ")).toEqual([]);
  });
});
