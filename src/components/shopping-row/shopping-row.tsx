// what: one shopping line: a check dot, the amount and the name; tap to check off, long-press to move it.
import { View } from "react-native";
import { StyleSheet } from "react-native-unistyles";

import { Icon } from "@/components/ui/icon";
import { Pressable } from "@/components/ui/pressable";
import { Text } from "@/components/ui/text";
import { t } from "@/modules/lang";

interface Props {
  id: string;
  amount: string;
  name: string;
  checked: boolean;
  onToggle: (id: string) => void;
  onMove: (id: string) => void;
}

export function ShoppingRow({ id, amount, name, checked, onToggle, onMove }: Props) {
  return (
    <Pressable
      variant="ghost"
      style={styles.row}
      role="checkbox"
      aria-checked={checked}
      accessibilityLabel={`${amount} ${name}`.trim()}
      accessibilityHint={t.shopping.moveTo}
      onPress={() => onToggle(id)}
      onLongPress={() => onMove(id)}
    >
      <View style={styles.dot(checked)}>{checked ? <Icon name="check" size="small" tone="inverted" /> : null}</View>
      {amount === "" ? null : (
        <Text variant="label" tone={checked ? "muted" : "default"} style={styles.amount(checked)}>
          {amount}
        </Text>
      )}
      <Text tone={checked ? "muted" : "default"} style={styles.name(checked)}>
        {name}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create(theme => ({
  row: {
    flexDirection: "row",
    justifyContent: "flex-start",
    alignItems: "center",
    gap: theme.space.sm,
    paddingVertical: theme.space.sm,
    paddingHorizontal: 0,
    borderRadius: 0,
    borderCurve: theme.curve,
    borderBottomWidth: theme.border.thin,
    borderBottomColor: theme.colors.border,
  },
  dot: (checked: boolean) => ({
    width: theme.size.dot,
    height: theme.size.dot,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: theme.radius.pill,
    borderCurve: theme.curve,
    borderWidth: theme.border.mark,
    borderColor: checked ? theme.colors.have : theme.colors.border,
    backgroundColor: checked ? theme.colors.have : "transparent",
  }),
  amount: (checked: boolean) => ({
    fontWeight: theme.text.title.fontWeight,
    textDecorationLine: checked ? "line-through" : "none",
  }),
  name: (checked: boolean) => ({
    flex: 1,
    textDecorationLine: checked ? "line-through" : "none",
  }),
}));
