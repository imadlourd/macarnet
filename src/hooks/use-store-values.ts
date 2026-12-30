// why: Legend State updates a stored object in place, so an object read keeps its identity across changes and the
import { useValue } from "@legendapp/state/react";

import { cookHistory, type CookEntry, showAs } from "@/modules/diary";
import type { Recipe } from "@/modules/recipe";
import type { ShopItem } from "@/modules/shopping";
import { diary$ } from "@/stores/diary-store";
import { recipes$ } from "@/stores/recipes-store";
import { settings$, type SettingsState } from "@/stores/settings-store";
import { shopping$ } from "@/stores/shopping-store";
import { cloneJson } from "@/utils/clone-json";

// why: `get()` inside a selector tracks the whole subtree, so a nested edit re-runs these reads.
export const readRecipes = (): Recipe[] => Object.values(recipes$.byId.get()).map(recipe => cloneJson(recipe));

export const readRecipe = (id: string): Recipe | undefined => {
  const recipe = recipes$.byId[id]?.get();
  return recipe === undefined ? undefined : cloneJson(recipe);
};

export const readEntries = (): CookEntry[] => Object.values(diary$.byId.get()).map(entry => cloneJson(entry));

export const readShopItems = (): ShopItem[] => Object.values(shopping$.items.get()).map(item => cloneJson(item));

// why: a primitive, read without copying the diary, so a card re-renders only when its own rating changes.
export const readRatingKey = (recipeId: string): string => {
  const stored = cookHistory(Object.values(diary$.byId.get()), recipeId).rating;
  if (stored === null) return "";
  const rating = showAs(stored, settings$.ratingStyle.get());
  if (rating.style === "fork") return rating.up ? "liked" : "disliked";
  return String(rating.value);
};

export const readEntry = (id: string): CookEntry | undefined => {
  const entry = diary$.byId[id]?.get();
  return entry === undefined ? undefined : cloneJson(entry);
};

export const readRecipeExists = (id: string): boolean => recipes$.byId[id]?.get() !== undefined;

export const useRecipeList = (): Recipe[] => useValue(readRecipes);

export const useRecipe = (id: string): Recipe | undefined => useValue(() => readRecipe(id));

export const useEntries = (): CookEntry[] => useValue(readEntries);

export const useEntry = (id: string): CookEntry | undefined => useValue(() => readEntry(id));

export const useShopItems = (): ShopItem[] => useValue(readShopItems);

export const useSettings = (): SettingsState => {
  const ratingStyle = useValue(settings$.ratingStyle);
  const lightCook = useValue(settings$.lightCook);
  const wave = useValue(settings$.wave);
  const units = useValue(settings$.units);
  return { ratingStyle, lightCook, wave, units };
};
