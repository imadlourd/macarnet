// what: Home's filter chips: All (with the count), Quick, then each tag.
import { LegendList } from "@legendapp/list/react-native";
import { StyleSheet } from "react-native-unistyles";

import { Pressable } from "@/components/ui/pressable";
import { Text } from "@/components/ui/text";
import type { Chip } from "@/modules/recipe";

interface Props {
  chips: Chip[];
  active: string;
  onPick: (id: string) => void;
}

const keyOf = (chip: Chip) => chip.id;

export function FilterChips({ chips, active, onPick }: Props) {
  const renderChip = ({ item }: { item: Chip }) => (
    <Pressable
      variant={item.id === active ? "ink" : "surface"}
      style={styles.chip(item.id === chips[chips.length - 1]?.id)}
      accessibilityState={{ selected: item.id === active }}
      onPress={() => onPick(item.id)}
    >
      <Text variant="caption" tone={item.id === active ? "inverted" : "muted"}>
        {item.label}
      </Text>
    </Pressable>
  );

  return (
    <LegendList
      data={chips}
      renderItem={renderChip}
      keyExtractor={keyOf}
      extraData={active}
      horizontal
      recycleItems
      estimatedItemSize={72}
      showsHorizontalScrollIndicator={false}
      style={styles.list}
    />
  );
}

const styles = StyleSheet.create(theme => ({
  list: {
    flexGrow: 0,
  },
  // why: a list item cannot take gap from its parent, so each chip but the last keeps its own space after it.
  chip: (last: boolean) => ({
    marginEnd: last ? 0 : theme.space.sm,
    paddingVertical: theme.space.xs,
    paddingHorizontal: theme.space.md,
    borderRadius: theme.radius.pill,
    borderCurve: theme.curve,
  }),
}));
