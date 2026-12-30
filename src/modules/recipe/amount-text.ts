// what: an ingredient's amount as the cook reads it, scaled to the chosen servings and shown in the chosen units.
import { formatAmount, scaleAmount } from "./scale";
import type { Ingredient } from "./types";
import { convertUnit, type UnitSystem } from "./units";

export const ingredientAmount = (ing: Ingredient, factor: number, system: UnitSystem): string => {
  if (ing.amount === null) return "";
  const scaled = scaleAmount(ing.amount, factor);
  if (ing.unit === null) return formatAmount(scaled, null);
  const shown = convertUnit(scaled, ing.unit, system);
  return formatAmount(shown.amount, shown.unit);
};
