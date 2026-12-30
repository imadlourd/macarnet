// what: a settings row with a label and a Material switch on the right.
import { Host, Switch } from "@expo/ui/jetpack-compose";
import { semantics } from "@expo/ui/jetpack-compose/modifiers";
import type { Observable } from "@legendapp/state";
import { useValue } from "@legendapp/state/react";
import { View } from "react-native";
import { StyleSheet, withUnistyles } from "react-native-unistyles";

import { Text } from "@/components/ui/text";

interface Props {
  label: string;
  value: Observable<boolean>;
  onChange: (value: boolean) => void;
}

const ThemedSwitch = withUnistyles(Switch, theme => ({
  colors: {
    checkedThumbColor: theme.colors.card,
    checkedTrackColor: theme.colors.have,
    uncheckedThumbColor: theme.colors.textMuted,
    uncheckedTrackColor: theme.colors.card,
    uncheckedBorderColor: theme.colors.border,
  },
}));

export function SwitchRow({ label, value, onChange }: Props) {
  const on = useValue(value);
  return (
    <View style={styles.row}>
      <Text variant="label" style={styles.label}>
        {label}
      </Text>
      <Host matchContents>
        <ThemedSwitch value={on} onCheckedChange={onChange} modifiers={[semantics({ contentDescription: label })]} />
      </Host>
    </View>
  );
}

const styles = StyleSheet.create(theme => ({
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: theme.space.md,
  },
  label: {
    flex: 1,
  },
}));
