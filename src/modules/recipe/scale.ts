// what: scales amounts by a servings factor and prints them the way a cook says them.
import { lang, type UnitId } from "@/modules/lang";
import type { Amount } from "@/modules/splitter";

interface Step {
  size: number;
  glyph: string;
}

const QUARTERS: Step[] = [
  { size: 0, glyph: "" },
  { size: 1 / 4, glyph: "¼" },
  { size: 1 / 3, glyph: "⅓" },
  { size: 1 / 2, glyph: "½" },
  { size: 2 / 3, glyph: "⅔" },
  { size: 3 / 4, glyph: "¾" },
  { size: 1, glyph: "" },
];

const HALVES: Step[] = [
  { size: 0, glyph: "" },
  { size: 1 / 2, glyph: "½" },
  { size: 1, glyph: "" },
];

const SPOON_UNITS = new Set<UnitId>(["tsp", "tbsp", "cup", "floz"]);
const GRAM_UNITS = new Set<UnitId>(["g", "kg"]);
const ML_UNITS = new Set<UnitId>(["ml", "l"]);
const DECIMAL_UNITS = new Set<UnitId>(["oz", "lb", "mg"]);
const THOUSAND = 1000;

interface Piece {
  value: number;
  text: string;
}

export const scaleAmount = (a: Amount, factor: number): Amount => {
  const f = Number.isFinite(factor) && factor > 0 ? factor : 1;
  return a.kind === "exact" ? { kind: "exact", value: a.value * f } : { kind: "range", min: a.min * f, max: a.max * f };
};

const oneDecimal = (x: number): string => String(Math.round(x * 10) / 10);

const nearestStep = (rest: number, steps: Step[]): Step =>
  steps.reduce((best, s) => (Math.abs(s.size - rest) < Math.abs(best.size - rest) ? s : best));

const fractionPiece = (x: number, steps: Step[]): Piece => {
  const whole = Math.floor(x);
  const step = nearestStep(x - whole, steps);
  const carried = step.size === 1 ? whole + 1 : whole;
  const size = step.size === 1 ? 0 : step.size;
  const value = carried + size;
  if (value > 0) return { value, text: carried === 0 ? step.glyph : `${carried}${step.glyph}` };
  const smallest = steps[1];
  if (x > 0 && smallest) return { value: smallest.size, text: smallest.glyph };
  return { value: 0, text: "0" };
};

const roundBase = (x: number): number => (x < 20 ? Math.max(1, Math.round(x)) : Math.round(x / 5) * 5);

const pieceFor = (x: number, unit: UnitId | null): Piece => {
  if (unit !== null && SPOON_UNITS.has(unit)) return fractionPiece(x, QUARTERS);
  if (unit !== null && DECIMAL_UNITS.has(unit)) {
    const value = Math.round(x * 10) / 10;
    return { value, text: oneDecimal(value) };
  }
  return fractionPiece(x, HALVES);
};

const joinRange = (lo: string, hi: string): string => (lo === hi ? lo : `${lo}–${hi}`);

const metricText = (lo: number, hi: number, small: UnitId, big: UnitId): string => {
  const a = roundBase(lo);
  const b = roundBase(hi);
  const useBig = b >= THOUSAND;
  const show = (n: number): string => (useBig ? oneDecimal(n / THOUSAND) : String(n));
  return `${joinRange(show(a), show(b))} ${lang.units[useBig ? big : small].short}`;
};

const baseOf = (unit: UnitId): number => lang.units[unit].toBase ?? 1;

export const formatAmount = (a: Amount, unit: UnitId | null): string => {
  const lo = a.kind === "exact" ? a.value : a.min;
  const hi = a.kind === "exact" ? a.value : a.max;
  if (!(hi > 0)) return "";
  if (unit !== null && GRAM_UNITS.has(unit)) return metricText(lo * baseOf(unit), hi * baseOf(unit), "g", "kg");
  if (unit !== null && ML_UNITS.has(unit)) return metricText(lo * baseOf(unit), hi * baseOf(unit), "ml", "l");
  const first = pieceFor(lo, unit);
  const last = pieceFor(hi, unit);
  const num = joinRange(first.text, last.text);
  if (unit === null) return num;
  const info = lang.units[unit];
  return `${num} ${last.value > 1 ? info.plural : info.short}`;
};
