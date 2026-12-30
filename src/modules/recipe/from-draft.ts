// what: turns a checked Draft into a saved Recipe, and a saved Recipe back into rows to edit.
import { findTimers, parseIngredient, type Draft, type DraftRow } from "@/modules/splitter";

import type { Ingredient, Recipe, Section, Step } from "./types";

const addTo = <T>(sections: Section<T>[], title: string | null, item: T) => {
  const last = sections[sections.length - 1];
  if (title === null && last !== undefined) last.items.push(item);
  else sections.push({ title, items: [item] });
};

export const draftToRecipe = (draft: Draft, id: string, now: string): Recipe => {
  const ingredients: Section<Ingredient>[] = [];
  const steps: Section<Step>[] = [];
  // why: a section row names the next ingredient or step row, whichever list that one belongs to.
  let pendingTitle: string | null = null;
  for (const row of draft.rows) {
    if (row.kind === "unsure") continue;
    if (row.kind === "section") {
      pendingTitle = row.text;
      continue;
    }
    if (row.kind === "ingredient") addTo(ingredients, pendingTitle, { ...parseIngredient(row.text), id: row.id });
    else addTo(steps, pendingTitle, { id: row.id, text: row.text, timers: findTimers(row.text) });
    pendingTitle = null;
  }
  return {
    id,
    title: draft.title,
    photo: null,
    source: draft.source,
    servings: draft.servings,
    prepMin: draft.prepMin,
    cookMin: draft.cookMin,
    totalMin: draft.totalMin,
    tags: draft.tags,
    ingredients,
    steps,
    nextTimeNote: "",
    createdAt: now,
  };
};

const rowsOf = <T extends { id: string }>(
  sections: Section<T>[],
  kind: "ingredient" | "step",
  textOf: (item: T) => string
): DraftRow[] =>
  sections.flatMap(section => [
    ...(section.title === null
      ? []
      : [
          {
            id: `section-${kind}-${section.items[0]?.id}`,
            kind: "section" as const,
            text: section.title,
            pinned: true,
          },
        ]),
    ...section.items.map(item => ({ id: item.id, kind, text: textOf(item), pinned: true })),
  ]);

export const recipeToRows = (recipe: Recipe): DraftRow[] => [
  ...rowsOf(recipe.ingredients, "ingredient", item => item.raw),
  ...rowsOf(recipe.steps, "step", item => item.text),
];
