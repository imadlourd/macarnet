// what: a Diary day's heading, "TUE 22 DEC".
import { StyleSheet } from "react-native-unistyles";

import { Text } from "@/components/ui/text";

interface Props {
  label: string;
}

export function DayHeader({ label }: Props) {
  return (
    <Text variant="caption" tone="muted" role="heading" aria-level={2} style={styles.day}>
      {label}
    </Text>
  );
}

const styles = StyleSheet.create(theme => ({
  day: {
    paddingTop: theme.space.md,
    paddingBottom: theme.space.sm,
    fontWeight: theme.text.label.fontWeight,
    letterSpacing: theme.space.xs / theme.space.sm,
    textTransform: "uppercase",
  },
}));
