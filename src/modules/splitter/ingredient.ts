// what: turns one ingredient line into amount, unit, name and note, and scores how ingredient-like a line is.
import { lang, type UnitId } from "@/modules/lang";

import { parseQuantity } from "./quantity";
import type { Amount, ParsedIngredient } from "./types";

const BULLET = /^(?:[•*▢◦·]\s*|[-–—]\s+)(?=\S)/;
const LIST_NUMBER = /^\d+[.)]\s+(?=\S)/;
const LETTER = /^\p{L}/u;
const PARENS = /\s*\(([^)]*)\)/g;

const isUnitId = (id: string): id is UnitId => id in lang.units;
const UNITS = Object.entries(lang.units).flatMap(([id, info]) => (isUnitId(id) ? [{ id, info }] : []));

const SPELLINGS = UNITS.flatMap(({ id, info }) => info.spellings.map(text => ({ text, unit: id }))).sort(
  (a, b) => b.text.length - a.text.length
);

const atBoundary = (rest: string) => !LETTER.test(rest);

const stripStart = (text: string): string => {
  let line = text.trim();
  for (let i = 0; i < 2; i++) {
    line = line.replace(BULLET, "").replace(LIST_NUMBER, "");
  }
  return line.trim();
};

const readUnit = (rest: string): { unit: UnitId; rest: string } | null => {
  const exact = lang.caseSensitiveUnits[rest.slice(0, 1)];
  if (exact && atBoundary(rest.slice(1))) return { unit: exact, rest: rest.slice(1).replace(/^\./, "").trimStart() };
  const low = rest.toLowerCase();
  for (const { text, unit } of SPELLINGS) {
    if (low.startsWith(text) && atBoundary(rest.slice(text.length))) {
      return { unit, rest: rest.slice(text.length).replace(/^\./, "").trimStart() };
    }
  }
  return null;
};

const dropFiller = (name: string): string => {
  let out = name.trim();
  for (;;) {
    const word = /^(\p{L}+)\s+/u.exec(out);
    if (!word || !lang.fillerWords.includes((word[1] ?? "").toLowerCase())) return out;
    out = out.slice(word[0].length);
  }
};

const lastComma = (text: string): number => {
  let depth = 0;
  for (let i = text.length - 1; i >= 0; i--) {
    const ch = text[i];
    if (ch === ")") depth++;
    else if (ch === "(") depth--;
    else if (ch === "," && depth === 0) return i;
  }
  return -1;
};

const firstComma = (text: string): number => {
  let depth = 0;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === "(") depth++;
    else if (ch === ")") depth--;
    else if (ch === "," && depth === 0) return i;
  }
  return -1;
};

const readTrailing = (line: string): { amount: Amount; unit: UnitId; head: string } | null => {
  const at = lastComma(line);
  if (at < 0) return null;
  const quantity = parseQuantity(line.slice(at + 1));
  if (!quantity) return null;
  const unit = readUnit(quantity.rest);
  if (!unit || unit.rest.replace(/\.$/, "").trim() !== "") return null;
  return { amount: quantity.amount, unit: unit.unit, head: line.slice(0, at) };
};

const readUnitInName = (name: string): { unit: UnitId; name: string } | null => {
  const words = name.split(/\s+/);
  if (words.length < 2) return null;
  const last = (words[words.length - 1] ?? "").toLowerCase();
  const found = UNITS.find(
    ({ info }) => (info.kind === "count" || info.kind === "other") && info.spellings.includes(last)
  );
  return found ? { unit: found.id, name: words.slice(0, -1).join(" ") } : null;
};

// why: UK pages give metric then imperial ("125g/4½oz", "1.5kg/3lb 5oz"); the first is kept and the rest dropped.
const dropAlternate = (rest: string): string => {
  if (!rest.startsWith("/")) return rest;
  let left = rest.slice(1).trimStart();
  let read = false;
  for (;;) {
    const quantity = parseQuantity(left);
    const unit = quantity ? readUnit(quantity.rest) : null;
    if (!unit) return read ? left : rest;
    left = unit.rest;
    read = true;
  }
};

const readLead = (line: string): { amount: Amount | null; unit: UnitId | null; rest: string } => {
  const lead = parseQuantity(line);
  if (lead) {
    const found = readUnit(lead.rest);
    return { amount: lead.amount, unit: found?.unit ?? null, rest: found ? dropAlternate(found.rest) : lead.rest };
  }
  const trailing = readTrailing(line);
  if (trailing) return { amount: trailing.amount, unit: trailing.unit, rest: trailing.head };
  return { amount: null, unit: null, rest: line };
};

const splitNote = (line: string): { head: string; note: string | null } => {
  const notes: string[] = [];
  let head = line
    .replace(PARENS, (_, inner: string) => {
      if (inner.trim()) notes.push(inner.trim());
      return " ";
    })
    .trim();
  const comma = firstComma(head);
  if (comma >= 0) {
    const after = head.slice(comma + 1).trim();
    if (after) notes.push(after);
    head = head.slice(0, comma);
  }
  return { head, note: notes.length > 0 ? notes.join(", ") : null };
};

export const parseIngredient = (raw: string): ParsedIngredient => {
  const lead = readLead(stripStart(raw));
  const { head, note } = splitNote(lead.rest);
  let unit = lead.unit;
  let name = lead.amount ? dropFiller(head) : head.trim();
  const inName = lead.amount && !unit ? readUnitInName(name) : null;
  if (inName) {
    unit = inName.unit;
    name = inName.name;
  }
  name = name.replace(/\s+/g, " ").trim() || stripStart(raw);
  return { amount: lead.amount, unit, name, note, raw };
};

const SENTENCE_END = /[.!?]["')\]]?$/;

export const ingredientScore = (line: string): number => {
  const text = stripStart(line);
  if (!text) return 0;
  const parsed = parseIngredient(line);
  const words = text.split(/\s+/);
  const lower = words.map(word => word.toLowerCase().replace(/[^\p{L}]/gu, ""));

  let score = 0;
  if (parsed.amount) score += 0.5;
  if (parsed.amount && parsed.unit) score += 0.3;
  if (words.length <= 8) score += parsed.amount ? 0.1 : 0.25;
  if (words.length > 12) score -= 0.2;
  if (SENTENCE_END.test(text)) score -= 0.3;
  if (lower.some(word => lang.timerVerbs.includes(word))) score -= 0.25;
  return Math.max(0, Math.min(1, score));
};
