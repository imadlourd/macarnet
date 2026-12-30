// what: what the Diary card's Save writes: a Cook entry, and the recipe's Next-time note only when it changed.
import type { CookEntry, Rating } from "./types";

export interface CookForm {
  date: string;
  rating: Rating | null;
  notes: string;
  nextTimeNote: string;
}

interface CookedRecipe {
  id: string;
  title: string;
  photo: string | null;
  nextTimeNote: string;
}

export interface CookSave {
  entry: CookEntry;
  nextTimeNote: string | null;
}

// why: the entry copies the name and photo, so a recipe deleted later still shows in the Diary.
export const planCookSave = (recipe: CookedRecipe, form: CookForm, id: string): CookSave => {
  const note = form.nextTimeNote.trim();
  return {
    entry: {
      id,
      recipeId: recipe.id,
      title: recipe.title,
      photo: recipe.photo,
      date: form.date,
      rating: form.rating,
      notes: form.notes.trim(),
    },
    nextTimeNote: note === recipe.nextTimeNote.trim() ? null : note,
  };
};
