// what: the shopping list, plus the section the user taught each word.
import { observable } from "@legendapp/state";

import { persist } from "@/lib/storage";
import { lang, type ShopSection } from "@/modules/lang";
import { type Ingredient, scaleAmount } from "@/modules/recipe";
import { mergeInto, type ShopItem } from "@/modules/shopping";
import { parseIngredient } from "@/modules/splitter";
import { filterEntries, isRecord } from "@/utils/is-record";

interface ShoppingState {
  items: Record<string, ShopItem>;
  sectionFor: Record<string, ShopSection>;
}

const initialState = (): ShoppingState => ({ items: {}, sectionFor: {} });

export const shopping$ = observable<ShoppingState>(initialState());

const isItem = (entry: unknown): entry is ShopItem =>
  isRecord(entry) && typeof entry.id === "string" && typeof entry.name === "string";
const isSection = (entry: unknown): entry is ShopSection => typeof entry === "string";

// why: an install from before a field existed gets that field's default, never undefined.
type Stored = Omit<ShopItem, "checked" | "fromRecipes"> & { checked?: unknown; fromRecipes?: unknown };

const withDefaults = (item: Stored): ShopItem => ({
  ...item,
  checked: item.checked === true,
  fromRecipes: Array.isArray(item.fromRecipes) ? item.fromRecipes.filter(id => typeof id === "string") : [],
});

export const migrateShopping = (stored: unknown): ShoppingState => {
  const record = isRecord(stored) ? stored : {};
  const items = filterEntries(record.items, isItem);
  return {
    items: Object.fromEntries(Object.entries(items).map(([id, item]) => [id, withDefaults(item)])),
    sectionFor: filterEntries(record.sectionFor, isSection),
  };
};

persist(shopping$, "shopping", migrateShopping);

type NewLine = Parameters<typeof mergeInto>[1][number];

const addLines = (lines: NewLine[]) => {
  const merged = mergeInto(Object.values(shopping$.items.peek()), lines, shopping$.sectionFor.peek());
  shopping$.items.set(Object.fromEntries(merged.map(item => [item.id, item])));
};

export const shoppingActions = {
  // why: the recipe page's "+ N to list"; amounts follow the servings the person chose.
  addToList: (recipe: { id: string }, ingredients: Ingredient[], factor: number) => {
    addLines(
      ingredients.map(ingredient => ({
        name: ingredient.name,
        amount: ingredient.amount === null ? null : scaleAmount(ingredient.amount, factor),
        unit: ingredient.unit,
        fromRecipes: [recipe.id],
      }))
    );
  },

  addByHand: (text: string) => {
    const { name, amount, unit } = parseIngredient(text.trim());
    if (!/\p{L}/u.test(name)) return;
    addLines([{ name, amount, unit, fromRecipes: [] }]);
  },

  toggle: (id: string) => {
    const item = shopping$.items[id];
    if (item?.peek() === undefined) return;
    item.checked.set(value => !value);
  },

  // why: moving a line teaches its name, so the next one lands there without being moved again.
  moveTo: (id: string, section: ShopSection) => {
    const item = shopping$.items[id];
    const stored = item?.peek();
    if (item === undefined || stored === undefined) return;
    item.section.set(section);
    shopping$.sectionFor.assign({ [lang.normalizeName(stored.name)]: section });
  },

  clearChecked: () => {
    const kept = Object.values(shopping$.items.peek()).filter(item => !item.checked);
    shopping$.items.set(Object.fromEntries(kept.map(item => [item.id, item])));
  },

  reset: () => {
    shopping$.set(initialState());
  },
};
