// what: the saved recipe and the pieces it is built from.
import type { FoundTimer, ParsedIngredient, Source } from "@/modules/splitter";

export interface Ingredient extends ParsedIngredient {
  id: string;
}

export interface Step {
  id: string;
  text: string;
  timers: FoundTimer[];
}

export interface Section<T> {
  title: string | null;
  items: T[];
}

export interface Recipe {
  id: string;
  title: string;
  photo: string | null;
  source: Source;
  servings: number | null;
  prepMin: number | null;
  cookMin: number | null;
  totalMin: number | null;
  tags: string[];
  ingredients: Section<Ingredient>[];
  steps: Section<Step>[];
  nextTimeNote: string;
  createdAt: string;
}
