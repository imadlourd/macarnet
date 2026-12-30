// what: the shopping list: a heading per shop section, its lines under it, checked ones last.
import { LegendList } from "@legendapp/list/react-native";
import { StyleSheet } from "react-native-unistyles";

import { ShoppingRow } from "@/components/shopping-row";
import { Text } from "@/components/ui/text";
import { t } from "@/modules/lang";
import { formatAmount } from "@/modules/recipe";
import { groupBySection, type ShopItem } from "@/modules/shopping";
import { shoppingActions } from "@/stores/shopping-store";

type Row = { type: "section"; key: string; label: string } | { type: "item"; key: string; item: ShopItem };

const ESTIMATED_ROW = 44;
const keyOf = (row: Row) => row.key;
const typeOf = (row: Row) => row.type;

interface Props {
  items: ShopItem[];
  onMove: (id: string) => void;
}

export function ShoppingList({ items, onMove }: Props) {
  if (items.length === 0) {
    return (
      <Text tone="muted" style={styles.empty}>
        {t.shopping.empty}
      </Text>
    );
  }

  const rows: Row[] = [];
  for (const group of groupBySection(items)) {
    rows.push({ type: "section", key: `section-${group.section}`, label: t.shopping.sections[group.section] });
    for (const item of group.items) rows.push({ type: "item", key: item.id, item });
  }

  const renderItem = ({ item: row }: { item: Row }) =>
    row.type === "section" ? (
      <Text variant="caption" tone="muted" role="heading" aria-level={2} style={styles.section}>
        {row.label}
      </Text>
    ) : (
      <ShoppingRow
        id={row.item.id}
        amount={row.item.amount === null ? "" : formatAmount(row.item.amount, row.item.unit)}
        name={row.item.name}
        checked={row.item.checked}
        onToggle={shoppingActions.toggle}
        onMove={onMove}
      />
    );

  return (
    <LegendList
      data={rows}
      extraData={rows}
      renderItem={renderItem}
      keyExtractor={keyOf}
      getItemType={typeOf}
      recycleItems
      estimatedItemSize={ESTIMATED_ROW}
      style={styles.list}
    />
  );
}

const styles = StyleSheet.create((theme, rt) => ({
  list: {
    flex: 1,
  },
  section: {
    paddingTop: theme.space.lg,
    paddingBottom: theme.space.xs,
    fontWeight: theme.text.label.fontWeight,
    letterSpacing: theme.space.xs / theme.space.sm,
    textTransform: "uppercase",
  },
  empty: {
    paddingTop: theme.space.lg + rt.insets.bottom,
  },
}));
