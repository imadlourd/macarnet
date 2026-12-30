import type { ReactNode } from "react";
import { View } from "react-native";
import { StyleSheet } from "react-native-unistyles";

import { Text } from "@/components/ui/text";

interface Props {
  title: string;
  subtitle?: string;
  children?: ReactNode;
}

export function TabScreen({ title, subtitle, children }: Props) {
  return (
    <View style={styles.screen}>
      <View style={styles.heading}>
        <Text variant="display">{title}</Text>
        {subtitle === undefined ? null : (
          <Text variant="caption" tone="muted">
            {subtitle}
          </Text>
        )}
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create((theme, rt) => ({
  screen: {
    flex: 1,
    gap: theme.space.lg,
    backgroundColor: theme.colors.background,
    paddingHorizontal: theme.space.lg,
    paddingTop: rt.insets.top + theme.space.xl,
  },
  heading: {
    gap: theme.space.xs,
  },
}));
