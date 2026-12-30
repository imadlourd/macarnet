// what: one ingredient on the recipe page: the "I have it" dot, the scaled amount, the name, and Missing.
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
  have: boolean;
  onToggle: (id: string) => void;
}

export function IngredientRow({ id, amount, name, have, onToggle }: Props) {
  return (
    <Pressable
      variant="ghost"
      style={styles.row}
      role="checkbox"
      aria-checked={have}
      accessibilityLabel={`${t.recipe.iHaveIt}: ${amount} ${name}`}
      onPress={() => onToggle(id)}
    >
      <View style={styles.dot(have)}>{have ? <Icon name="check" size="small" tone="inverted" /> : null}</View>
      <Text variant="label" style={styles.amount}>
        {amount}
      </Text>
      <Text variant="label" style={styles.name}>
        {name}
      </Text>
      {have ? null : (
        <Text variant="caption" tone="danger" style={styles.missing}>
          {t.recipe.missing}
        </Text>
      )}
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
  dot: (have: boolean) => ({
    width: theme.size.dot,
    height: theme.size.dot,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: theme.radius.pill,
    borderCurve: theme.curve,
    borderWidth: theme.border.mark,
    borderColor: have ? theme.colors.have : theme.colors.border,
    backgroundColor: have ? theme.colors.have : "transparent",
  }),
  amount: {
    minWidth: theme.size.amount,
    fontWeight: theme.text.title.fontWeight,
  },
  name: {
    flex: 1,
    fontWeight: theme.text.body.fontWeight,
  },
  missing: {
    fontWeight: theme.text.title.fontWeight,
    textTransform: "uppercase",
  },
}));
