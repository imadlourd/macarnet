// what: finds durations ("20 minutes", "10-15 min", "1 h 30") in a step and names each by the nearest cooking verb.
import { lang } from "@/modules/lang";

import type { FoundTimer } from "./types";

const escape = (word: string) => word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const UNITS = Object.keys(lang.timeUnits)
  .sort((a, b) => b.length - a.length)
  .map(escape)
  .join("|");
const RANGE_WORDS = lang.rangeWords.map(escape).join("|");
const NUM = String.raw`\d+(?:\.\d+)?`;
const END = String.raw`(?!\p{L})`;
const HOUR_UNITS = Object.keys(lang.timeUnits)
  .filter(unit => (lang.timeUnits[unit] ?? 0) >= 3600)
  .sort((x, y) => y.length - x.length)
  .map(escape)
  .join("|");
const TAIL = `(\\s*(\\d{1,2})(?!\\d|\\.\\d)(?:\\s*(${UNITS})${END}|(?!\\s*\\p{L})))`;
const TIME = new RegExp(
  `(^|[^\\p{L}\\d./])(${NUM})(?:\\s*[-–—]\\s*|\\s+(?:${RANGE_WORDS})\\s+(?=\\d))?(${NUM})?\\s*` +
    `(?:(${HOUR_UNITS})${END}${TAIL}?|(${UNITS})${END})`,
  "giu"
);
const SENTENCE_END = /[.!?;:]\s|\n/g;
const WORD = /\p{L}+/gu;

const unitSeconds = (unit: string | undefined): number => lang.timeUnits[(unit ?? "").toLowerCase()] ?? 0;
const capitalise = (word: string) => word.charAt(0).toUpperCase() + word.slice(1);

const sentenceBounds = (step: string, at: number): [number, number] => {
  let start = 0;
  let end = step.length;
  for (const m of step.matchAll(SENTENCE_END)) {
    const cut = m.index + m[0].length;
    if (cut <= at) start = cut;
    else {
      end = m.index;
      break;
    }
  }
  return [start, end];
};

const labelFor = (step: string, from: number, to: number): string => {
  const [start, end] = sentenceBounds(step, from);
  let before: string | null = null;
  let after: string | null = null;
  for (const w of step.slice(start, end).matchAll(WORD)) {
    const word = w[0].toLowerCase();
    if (!lang.timerVerbs.includes(word)) continue;
    if (start + w.index < from) before = word;
    else if (start + w.index >= to && after === null) after = word;
  }
  const verb = before ?? after;
  return verb ? capitalise(verb) : lang.ui.timer.defaultName;
};

const withTail = (perUnit: number, hasRange: boolean, tailUnit: string | undefined): number | null => {
  const tailPer = tailUnit ? unitSeconds(tailUnit) : 60;
  return !hasRange && perUnit >= 3600 && tailPer < perUnit ? tailPer : null;
};

export const findTimers = (step: string): FoundTimer[] => {
  const found: FoundTimer[] = [];
  for (const m of step.matchAll(TIME)) {
    const [whole, lead = "", first = "0", second, hourUnit, tailText, tail, tailUnit, otherUnit] = m;
    const perUnit = unitSeconds(hourUnit ?? otherUnit);
    let seconds = Number(second ?? first) * perUnit;
    let text = whole.slice(lead.length);
    const tailPer = tailText === undefined ? null : withTail(perUnit, second !== undefined, tailUnit);
    if (tailPer !== null) seconds += Number(tail) * tailPer;
    else if (tailText !== undefined) text = text.slice(0, text.length - tailText.length);
    const startAt = m.index + lead.length;
    found.push({ label: labelFor(step, startAt, startAt + text.length), seconds: Math.round(seconds), text });
  }
  return found;
};
