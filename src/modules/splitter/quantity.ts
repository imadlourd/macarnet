// what: reads a leading quantity ("1 1/2", "½", "2-3", "half") off the front of a piece of text.
import { lang } from "@/modules/lang";

import type { Amount } from "./types";

const FRACTIONS: Record<string, number> = {
  "¼": 0.25,
  "½": 0.5,
  "¾": 0.75,
  "⅓": 1 / 3,
  "⅔": 2 / 3,
  "⅛": 0.125,
  "⅜": 0.375,
  "⅝": 0.625,
  "⅞": 0.875,
};

const MIXED = /^(\d+)[\s-]+(\d+)\/(\d+)/;
const SIMPLE_FRACTION = /^(\d+)\/(\d+)/;
const GLYPH = /^(\d+)?\s?([¼½¾⅓⅔⅛⅜⅝⅞])/;
const DECIMAL = /^(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?/;

const escape = (word: string) => word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const RANGE_WORDS = lang.rangeWords.map(escape).join("|");
const RANGE_JOIN = new RegExp(`^(?:\\s*[-–—]\\s*|\\s+(?:${RANGE_WORDS})\\s+)`, "i");

const readNumber = (text: string): { value: number; length: number } | null => {
  const mixed = MIXED.exec(text);
  if (mixed && Number(mixed[3]) !== 0) {
    return { value: Number(mixed[1]) + Number(mixed[2]) / Number(mixed[3]), length: mixed[0].length };
  }
  const glyph = GLYPH.exec(text);
  if (glyph) return { value: Number(glyph[1] ?? 0) + (FRACTIONS[glyph[2] ?? ""] ?? 0), length: glyph[0].length };
  const fraction = SIMPLE_FRACTION.exec(text);
  if (fraction && Number(fraction[2]) !== 0) {
    return { value: Number(fraction[1]) / Number(fraction[2]), length: fraction[0].length };
  }
  const decimal = DECIMAL.exec(text);
  if (decimal) return { value: Number(decimal[0].replace(/,/g, "")), length: decimal[0].length };
  return null;
};

const wordValue = (word: string | undefined): number | undefined => lang.numberWords[(word ?? "").toLowerCase()];

const readWord = (text: string): { value: number; length: number } | null => {
  const first = /^(\p{L}+)(?=\s|$)/u.exec(text);
  const value = wordValue(first?.[1]);
  if (!first || value === undefined) return null;
  const second = /^\s+(\p{L}+)(?=\s|$)/u.exec(text.slice(first[0].length));
  const next = value === 1 ? wordValue(second?.[1]) : undefined;
  if (second && next !== undefined && next !== 1) return { value: next, length: first[0].length + second[0].length };
  return { value, length: first[0].length };
};

export const parseQuantity = (input: string): { amount: Amount; rest: string } | null => {
  const text = input.trim();
  const low = readNumber(text);
  if (!low) {
    const word = readWord(text);
    if (!word) return null;
    return { amount: { kind: "exact", value: word.value }, rest: text.slice(word.length).trimStart() };
  }

  const after = text.slice(low.length);
  const join = RANGE_JOIN.exec(after);
  if (join) {
    const high = readNumber(after.slice(join[0].length));
    if (high && high.value >= low.value) {
      return {
        amount: { kind: "range", min: low.value, max: high.value },
        rest: after.slice(join[0].length + high.length).trimStart(),
      };
    }
  }
  return { amount: { kind: "exact", value: low.value }, rest: after.trimStart() };
};
