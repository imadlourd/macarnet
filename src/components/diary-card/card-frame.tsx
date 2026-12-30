// what: the Diary card's screen: a close button, a heading and the fields, kept above the keyboard.
import type { ReactNode } from "react";
import { View } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import { StyleSheet, withUnistyles } from "react-native-unistyles";

import { Icon } from "@/components/ui/icon";
import { Pressable } from "@/components/ui/pressable";
import { Text } from "@/components/ui/text";
import { t } from "@/modules/lang";

const ThemedScroll = withUnistyles(KeyboardAwareScrollView, theme => ({ bottomOffset: theme.space.xxxl * 2 }));

interface Props {
  title: string;
  onClose: () => void;
  children: ReactNode;
}

export function CardFrame({ title, onClose, children }: Props) {
  return (
    <View style={styles.screen}>
      <View style={styles.topBar}>
        <Pressable variant="ghost" style={styles.close} onPress={onClose} accessibilityLabel={t.common.close}>
          <Icon name="close" size="regular" tone="default" />
        </Pressable>
      </View>
      <ThemedScroll contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text variant="display" role="heading" aria-level={1}>
          {title}
        </Text>
        {children}
      </ThemedScroll>
    </View>
  );
}

const styles = StyleSheet.create((theme, rt) => ({
  screen: {
    flex: 1,
    paddingTop: rt.insets.top + theme.space.sm,
    backgroundColor: theme.colors.background,
  },
  topBar: {
    flexDirection: "row",
    paddingHorizontal: theme.space.lg,
  },
  close: {
    paddingHorizontal: 0,
  },
  content: {
    gap: theme.space.lg,
    padding: theme.space.lg,
    paddingBottom: rt.insets.bottom + theme.space.xl,
  },
}));
