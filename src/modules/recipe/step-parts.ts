// what: splits a step's text so ingredient names carry their scaled, converted amounts.
import { lang } from "@/modules/lang";

import { ingredientAmount } from "./amount-text";
import type { Ingredient, Step } from "./types";
import type { UnitSystem } from "./units";

export type StepPart = { text: string } | { text: string; amount: string };

interface Word {
  start: number;
  end: number;
  lower: string;
}

interface Candidate {
  ingredient: number;
  words: number;
  key: string;
  full: boolean;
}

interface Hit {
  from: number;
  to: number;
  ingredient: number;
}

const WORD = /[\p{L}\p{N}]+/gu;

const wordsOf = (text: string): Word[] =>
  Array.from(text.matchAll(WORD), m => ({
    start: m.index,
    end: m.index + m[0].length,
    lower: m[0].toLowerCase(),
  }));

const BRACKETED = /\([^)]*\)/g;

const candidatesFor = (name: string, ingredient: number): Candidate[] => {
  const parts = wordsOf(name.replaceAll(BRACKETED, " ")).map(w => w.lower);
  const head = parts[parts.length - 1];
  if (head === undefined) return [];
  const key = lang.normalizeName(parts.join(" "));
  const full: Candidate = { ingredient, words: parts.length, key, full: true };
  const headOnly: Candidate = { ingredient, words: 1, key: lang.normalizeName(head), full: false };
  return parts.length > 1 ? [full, headOnly] : [full];
};

const windowAt = (words: Word[], at: number, size: number): Word[] => words.slice(at, at + size);

const findWindow = (words: Word[], taken: boolean[], c: Candidate): number => {
  for (let i = 0; i + c.words <= words.length; i += 1) {
    const span = windowAt(words, i, c.words);
    const free = !taken.slice(i, i + c.words).includes(true);
    if (free && lang.normalizeName(span.map(w => w.lower).join(" ")) === c.key) return i;
  }
  return -1;
};

const findHits = (words: Word[], ingredients: Ingredient[]): Hit[] => {
  const candidates = ingredients
    .flatMap((ing, i) => (ing.amount === null ? [] : candidatesFor(ing.name, i)))
    .sort((a, b) => Number(b.full) - Number(a.full) || b.words - a.words || b.key.length - a.key.length);
  const taken = words.map(() => false);
  const matched = new Set<number>();
  const hits: Hit[] = [];
  for (const c of candidates) {
    const at = matched.has(c.ingredient) ? -1 : findWindow(words, taken, c);
    const first = words[at];
    const last = words[at + c.words - 1];
    if (first && last) {
      for (let j = at; j < at + c.words; j += 1) taken[j] = true;
      matched.add(c.ingredient);
      hits.push({ from: first.start, to: last.end, ingredient: c.ingredient });
    }
  }
  return hits.sort((a, b) => a.from - b.from);
};

export const stepParts = (step: Step, ingredients: Ingredient[], factor: number, system: UnitSystem): StepPart[] => {
  const parts: StepPart[] = [];
  let cursor = 0;
  for (const hit of findHits(wordsOf(step.text), ingredients)) {
    const ing = ingredients[hit.ingredient];
    if (ing === undefined) continue;
    if (hit.from > cursor) parts.push({ text: step.text.slice(cursor, hit.from) });
    const text = `${ingredientAmount(ing, factor, system)} ${step.text.slice(hit.from, hit.to)}`;
    parts.push({ text, amount: text });
    cursor = hit.to;
  }
  if (cursor < step.text.length) parts.push({ text: step.text.slice(cursor) });
  return parts;
};
