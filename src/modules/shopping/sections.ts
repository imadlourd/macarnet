// what: which shop section a name belongs to, and the list grouped by section in shop order.
import { lang, type ShopSection } from "@/modules/lang";

import type { ShopItem } from "./types";

export const SECTION_ORDER: ShopSection[] = [
  "produce",
  "meat",
  "dairy",
  "bakery",
  "spices",
  "pantry",
  "frozen",
  "other",
];

interface Phrase {
  words: string[];
  section: ShopSection;
}

// why: each word is made singular on its own, so "green olives" and "olive" meet on "olive".
const wordsOf = (text: string): string[] =>
  text
    .toLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean)
    .map(word => lang.normalizeName(word));

const builtIn: Phrase[] = SECTION_ORDER.flatMap(section =>
  lang.shopSections[section].map(word => ({ words: wordsOf(word), section }))
);

const hasPhrase = (name: string[], phrase: string[]): boolean => {
  for (let start = 0; start + phrase.length <= name.length; start++) {
    if (phrase.every((word, i) => name[start + i] === word)) return true;
  }
  return false;
};

// why: the longest phrase wins, so "coconut milk" is pantry and "ice cream" is frozen, never milk or ice alone.
const bestMatch = (name: string[], phrases: Phrase[]): ShopSection | null => {
  let best: Phrase | null = null;
  for (const phrase of phrases) {
    if (phrase.words.length === 0 || !hasPhrase(name, phrase.words)) continue;
    if (best === null || phrase.words.length > best.words.length) best = phrase;
  }
  return best === null ? null : best.section;
};

export const guessSection = (name: string, learned: Record<string, ShopSection>): ShopSection => {
  const words = wordsOf(name);
  const taught = Object.entries(learned).map(([word, section]) => ({ words: wordsOf(word), section }));
  return bestMatch(words, taught) ?? bestMatch(words, builtIn) ?? "other";
};

export interface SectionGroup {
  section: ShopSection;
  items: ShopItem[];
}

// why: checked lines sink to the bottom of their section.
export const groupBySection = (items: ShopItem[]): SectionGroup[] =>
  SECTION_ORDER.map(section => {
    const own = items.filter(item => item.section === section);
    return { section, items: [...own.filter(item => !item.checked), ...own.filter(item => item.checked)] };
  }).filter(group => group.items.length > 0);
