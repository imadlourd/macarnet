import { beforeEach, describe, expect, test } from "bun:test";

import type { Ingredient } from "@/modules/recipe";
import { migrateShopping, shopping$, shoppingActions } from "@/stores/shopping-store";

const ing = (id: string, name: string, value: number | null, unit: Ingredient["unit"]): Ingredient => ({
  id,
  name,
  amount: value === null ? null : { kind: "exact", value },
  unit,
  note: null,
  raw: name,
});

const all = () => Object.values(shopping$.items.get());

beforeEach(() => {
  shoppingActions.reset();
});

describe("addToList", () => {
  test("scales by the factor and merges the second recipe into the first", () => {
    shoppingActions.addToList({ id: "r1" }, [ing("a", "butter", 100, "g"), ing("b", "onions", 1, null)], 2);
    shoppingActions.addToList({ id: "r2" }, [ing("c", "butter", 150, "g")], 1);

    expect(all()).toHaveLength(2);
    const butter = all().find(item => item.name === "butter");
    expect(butter).toMatchObject({ amount: { kind: "exact", value: 350 }, fromRecipes: ["r1", "r2"] });
  });
});

describe("addByHand", () => {
  test("reads the amount from the typed text and ignores blanks", () => {
    shoppingActions.addByHand("2 lemons");
    shoppingActions.addByHand("   ");
    shoppingActions.addByHand("2");
    shoppingActions.addByHand(",");

    expect(all()).toHaveLength(1);
    expect(all()[0]).toMatchObject({ name: "lemons", amount: { kind: "exact", value: 2 }, section: "produce" });
  });
});

describe("check, move and clear", () => {
  test("toggle flips a line and clearChecked drops only checked ones", () => {
    shoppingActions.addByHand("milk");
    shoppingActions.addByHand("bread");
    const milk = all().find(item => item.name === "milk");
    if (milk === undefined) throw new Error("no milk");

    shoppingActions.toggle(milk.id);
    expect(all().find(item => item.name === "milk")?.checked).toBe(true);
    shoppingActions.clearChecked();

    expect(all().map(item => item.name)).toEqual(["bread"]);
  });

  test("moveTo changes the section and teaches the word for next time", () => {
    shoppingActions.addByHand("sumac");
    const sumac = all()[0];
    if (sumac === undefined) throw new Error("no sumac");

    shoppingActions.moveTo(sumac.id, "spices");
    shoppingActions.addByHand("Sumac");

    expect(all().map(item => item.section)).toEqual(["spices"]);
    expect(shopping$.sectionFor.get()).toEqual({ sumac: "spices" });
  });
});

describe("migrateShopping", () => {
  test("keeps old stored items and fills the missing fields", () => {
    const old = { items: { a: { id: "a", name: "milk", amount: null, unit: null, section: "dairy", checked: false } } };

    expect(migrateShopping(old).items.a).toMatchObject({ name: "milk", fromRecipes: [] });
    expect(migrateShopping({ items: { b: { id: "b" }, c: "junk", d: { id: "d", name: 5 } } }).items).toEqual({});
    const odd = { id: "o", name: "milk", amount: null, unit: null, section: "dairy" };
    const loaded = migrateShopping({ items: { o: odd, p: { ...odd, id: "p", checked: "yes" } } }).items;
    expect(loaded.o?.checked).toBe(false);
    expect(loaded.p?.checked).toBe(false);
    expect(migrateShopping(null)).toEqual({ items: {}, sectionFor: {} });
  });
});
