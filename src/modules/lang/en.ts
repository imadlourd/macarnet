// what: the English language file. Every user-visible string and every recipe word list lives in en-ui / en-words.
import { ui } from "./en-ui";
import { unitTable } from "./en-units";
import { words } from "./en-words";
import type { Lang } from "./types";

const IRREGULAR: Record<string, string> = {
  leaves: "leaf",
  loaves: "loaf",
  halves: "half",
  knives: "knife",
  chilies: "chili",
};
const IE_WORDS = new Set(["cookies", "pies", "ties", "brownies", "smoothies", "veggies", "movies"]);
const KEEP_S = new Set(["hummus", "molasses", "couscous", "asparagus", "watercress", "swiss", "citrus", "grits"]);

const singular = (word: string): string => {
  const irregular = IRREGULAR[word];
  if (irregular) return irregular;
  if (IE_WORDS.has(word)) return word.slice(0, -1);
  if (KEEP_S.has(word) || word.length < 4) return word;
  if (word.endsWith("ies")) return `${word.slice(0, -3)}y`;
  if (/(?:oes|ches|shes|xes|sses)$/.test(word)) return word.slice(0, -2);
  if (word.endsWith("ss") || word.endsWith("us")) return word;
  if (word.endsWith("s")) return word.slice(0, -1);
  return word;
};

export const en: Lang = {
  ui,
  ...unitTable,
  ...words,
  normalizeName: name =>
    name
      .toLowerCase()
      .split(/\s+/)
      .filter(Boolean)
      .map((word, i, all) => (i === all.length - 1 ? singular(word) : word))
      .join(" "),
};
