import { describe, expect, test } from "bun:test";

import { migrateDiary } from "@/stores/diary-store";
import { migrateRecipes } from "@/stores/recipes-store";
import { migrateSettings, type SettingsState } from "@/stores/settings-store";
import { migrateShopping } from "@/stores/shopping-store";

const BROKEN: unknown[][] = [null, undefined, 5, "text", [], true].map(value => [value]);

describe("corrupt stored records load as the empty default", () => {
  test.each(BROKEN)("recipes, diary and shopping from %p", (broken: unknown) => {
    expect(migrateRecipes(broken as never)).toEqual({ byId: {} });
    expect(migrateDiary(broken as never)).toEqual({ byId: {} });
    expect(migrateShopping(broken as never)).toEqual({ items: {}, sectionFor: {} });
  });

  test("a missing or wrong-typed map becomes empty and non-object entries are dropped", () => {
    expect(migrateRecipes({ byId: null })).toEqual({ byId: {} });
    expect(migrateDiary({ byId: { e1: null, e2: { id: "e2" } } })).toEqual({ byId: { e2: { id: "e2" } } } as never);
    expect(migrateShopping({ items: [] })).toEqual({ items: {}, sectionFor: {} });
    expect(migrateShopping({ items: { a: 1 }, sectionFor: { milk: "dairy", bad: 3 } })).toEqual({
      items: {},
      sectionFor: { milk: "dairy" },
    });
  });
});

describe("migrateSettings validation", () => {
  const defaults: SettingsState = { ratingStyle: "fork", lightCook: false, wave: false, units: "metric" };

  test.each(BROKEN)("%p loads as the defaults", (broken: unknown) => {
    expect(migrateSettings(broken as never)).toEqual(defaults);
  });

  test("an unknown ratingStyle or units falls back for that field only", () => {
    expect(migrateSettings({ ratingStyle: "stars", units: "imperial", wave: true })).toEqual({
      ...defaults,
      wave: true,
    });
  });

  test("non-boolean lightCook and wave fall back", () => {
    expect(migrateSettings({ lightCook: "yes", wave: 1, units: "us" })).toEqual({ ...defaults, units: "us" });
  });
});
