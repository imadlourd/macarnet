// what: the Metric / US cups segment; it starts from Settings and only changes this page.
import { View } from "react-native";
import { StyleSheet } from "react-native-unistyles";

import { Pressable } from "@/components/ui/pressable";
import { Text } from "@/components/ui/text";
import { t } from "@/modules/lang";
import type { UnitSystem } from "@/modules/recipe";

const OPTIONS: { system: UnitSystem; label: string }[] = [
  { system: "metric", label: t.recipe.metric },
  { system: "us", label: t.recipe.us },
];

interface Props {
  value: UnitSystem;
  onChange: (system: UnitSystem) => void;
}

export function UnitsSwitch({ value, onChange }: Props) {
  return (
    <View style={styles.segment} role="radiogroup">
      {OPTIONS.map(option => (
        <Pressable
          key={option.system}
          variant={option.system === value ? "surface" : "ghost"}
          style={styles.option}
          role="radio"
          aria-checked={option.system === value}
          onPress={() => onChange(option.system)}
        >
          <Text
            variant="caption"
            tone={option.system === value ? "default" : "muted"}
            style={styles.label(option.system === value)}
          >
            {option.label}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create(theme => ({
  segment: {
    flexDirection: "row",
    padding: theme.space.xs,
    borderRadius: theme.radius.md,
    borderCurve: theme.curve,
    backgroundColor: theme.colors.background,
  },
  option: {
    flex: 1,
    paddingVertical: theme.space.xs,
    borderRadius: theme.radius.sm,
    borderCurve: theme.curve,
  },
  label: (on: boolean) => ({
    fontWeight: on ? theme.text.title.fontWeight : theme.text.caption.fontWeight,
  }),
}));
