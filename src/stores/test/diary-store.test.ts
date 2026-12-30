import { beforeEach, describe, expect, test } from "bun:test";

import type { CookEntry } from "@/modules/diary";
import { diary$, diaryActions } from "@/stores/diary-store";
import { recipes$, recipesActions } from "@/stores/recipes-store";

const entry: CookEntry = {
  id: "e1",
  recipeId: "r1",
  title: "Pasta",
  photo: null,
  date: "2026-12-27",
  rating: { style: "fork", up: true },
  notes: "",
};

beforeEach(() => {
  diaryActions.reset();
});

describe("diaryActions", () => {
  test("addEntry, updateEntry and deleteEntry change one entry", () => {
    diaryActions.addEntry(entry);
    diaryActions.addEntry({ ...entry, id: "e2" });
    diaryActions.updateEntry({ ...entry, notes: "More salt", rating: { style: "plates", value: 4.5 } });
    expect(diary$.byId.get().e1).toMatchObject({ notes: "More salt", rating: { style: "plates", value: 4.5 } });

    diaryActions.deleteEntry("e1");
    expect(Object.keys(diary$.byId.get())).toEqual(["e2"]);
  });

  test("updating an entry that does not exist adds nothing", () => {
    diaryActions.updateEntry(entry);

    expect(diary$.byId.get()).toEqual({});
  });
});

describe("saveCook", () => {
  const recipe = {
    id: "r1",
    title: "Pasta",
    photo: null,
    source: { kind: "typed" as const },
    servings: null,
    prepMin: null,
    cookMin: null,
    totalMin: null,
    tags: [],
    ingredients: [],
    steps: [],
    nextTimeNote: "Less salt",
    createdAt: "2026-12-27T10:00:00.000Z",
  };

  beforeEach(() => {
    recipesActions.reset();
    recipesActions.saveRecipe(recipe);
  });

  test("adds the entry and leaves the recipe's note alone when it did not change", () => {
    diaryActions.saveCook({ entry, nextTimeNote: null });
    expect(diary$.byId.get().e1).toEqual(entry);
    expect(recipes$.byId.get().r1?.nextTimeNote).toBe("Less salt");
  });

  test("writes a changed Next-time note onto the recipe", () => {
    diaryActions.saveCook({ entry, nextTimeNote: "Lemon at the end" });
    expect(recipes$.byId.get().r1?.nextTimeNote).toBe("Lemon at the end");
    expect(recipes$.byId.get().r1?.title).toBe("Pasta");
  });

  test("a recipe deleted meanwhile still gets its entry, and is not brought back", () => {
    recipesActions.deleteRecipe("r1");
    diaryActions.saveCook({ entry, nextTimeNote: "Lemon" });
    expect(diary$.byId.get().e1).toEqual(entry);
    expect(recipes$.byId.get()).toEqual({});
  });
});
