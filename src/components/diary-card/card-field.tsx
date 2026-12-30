// what: one labelled part of the Diary card (date, rating).
import type { ReactNode } from "react";
import { View } from "react-native";
import { StyleSheet } from "react-native-unistyles";

import { Text } from "@/components/ui/text";

interface Props {
  label: string;
  children: ReactNode;
}

export function CardField({ label, children }: Props) {
  return (
    <View style={styles.field}>
      <Text variant="label" tone="muted">
        {label}
      </Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create(theme => ({
  field: {
    gap: theme.space.xs,
  },
}));
