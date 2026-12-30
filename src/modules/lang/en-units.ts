// what: English unit table: spellings, kind and conversion factors.
import type { Lang } from "./types";

export const unitTable: Pick<Lang, "units" | "caseSensitiveUnits"> = {
  units: {
    g: {
      kind: "mass",
      toBase: 1,
      spellings: ["g", "gr", "gram", "grams", "gramme", "grammes"],
      short: "g",
      plural: "g",
    },
    kg: {
      kind: "mass",
      toBase: 1000,
      spellings: ["kg", "kgs", "kilo", "kilos", "kilogram", "kilograms"],
      short: "kg",
      plural: "kg",
    },
    mg: { kind: "mass", toBase: 0.001, spellings: ["mg", "milligram", "milligrams"], short: "mg", plural: "mg" },
    ml: {
      kind: "volume",
      toBase: 1,
      spellings: ["ml", "millilitre", "millilitres", "milliliter", "milliliters"],
      short: "ml",
      plural: "ml",
    },
    l: {
      kind: "volume",
      toBase: 1000,
      spellings: ["l", "litre", "litres", "liter", "liters"],
      short: "l",
      plural: "l",
    },
    tsp: {
      kind: "volume",
      toBase: 4.92892,
      spellings: ["tsp", "tsps", "teaspoon", "teaspoons"],
      short: "tsp",
      plural: "tsp",
    },
    tbsp: {
      kind: "volume",
      toBase: 14.7868,
      spellings: ["tbsp", "tbsps", "tbs", "tbl", "tablespoon", "tablespoons"],
      short: "tbsp",
      plural: "tbsp",
    },
    cup: { kind: "volume", toBase: 236.588, spellings: ["cup", "cups"], short: "cup", plural: "cups" },
    floz: {
      kind: "volume",
      toBase: 29.5735,
      spellings: ["fl oz", "floz", "fl. oz", "fluid ounce", "fluid ounces"],
      short: "fl oz",
      plural: "fl oz",
    },
    oz: { kind: "mass", toBase: 28.3495, spellings: ["oz", "ounce", "ounces"], short: "oz", plural: "oz" },
    lb: { kind: "mass", toBase: 453.592, spellings: ["lb", "lbs", "pound", "pounds"], short: "lb", plural: "lb" },
    pinch: { kind: "other", toBase: null, spellings: ["pinch", "pinches"], short: "pinch", plural: "pinches" },
    clove: { kind: "count", toBase: null, spellings: ["clove", "cloves"], short: "clove", plural: "cloves" },
    can: { kind: "count", toBase: null, spellings: ["can", "cans", "tin", "tins"], short: "can", plural: "cans" },
    piece: {
      kind: "count",
      toBase: null,
      spellings: ["piece", "pieces", "pc", "pcs"],
      short: "piece",
      plural: "pieces",
    },
    slice: { kind: "count", toBase: null, spellings: ["slice", "slices"], short: "slice", plural: "slices" },
    bunch: { kind: "count", toBase: null, spellings: ["bunch", "bunches"], short: "bunch", plural: "bunches" },
    handful: {
      kind: "other",
      toBase: null,
      spellings: ["handful", "handfuls"],
      short: "handful",
      plural: "handfuls",
    },
  },

  caseSensitiveUnits: { T: "tbsp", t: "tsp", c: "cup" },
};
