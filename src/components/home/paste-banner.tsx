// what: Home's "Paste this recipe?" banner for recipe-like clipboard text.
import { router } from "expo-router";
import { View } from "react-native";
import { StyleSheet } from "react-native-unistyles";

import { Pressable } from "@/components/ui/pressable";
import { Text } from "@/components/ui/text";
import { useClipboardOffer } from "@/hooks/use-clipboard-offer";
import { t } from "@/modules/lang";
import { clipboardActions } from "@/stores/clipboard-store";
import { importActions } from "@/stores/import-store";

const takeOffer = () => {
  const text = clipboardActions.take();
  if (text === null) return;
  void importActions.start(text);
  router.push("/check");
};

export function PasteBanner() {
  const offer = useClipboardOffer();
  if (offer === null) return null;

  return (
    <View style={styles.banner}>
      <View style={styles.text}>
        <Text variant="label">{t.home.pasteBannerTitle}</Text>
        <Text variant="caption" tone="muted" numberOfLines={2}>
          {offer.trim()}
        </Text>
      </View>
      <Pressable variant="ghost" onPress={clipboardActions.dismiss}>
        <Text variant="label" tone="muted">
          {t.home.pasteBannerDismiss}
        </Text>
      </Pressable>
      <Pressable variant="primary" onPress={takeOffer}>
        <Text variant="label" tone="onAccent">
          {t.home.pasteBannerUse}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create(theme => ({
  banner: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.space.sm,
    padding: theme.space.md,
    borderRadius: theme.radius.lg,
    borderCurve: theme.curve,
    backgroundColor: theme.colors.note,
  },
  text: {
    flex: 1,
    gap: theme.space.xs,
  },
}));
