// what: the shopping list's saved shape.
import type { ShopSection, UnitId } from "@/modules/lang";
import type { Amount } from "@/modules/splitter";

export interface ShopItem {
  id: string;
  name: string;
  amount: Amount | null;
  unit: UnitId | null;
  section: ShopSection;
  checked: boolean;
  fromRecipes: string[];
}
