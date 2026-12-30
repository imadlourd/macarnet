// what: the unchecked list as plain text grouped by section, for Android's share menu.
import { t } from "@/modules/lang";
import { formatAmount } from "@/modules/recipe";

import { groupBySection } from "./sections";
import type { ShopItem } from "./types";

const lineOf = (item: ShopItem): string => {
  const amount = item.amount === null ? "" : formatAmount(item.amount, item.unit);
  return `- ${amount === "" ? "" : `${amount} `}${item.name}`;
};

export const shareText = (items: ShopItem[]): string =>
  groupBySection(items.filter(item => !item.checked))
    .map(group => [t.shopping.sections[group.section], ...group.items.map(lineOf)].join("\n"))
    .join("\n\n");
