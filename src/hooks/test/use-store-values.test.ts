import { beforeEach, describe, expect, test } from "bun:test";

import { readRatingKey, readRecipe, readRecipes } from "@/hooks/use-store-values";
import type { Recipe } from "@/modules/recipe";
import { diaryActions } from "@/stores/diary-store";
import { recipes$, recipesActions } from "@/stores/recipes-store";
import { settingsActions } from "@/stores/settings-store";

const recipe = (): Recipe => ({
  id: "r1",
  title: "Pasta",
  photo: null,
  source: { kind: "typed" },
  servings: null,
  prepMin: null,
  cookMin: null,
  totalMin: null,
  tags: ["dinner"],
  ingredients: [
    { title: null, items: [{ id: "i1", amount: null, unit: null, name: "salt", note: null, raw: "salt" }] },
  ],
  steps: [],
  nextTimeNote: "",
  createdAt: "2026-12-27T10:00:00.000Z",
});

beforeEach(() => {
  recipesActions.reset();
  recipesActions.saveRecipe(recipe());
});

describe("store reads", () => {
  test("a nested change after reading shows up as a new nested reference, and the old read is untouched", () => {
    const before = readRecipe("r1");
    const listBefore = readRecipes();

    recipes$.byId.r1?.ingredients[0]?.items[0]?.name.set("sea salt");
    recipes$.byId.r1?.tags.push("quick");

    const after = readRecipe("r1");
    expect(after?.ingredients[0]?.items[0]).not.toBe(before?.ingredients[0]?.items[0]);
    expect(after?.ingredients[0]?.items[0]?.name).toBe("sea salt");
    expect(after?.tags).not.toBe(before?.tags);
    expect(before?.ingredients[0]?.items[0]?.name).toBe("salt");
    expect(before?.tags).toEqual(["dinner"]);
    expect(listBefore[0]?.tags).toEqual(["dinner"]);
  });

  test("two reads never share a nested object with each other or with the store", () => {
    const a = readRecipe("r1");
    const b = readRecipe("r1");

    expect(a?.ingredients[0]?.items[0]).not.toBe(b?.ingredients[0]?.items[0]);
    expect(a?.ingredients[0]?.items[0]).not.toBe(recipes$.byId.peek().r1?.ingredients[0]?.items[0]);
  });
});

describe("readRatingKey", () => {
  test("the newest rated entry of that recipe, as a short key in the Settings style", () => {
    diaryActions.reset();
    expect(readRatingKey("r1")).toBe("");
    const base = { recipeId: "r1", title: "Pasta", photo: null, notes: "" };
    diaryActions.addEntry({ ...base, id: "e1", date: "2026-12-20", rating: { style: "plates", value: 3 } });
    diaryActions.addEntry({ ...base, id: "e2", date: "2026-12-22", rating: { style: "plates", value: 4.5 } });
    diaryActions.addEntry({
      ...base,
      id: "e3",
      recipeId: "r2",
      date: "2026-12-27",
      rating: { style: "fork", up: true },
    });
    settingsActions.setRatingStyle("plates");
    expect(readRatingKey("r1")).toBe("4.5");
    expect(readRatingKey("r2")).toBe("5");
    settingsActions.setRatingStyle("fork");
    expect(readRatingKey("r1")).toBe("liked");
    expect(readRatingKey("r2")).toBe("liked");
  });
});
