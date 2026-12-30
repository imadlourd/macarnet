// what: puts new lines on the list, adding up the ones that are the same ingredient in the same kind of unit.
import { lang, type ShopSection, type UnitId } from "@/modules/lang";
import type { Amount } from "@/modules/splitter";
import { newId } from "@/utils/new-id";

import { guessSection } from "./sections";
import type { ShopItem } from "./types";

type NewLine = Omit<ShopItem, "id" | "checked" | "section">;

// why: mass adds with mass and volume with volume; other units (clove, can) only add with themselves.
const groupOf = (unit: UnitId | null): string => {
  if (unit === null) return "none";
  const kind = lang.units[unit].kind;
  return kind === "mass" || kind === "volume" ? kind : `unit:${unit}`;
};

const baseOf = (unit: UnitId): number => lang.units[unit].toBase ?? 1;

const baseUnit = (unit: UnitId): UnitId => (lang.units[unit].kind === "mass" ? "g" : "ml");

const bounds = (a: Amount): [number, number] => (a.kind === "exact" ? [a.value, a.value] : [a.min, a.max]);

const addAmounts = (a: Amount, b: Amount, scaleA: number, scaleB: number): Amount => {
  const [aLo, aHi] = bounds(a);
  const [bLo, bHi] = bounds(b);
  const lo = aLo * scaleA + bLo * scaleB;
  const hi = aHi * scaleA + bHi * scaleB;
  return a.kind === "exact" && b.kind === "exact" ? { kind: "exact", value: lo } : { kind: "range", min: lo, max: hi };
};

const sameLine = (item: ShopItem, line: NewLine): boolean =>
  !item.checked &&
  lang.normalizeName(item.name) === lang.normalizeName(line.name) &&
  groupOf(item.unit) === groupOf(line.unit) &&
  (item.amount === null) === (line.amount === null);

const combine = (item: ShopItem, line: NewLine): ShopItem => {
  const fromRecipes = [...item.fromRecipes, ...line.fromRecipes.filter(id => !item.fromRecipes.includes(id))];
  if (item.amount === null || line.amount === null) return { ...item, fromRecipes };
  if (item.unit === null || line.unit === null || item.unit === line.unit) {
    return { ...item, amount: addAmounts(item.amount, line.amount, 1, 1), fromRecipes };
  }
  const amount = addAmounts(item.amount, line.amount, baseOf(item.unit), baseOf(line.unit));
  return { ...item, amount, unit: baseUnit(item.unit), fromRecipes };
};

export const mergeInto = (items: ShopItem[], add: NewLine[], sectionFor: Record<string, ShopSection>): ShopItem[] => {
  const out = items.slice();
  for (const line of add) {
    const at = out.findIndex(item => sameLine(item, line));
    const found = out[at];
    if (found !== undefined) {
      out[at] = combine(found, line);
      continue;
    }
    out.push({
      id: newId(),
      name: line.name,
      amount: line.amount,
      unit: line.unit,
      section: guessSection(line.name, sectionFor),
      checked: false,
      fromRecipes: line.fromRecipes.slice(),
    });
  }
  return out;
};
