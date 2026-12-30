// what: the "− 6 servings +" stepper; a recipe that gives no servings steps a factor instead ("2×").
import { View } from "react-native";
import { StyleSheet } from "react-native-unistyles";

import { Icon } from "@/components/ui/icon";
import { Pressable } from "@/components/ui/pressable";
import { Text } from "@/components/ui/text";
import { t } from "@/modules/lang";

interface Props {
  value: number;
  isFactor: boolean;
  onChange: (value: number) => void;
}

const MIN = 1;

export function ServingsStepper({ value, isFactor, onChange }: Props) {
  return (
    <View style={styles.stepper}>
      <Pressable
        variant="surface"
        style={styles.button}
        disabled={value <= MIN}
        accessibilityLabel={t.recipe.fewerServings}
        onPress={() => onChange(Math.max(MIN, value - 1))}
      >
        <Icon name="minus" size="small" tone={value <= MIN ? "muted" : "default"} />
      </Pressable>
      <Text variant="label" style={styles.value}>
        {isFactor ? t.recipe.servingsTimes(value) : t.recipe.servingsLabel(value)}
      </Text>
      <Pressable
        variant="surface"
        style={styles.button}
        accessibilityLabel={t.recipe.moreServings}
        onPress={() => onChange(value + 1)}
      >
        <Icon name="add" size="small" tone="default" />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create(theme => ({
  stepper: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: theme.space.xs,
    borderRadius: theme.radius.lg,
    borderCurve: theme.curve,
    backgroundColor: theme.colors.background,
  },
  button: {
    width: theme.size.stepButton,
    height: theme.size.stepButton,
    paddingVertical: 0,
    paddingHorizontal: 0,
    borderRadius: theme.radius.md,
    borderCurve: theme.curve,
  },
  value: {
    fontWeight: theme.text.title.fontWeight,
  },
}));
