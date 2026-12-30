import { describe, expect, test } from "bun:test";

import type { ShopItem } from "@/modules/shopping";
import { shareText } from "@/modules/shopping/share-text";

const item = (over: Partial<ShopItem>): ShopItem => ({
  id: over.name ?? "x",
  name: "x",
  amount: null,
  unit: null,
  section: "other",
  checked: false,
  fromRecipes: [],
  ...over,
});

describe("shareText", () => {
  test("groups by section in order, one item per line, unchecked only", () => {
    const text = shareText([
      item({ name: "butter", amount: { kind: "exact", value: 350 }, unit: "g", section: "dairy" }),
      item({ name: "onions", amount: { kind: "exact", value: 3 }, section: "produce" }),
      item({ name: "milk", section: "dairy", checked: true }),
      item({ name: "salt", section: "spices" }),
    ]);

    expect(text).toBe("Fruit & veg\n- 3 onions\n\nDairy & eggs\n- 350 g butter\n\nSpices & herbs\n- salt");
  });

  test("an empty list is an empty string", () => {
    expect(shareText([])).toBe("");
    expect(shareText([item({ checked: true })])).toBe("");
  });
});
