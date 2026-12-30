// what: the frame shared by Check, Edit and the Recipe editor: a close button over content that clears the keyboard.
import { router } from "expo-router";
import type { ReactNode } from "react";
import { View } from "react-native";
import { KeyboardAvoidingView } from "react-native-keyboard-controller";
import { StyleSheet } from "react-native-unistyles";

import { Icon } from "@/components/ui/icon";
import { Pressable } from "@/components/ui/pressable";
import { t } from "@/modules/lang";

export const closeDraftScreen = () => {
  if (router.canGoBack()) router.back();
  else router.replace("/");
};

interface Props {
  children: ReactNode;
}

export function DraftFrame({ children }: Props) {
  return (
    <KeyboardAvoidingView behavior="padding" style={styles.screen}>
      <View style={styles.topBar}>
        <Pressable
          variant="ghost"
          style={styles.iconButton}
          onPress={closeDraftScreen}
          accessibilityLabel={t.common.close}
        >
          <Icon name="close" size="regular" tone="default" />
        </Pressable>
      </View>
      {children}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create((theme, rt) => ({
  screen: {
    flex: 1,
    gap: theme.space.sm,
    paddingTop: rt.insets.top + theme.space.sm,
    paddingBottom: rt.insets.bottom + theme.space.md,
    paddingHorizontal: theme.space.lg,
    backgroundColor: theme.colors.background,
  },
  topBar: {
    flexDirection: "row",
  },
  iconButton: {
    paddingHorizontal: 0,
  },
}));
