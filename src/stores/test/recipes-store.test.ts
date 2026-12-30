import { beforeEach, describe, expect, test } from "bun:test";

import { deletePhotoIfUnused } from "@/lib/photos";
import type { CookEntry } from "@/modules/diary";
import { draftToRecipe, type Recipe } from "@/modules/recipe";
import type { ShopItem } from "@/modules/shopping";
import { diary$, diaryActions } from "@/stores/diary-store";
import { recipes$, recipesActions } from "@/stores/recipes-store";
import { shopping$ } from "@/stores/shopping-store";
import { deletedFiles } from "@/test/deleted-files";

const PHOTO = "file:///data/document/photos/a.jpg";

const recipe: Recipe = {
  ...draftToRecipe(
    {
      title: "Pasta",
      rows: [],
      servings: null,
      prepMin: null,
      cookMin: null,
      totalMin: null,
      tags: [],
      imageUrl: null,
      source: { kind: "typed" },
    },
    "r1",
    "2026-12-27T10:00:00.000Z"
  ),
  photo: PHOTO,
};

const entry: CookEntry = {
  id: "e1",
  recipeId: "r1",
  title: "Pasta",
  photo: PHOTO,
  date: "2026-12-27",
  rating: null,
  notes: "",
};

const item: ShopItem = {
  id: "s1",
  name: "tomatoes",
  amount: null,
  unit: null,
  section: "produce",
  checked: false,
  fromRecipes: ["r1"],
};

beforeEach(() => {
  recipesActions.reset();
  diaryActions.reset();
  shopping$.items.set({});
  deletedFiles.length = 0;
});

describe("recipes", () => {
  test("saveRecipe adds a recipe and saving again replaces it", () => {
    recipesActions.saveRecipe(recipe);
    recipesActions.saveRecipe({ ...recipe, title: "Better pasta" });

    expect(Object.keys(recipes$.byId.get())).toEqual(["r1"]);
    expect(recipes$.byId.get().r1?.title).toBe("Better pasta");
  });

  test("deleteRecipe keeps the diary entries and shopping items that came from it", () => {
    recipesActions.saveRecipe(recipe);
    diaryActions.addEntry(entry);
    shopping$.items.assign({ s1: item });

    recipesActions.deleteRecipe("r1");

    expect(recipes$.byId.get()).toEqual({});
    expect(diary$.byId.get().e1).toMatchObject({ title: "Pasta", photo: PHOTO });
    expect(shopping$.items.get().s1).toMatchObject({ name: "tomatoes" });
  });
});

describe("deletePhotoIfUnused", () => {
  test("keeps a photo that a diary entry still uses", () => {
    recipesActions.saveRecipe(recipe);
    diaryActions.addEntry(entry);
    recipesActions.deleteRecipe("r1");

    deletePhotoIfUnused(PHOTO);

    expect(deletedFiles).toEqual([]);
  });

  test("keeps a photo that a recipe still uses", () => {
    recipesActions.saveRecipe(recipe);

    deletePhotoIfUnused(PHOTO);

    expect(deletedFiles).toEqual([]);
  });

  test("deletes a photo nothing uses", () => {
    deletePhotoIfUnused(PHOTO);

    expect(deletedFiles).toEqual([PHOTO]);
  });
});

describe("setTags", () => {
  test("replaces a recipe's tags and ignores a missing recipe", () => {
    recipesActions.saveRecipe({ ...recipe, photo: null });
    recipesActions.setTags("r1", ["Dinner"]);
    recipesActions.setTags("nope", ["Sweet"]);
    expect(recipes$.byId.peek().r1?.tags).toEqual(["Dinner"]);
    expect(recipes$.byId.peek().nope).toBeUndefined();
  });
});
