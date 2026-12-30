import { describe, expect, test } from "bun:test";

import { lang, t, type ShopSection, type UnitId } from "@/modules/lang";

const UNIT_IDS: UnitId[] = [
  "g",
  "kg",
  "mg",
  "ml",
  "l",
  "tsp",
  "tbsp",
  "cup",
  "floz",
  "oz",
  "lb",
  "pinch",
  "clove",
  "can",
  "piece",
  "slice",
  "bunch",
  "handful",
];
const SECTIONS: ShopSection[] = ["produce", "meat", "dairy", "bakery", "spices", "pantry", "frozen", "other"];

describe("units", () => {
  test("every unit spelling maps to one unit", () => {
    const seen = new Map<string, string>();
    for (const [id, u] of Object.entries(lang.units)) {
      for (const s of u.spellings) {
        expect(seen.get(s.toLowerCase())).toBeUndefined();
        seen.set(s.toLowerCase(), id);
      }
    }
    expect(seen.get("tablespoons")).toBe("tbsp");
    expect(seen.get("grams")).toBe("g");
    expect(seen.get("cloves")).toBe("clove");
  });

  test("every unit id is defined with a short and plural name", () => {
    expect(Object.keys(lang.units).sort()).toEqual([...UNIT_IDS].sort());
    for (const u of Object.values(lang.units)) {
      expect(u.short.length).toBeGreaterThan(0);
      expect(u.plural.length).toBeGreaterThan(0);
    }
  });

  test("conversion factors", () => {
    expect(lang.units.g.toBase).toBe(1);
    expect(lang.units.kg.toBase).toBe(1000);
    expect(lang.units.ml.toBase).toBe(1);
    expect(lang.units.l.toBase).toBe(1000);
    expect(lang.units.tsp.toBase).toBe(4.92892);
    expect(lang.units.tbsp.toBase).toBe(14.7868);
    expect(lang.units.cup.toBase).toBe(236.588);
    expect(lang.units.floz.toBase).toBe(29.5735);
    expect(lang.units.oz.toBase).toBe(28.3495);
    expect(lang.units.lb.toBase).toBe(453.592);
    expect(lang.units.pinch.toBase).toBeNull();
    expect(lang.units.clove.toBase).toBeNull();
    expect(lang.units.tsp.kind).toBe("volume");
    expect(lang.units.lb.kind).toBe("mass");
    expect(lang.units.piece.kind).toBe("count");
  });

  test("single-letter T and t are case-sensitive, not spellings", () => {
    expect(lang.caseSensitiveUnits).toEqual({ T: "tbsp", t: "tsp", c: "cup" });
    for (const u of Object.values(lang.units)) {
      expect(u.spellings).not.toContain("T");
      expect(u.spellings).not.toContain("t");
      expect(u.spellings).not.toContain("c");
    }
  });
});

describe("normalizeName", () => {
  test("folds plural and case", () => {
    expect(lang.normalizeName("Onions")).toBe("onion");
    expect(lang.normalizeName("tomatoes")).toBe("tomato");
    expect(lang.normalizeName("Eggs ")).toBe("egg");
  });
  test("-ies words keep the right stem", () => {
    const cases: [string, string][] = [
      ["chilies", "chili"],
      ["cookies", "cookie"],
      ["pies", "pie"],
      ["berries", "berry"],
      ["anchovies", "anchovy"],
      ["glass", "glass"],
      ["glasses", "glass"],
      ["leaves", "leaf"],
      ["potatoes", "potato"],
    ];
    for (const [input, expected] of cases) expect(lang.normalizeName(input)).toBe(expected);
  });
  test("handles other plural shapes and leaves singulars alone", () => {
    expect(lang.normalizeName("berries")).toBe("berry");
    expect(lang.normalizeName("Leaves")).toBe("leaf");
    expect(lang.normalizeName("potatoes")).toBe("potato");
    expect(lang.normalizeName("rice")).toBe("rice");
    expect(lang.normalizeName("hummus")).toBe("hummus");
    expect(lang.normalizeName("molasses")).toBe("molasses");
    expect(lang.normalizeName("  Olive   Oil ")).toBe("olive oil");
  });
});

describe("word lists", () => {
  test("number words", () => {
    expect(lang.numberWords.half).toBe(0.5);
    expect(lang.numberWords.a).toBe(1);
    expect(lang.numberWords.dozen).toBe(12);
    expect(lang.numberWords.one).toBe(1);
    expect(lang.numberWords.twelve).toBe(12);
  });
  test("section and junk words", () => {
    expect(lang.sectionWords.ingredients).toContain("ingredients");
    expect(lang.sectionWords.steps).toContain("method");
    expect(lang.junkWords).toContain("subscribe");
    expect(lang.timerVerbs).toContain("simmer");
  });
  test("every shop section has a word list", () => {
    expect(Object.keys(lang.shopSections).sort()).toEqual([...SECTIONS].sort());
    expect(lang.shopSections.produce).toContain("onion");
    expect(lang.shopSections.dairy).toContain("butter");
    expect(lang.shopSections.other).toEqual([]);
  });
});

describe("ui strings", () => {
  test("tabs and exact copy named by the spec", () => {
    expect(t).toBe(lang.ui);
    expect(t.tabs).toEqual({ recipes: "Recipes", shopping: "Shopping", diary: "Diary", settings: "Settings" });
    expect(t.check.title).toBe("Check it's right");
    expect(t.link.noRecipeFound).toBe("No recipe found on this page");
    expect(t.link.pasteTextInstead).toBe("Paste text instead");
    expect(t.link.noWrittenRecipe).toBe("This video has no written recipe");
    expect(t.link.socialNoShare).toBe("These links don't share the recipe. Copy the caption and paste it here");
    expect(t.cook.stopTitle).toBe("Stop cooking?");
    expect(t.home.pasteBannerTitle).toBe("Paste this recipe?");
    expect(t.timer.defaultName).toBe("Timer");
    expect(t.recipe.haveEverything).toBe("Do I have everything?");
  });
  test("function strings", () => {
    expect(t.check.unsureCount(1)).toBe("1 line looks unsure");
    expect(t.check.unsureCount(2)).toBe("2 lines look unsure");
    expect(t.check.dropUnsureTitle(1)).toBe("Drop 1 unsure line?");
    expect(t.check.dropUnsureTitle(3)).toBe("Drop 3 unsure lines?");
    expect(t.cook.stepOf(3, 7)).toBe("STEP 3 / 7");
    expect(t.timer.done("Simmer")).toBe("Simmer is done");
  });
  test("no emoji in any string", () => {
    const emoji = /\p{Extended_Pictographic}/u;
    const walk = (v: unknown): void => {
      if (typeof v === "string") expect(emoji.test(v)).toBe(false);
      else if (typeof v === "function") expect(emoji.test((v as (...a: number[]) => string)(2, 3, 4))).toBe(false);
      else if (v && typeof v === "object") Object.values(v).forEach(walk);
    };
    walk(lang.ui);
  });
});

describe("settings size", () => {
  test("shows bytes, kilobytes and megabytes", () => {
    expect(t.settings.size(512)).toBe("512 B");
    expect(t.settings.size(2048)).toBe("2 KB");
    expect(t.settings.size(5.5 * 1024 * 1024)).toBe("5.5 MB");
  });
});
