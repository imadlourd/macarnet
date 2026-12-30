// what: the Home grid's search, chips and letter tiles, and the recipe page's servings factor.
import { t } from "@/modules/lang";

import type { Recipe } from "./types";

const QUICK_MINUTES = 30;

export interface Chip {
  id: string;
  label: string;
}

// why: "crepes" should find "Crêpes", so both sides drop case and accents before comparing.
const fold = (text: string): string => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

const searchText = (recipe: Recipe): string =>
  fold([recipe.title, ...recipe.ingredients.flatMap(section => section.items.map(item => item.name))].join("\n"));

export const matchesSearch = (recipe: Recipe, query: string): boolean => {
  const words = fold(query).split(/\s+/).filter(Boolean);
  if (words.length === 0) return true;
  const haystack = searchText(recipe);
  return words.every(word => haystack.includes(word));
};

const TAG_PREFIX = "tag:";

export const chipList = (recipes: Recipe[]): Chip[] => {
  const tags = [...new Set(recipes.flatMap(recipe => recipe.tags))].slice().sort((a, b) => a.localeCompare(b));
  return [
    { id: "all", label: t.home.allCount(recipes.length) },
    { id: "quick", label: t.home.quick },
    ...tags.map(tag => ({ id: `${TAG_PREFIX}${tag}`, label: tag })),
  ];
};

const inChip = (recipe: Recipe, chip: string): boolean => {
  if (chip === "quick") return recipe.totalMin !== null && recipe.totalMin <= QUICK_MINUTES;
  if (chip.startsWith(TAG_PREFIX)) return recipe.tags.includes(chip.slice(TAG_PREFIX.length));
  return true;
};

export const filterRecipes = (recipes: Recipe[], query: string, chip: string): Recipe[] =>
  recipes
    .filter(recipe => inChip(recipe, chip) && matchesSearch(recipe, query))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

const HASH_SEED = 7;
const HASH_STEP = 31;

// why: a recipe with no photo keeps the same tile colour every time it is drawn.
export const tileIndex = (id: string, count: number): number => {
  let hash = HASH_SEED;
  for (let i = 0; i < id.length; i++) hash = (hash * HASH_STEP + id.charCodeAt(i)) >>> 0;
  return count > 0 ? hash % count : 0;
};

// why: a recipe that gives no servings scales by the stepper itself, so 2 means double.
export const servingsFactor = (servings: number | null, chosen: number): number =>
  servings === null || servings <= 0 ? chosen : chosen / servings;

export const parseTags = (text: string): string[] => {
  const seen = new Set<string>();
  const tags: string[] = [];
  for (const raw of text.split(",")) {
    const tag = raw.trim().replace(/\s+/g, " ");
    if (tag === "" || seen.has(tag.toLowerCase())) continue;
    seen.add(tag.toLowerCase());
    tags.push(tag);
  }
  return tags;
};
