// what: the saved recipes, by id.
import { observable } from "@legendapp/state";

import { persist } from "@/lib/storage";
import type { Recipe } from "@/modules/recipe";
import { filterEntries, isRecord } from "@/utils/is-record";

interface RecipesState {
  byId: Record<string, Recipe>;
}

const initialState = (): RecipesState => ({ byId: {} });

export const recipes$ = observable<RecipesState>(initialState());

const isRecipe = (entry: unknown): entry is Recipe => isRecord(entry);

export const migrateRecipes = (stored: unknown): RecipesState => ({
  byId: filterEntries(isRecord(stored) ? stored.byId : null, isRecipe),
});

persist(recipes$, "recipes", migrateRecipes);

export const recipesActions = {
  saveRecipe: (recipe: Recipe) => {
    recipes$.byId.assign({ [recipe.id]: recipe });
  },

  setTags: (id: string, tags: string[]) => {
    if (recipes$.byId.peek()[id] === undefined) return;
    recipes$.byId[id]?.tags.set(tags);
  },

  setNextTimeNote: (id: string, note: string) => {
    if (recipes$.byId.peek()[id] === undefined) return;
    recipes$.byId[id]?.nextTimeNote.set(note);
  },

  // why: diary entries and shopping items keep their own copies, so a deleted recipe leaves its history intact.
  deleteRecipe: (id: string) => {
    recipes$.byId[id]?.delete();
  },

  reset: () => {
    recipes$.set(initialState());
  },
};
