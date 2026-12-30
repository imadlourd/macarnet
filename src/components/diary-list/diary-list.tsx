// what: the Diary tab's list: day headings and their entries, newest first.
import { LegendList } from "@legendapp/list/react-native";
import { StyleSheet } from "react-native-unistyles";

import { Text } from "@/components/ui/text";
import { type CookEntry, dayHeading, groupByDay } from "@/modules/diary";
import { t } from "@/modules/lang";

import { DayHeader } from "./day-header";
import { EntryRow } from "./entry-row";

type Item = { type: "day"; key: string; label: string } | { type: "entry"; key: string; entry: CookEntry };

const renderItem = ({ item }: { item: Item }) =>
  item.type === "day" ? (
    <DayHeader label={item.label} />
  ) : (
    <EntryRow
      id={item.entry.id}
      recipeId={item.entry.recipeId}
      title={item.entry.title}
      photo={item.entry.photo}
      rating={item.entry.rating}
      notes={item.entry.notes}
    />
  );
const keyOf = (item: Item) => item.key;
const typeOf = (item: Item) => item.type;

const ESTIMATED_ROW = 80;

interface Props {
  entries: CookEntry[];
  today: string;
}

export function DiaryList({ entries, today }: Props) {
  if (entries.length === 0) {
    return (
      <Text tone="muted" style={styles.empty}>
        {t.diary.empty}
      </Text>
    );
  }

  const items: Item[] = [];
  for (const group of groupByDay(entries)) {
    items.push({ type: "day", key: `day-${group.day}`, label: dayHeading(group.day, today) });
    for (const entry of group.entries) items.push({ type: "entry", key: entry.id, entry });
  }

  return (
    <LegendList
      data={items}
      renderItem={renderItem}
      keyExtractor={keyOf}
      getItemType={typeOf}
      recycleItems
      estimatedItemSize={ESTIMATED_ROW}
      style={styles.list}
    />
  );
}

const styles = StyleSheet.create(theme => ({
  list: {
    flex: 1,
  },
  empty: {
    paddingTop: theme.space.lg,
  },
}));
