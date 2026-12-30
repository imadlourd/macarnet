// what: a settings row with a label above a Material segmented control, one choice at a time.
import { Host, SegmentedButton, SingleChoiceSegmentedButtonRow, Text as NativeText } from "@expo/ui/jetpack-compose";
import { semantics } from "@expo/ui/jetpack-compose/modifiers";
import { View } from "react-native";
import { StyleSheet, withUnistyles } from "react-native-unistyles";

import { Text } from "@/components/ui/text";

interface Option<T extends string> {
  value: T;
  label: string;
}

interface Props<T extends string> {
  label: string;
  value: T;
  options: Option<T>[];
  onChange: (value: T) => void;
}

const ThemedButton = withUnistyles(SegmentedButton, theme => ({
  colors: {
    activeContainerColor: theme.colors.accent,
    activeContentColor: theme.colors.onAccent,
    activeBorderColor: theme.colors.accent,
    inactiveContainerColor: theme.colors.card,
    inactiveContentColor: theme.colors.text,
    inactiveBorderColor: theme.colors.border,
  },
}));

export function SegmentedField<T extends string>({ label, value, options, onChange }: Props<T>) {
  return (
    <View style={styles.field}>
      <Text variant="label">{label}</Text>
      <Host matchContents={{ vertical: true }} style={styles.host}>
        <SingleChoiceSegmentedButtonRow modifiers={[semantics({ contentDescription: label })]}>
          {options.map(option => (
            <ThemedButton key={option.value} selected={option.value === value} onClick={() => onChange(option.value)}>
              <SegmentedButton.Label>
                <NativeText>{option.label}</NativeText>
              </SegmentedButton.Label>
            </ThemedButton>
          ))}
        </SingleChoiceSegmentedButtonRow>
      </Host>
    </View>
  );
}

const styles = StyleSheet.create(theme => ({
  field: {
    gap: theme.space.sm,
  },
  host: {
    alignSelf: "stretch",
  },
}));
