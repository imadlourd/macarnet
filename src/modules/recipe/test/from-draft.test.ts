import { describe, expect, test } from "bun:test";

import { draftToRecipe, recipeToRows } from "@/modules/recipe";
import type { Draft, DraftRow } from "@/modules/splitter";

const row = (id: string, kind: DraftRow["kind"], text: string): DraftRow => ({ id, kind, text, pinned: false });

const draft = (rows: DraftRow[]): Draft => ({
  title: "Pasta",
  rows,
  servings: 2,
  prepMin: 5,
  cookMin: 20,
  totalMin: 25,
  tags: ["dinner"],
  imageUrl: null,
  source: { kind: "typed" },
});

const NOW = "2026-12-27T10:00:00.000Z";

const sauceDraft = draft([
  row("r1", "section", "For the sauce"),
  row("r2", "ingredient", "2 tbsp olive oil"),
  row("r3", "ingredient", "400 g tomatoes"),
  row("r4", "unsure", "Subscribe to my channel"),
  row("r5", "step", "Heat the oil."),
  row("r6", "step", "Simmer for 20 minutes."),
]);

describe("draftToRecipe", () => {
  test("a section row titles the ingredients after it, and unsure rows vanish", () => {
    const recipe = draftToRecipe(sauceDraft, "id1", NOW);

    expect(recipe.ingredients).toHaveLength(1);
    expect(recipe.ingredients[0]?.title).toBe("For the sauce");
    expect(recipe.ingredients[0]?.items.map(item => item.id)).toEqual(["r2", "r3"]);
    expect(recipe.ingredients[0]?.items[1]).toMatchObject({ name: "tomatoes", raw: "400 g tomatoes" });
    expect(JSON.stringify(recipe)).not.toContain("Subscribe");
  });

  test("steps carry their timers and keep the row id", () => {
    const recipe = draftToRecipe(sauceDraft, "id1", NOW);
    const steps = recipe.steps[0]?.items ?? [];

    expect(recipe.steps[0]?.title).toBeNull();
    expect(steps[0]).toMatchObject({ id: "r5", timers: [] });
    expect(steps[1]?.timers).toEqual([{ label: "Simmer", seconds: 1200, text: "20 minutes" }]);
  });

  test("copies the metadata and starts without a photo or note", () => {
    expect(draftToRecipe(sauceDraft, "id1", NOW)).toMatchObject({
      id: "id1",
      title: "Pasta",
      photo: null,
      servings: 2,
      totalMin: 25,
      tags: ["dinner"],
      nextTimeNote: "",
      createdAt: NOW,
    });
  });

  test("a section before steps titles the steps, not the ingredients", () => {
    const recipe = draftToRecipe(
      draft([row("a", "ingredient", "1 egg"), row("b", "section", "Method"), row("c", "step", "Crack it.")]),
      "id2",
      NOW
    );

    expect(recipe.ingredients[0]?.title).toBeNull();
    expect(recipe.steps[0]?.title).toBe("Method");
  });

  test("each section row starts a new section", () => {
    const recipe = draftToRecipe(
      draft([
        row("a", "ingredient", "1 egg"),
        row("b", "section", "Topping"),
        row("c", "ingredient", "1 onion"),
        row("d", "ingredient", "2 leeks"),
      ]),
      "id3",
      NOW
    );

    expect(recipe.ingredients.map(section => [section.title, section.items.length])).toEqual([
      [null, 1],
      ["Topping", 2],
    ]);
  });
});

describe("recipeToRows", () => {
  test("round-trips kinds and text, all pinned", () => {
    const source = draft([
      row("r1", "section", "For the sauce"),
      row("r2", "ingredient", "2 tbsp olive oil"),
      row("r3", "ingredient", "400 g tomatoes"),
      row("r5", "step", "Heat the oil."),
      row("r6", "step", "Simmer for 20 minutes."),
    ]);
    const rows = recipeToRows(draftToRecipe(source, "id1", NOW));

    expect(rows.map(r => [r.kind, r.text])).toEqual(source.rows.map(r => [r.kind, r.text]));
    expect(rows.every(r => r.pinned)).toBe(true);
    expect(new Set(rows.map(r => r.id)).size).toBe(rows.length);
  });
});
