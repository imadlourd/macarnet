// what: converts amounts between metric and US units, never across mass and volume.
import { lang, type UnitId } from "@/modules/lang";
import type { Amount } from "@/modules/splitter";

export type UnitSystem = "metric" | "us";

const METRIC: UnitId[] = ["g", "kg", "mg", "ml", "l", "tsp", "tbsp"];
const US: UnitId[] = ["tsp", "tbsp", "cup", "floz", "oz", "lb"];
const OUNCES_PER_POUND = 16;
const SPOONS_PER_CUP = 16;
// why: ounces print to one decimal, so less than this would read "0 oz"; such an amount keeps its metric unit.
const SMALLEST_OUNCES = 0.05;

const mapAmount = (a: Amount, fn: (n: number) => number): Amount =>
  a.kind === "exact" ? { kind: "exact", value: fn(a.value) } : { kind: "range", min: fn(a.min), max: fn(a.max) };

const baseOf = (unit: UnitId): number => lang.units[unit].toBase ?? 1;

const usTarget = (kind: "mass" | "volume", top: number): UnitId => {
  if (kind === "mass") return top / baseOf("oz") < OUNCES_PER_POUND ? "oz" : "lb";
  if (top < baseOf("tbsp")) return "tsp";
  return top < baseOf("cup") / (SPOONS_PER_CUP / 4) ? "tbsp" : "cup";
};

const isConvertible = (unit: UnitId, system: UnitSystem): boolean => {
  const own = system === "metric" ? METRIC : US;
  return !own.includes(unit) && (METRIC.includes(unit) || US.includes(unit));
};

export const convertUnit = (a: Amount, unit: UnitId, system: UnitSystem): { amount: Amount; unit: UnitId } => {
  if (!isConvertible(unit, system)) return { amount: a, unit };
  const kind = lang.units[unit].kind === "mass" ? "mass" : "volume";
  const inBase = mapAmount(a, n => n * baseOf(unit));
  if (system === "metric") return { amount: inBase, unit: kind === "mass" ? "g" : "ml" };
  const top = inBase.kind === "exact" ? inBase.value : inBase.max;
  const target = usTarget(kind, top);
  if (target === "oz" && top / baseOf("oz") < SMALLEST_OUNCES) return { amount: a, unit };
  return { amount: mapAmount(inBase, n => n / baseOf(target)), unit: target };
};
