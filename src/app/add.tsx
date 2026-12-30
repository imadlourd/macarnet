import { getStringAsync } from "expo-clipboard";
import { router } from "expo-router";
import { useState } from "react";
import { View } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import { StyleSheet, withUnistyles } from "react-native-unistyles";

import { Icon, type IconName } from "@/components/ui/icon";
import { Pressable } from "@/components/ui/pressable";
import { Text } from "@/components/ui/text";
import { TextInput } from "@/components/ui/text-input";
import { t } from "@/modules/lang";
import { importActions } from "@/stores/import-store";
import { closeScreen } from "@/utils/close-screen";

type Mode = "link" | "text" | "typed";

const MODES: { mode: Mode; icon: IconName; label: string }[] = [
  { mode: "link", icon: "link", label: t.home.pasteLink },
  { mode: "text", icon: "paste", label: t.home.pasteText },
  { mode: "typed", icon: "type", label: t.home.typeRecipe },
];

const ThemedScroll = withUnistyles(KeyboardAwareScrollView, theme => ({ bottomOffset: theme.space.xxxl }));

export default function AddScreen() {
  const [mode, setMode] = useState<Mode>("link");
  const [text, setText] = useState("");

  const go = () => {
    void importActions.start(text);
    router.replace("/check");
  };

  // why: typing a recipe is its own screen, with the sorted rows live under the text box.
  const pick = (next: Mode) => {
    if (next === "typed") router.replace("/editor");
    else setMode(next);
  };

  const paste = () => {
    getStringAsync()
      .then(setText)
      .catch(() => undefined);
  };

  return (
    <View style={styles.screen}>
      <ThemedScroll contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Pressable variant="ghost" style={styles.iconButton} onPress={closeScreen} accessibilityLabel={t.common.close}>
          <Icon name="close" size="regular" tone="default" />
        </Pressable>
        <Text variant="display">{t.home.addTitle}</Text>
        <View style={styles.modes}>
          {MODES.map(option => (
            <Pressable
              key={option.mode}
              variant={option.mode === mode ? "ink" : "surface"}
              style={styles.mode}
              accessibilityState={{ selected: option.mode === mode }}
              onPress={() => pick(option.mode)}
            >
              <Icon name={option.icon} size="regular" tone={option.mode === mode ? "inverted" : "default"} />
              <Text variant="caption" tone={option.mode === mode ? "inverted" : "default"}>
                {option.label}
              </Text>
            </Pressable>
          ))}
        </View>
        {mode === "link" ? (
          <View style={styles.linkRow}>
            <View style={styles.linkInput}>
              <TextInput
                placeholder={t.link.placeholder}
                value={text}
                onChangeText={setText}
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="url"
                inputMode="url"
              />
            </View>
            <Pressable variant="surface" style={styles.pasteButton} onPress={paste}>
              <Text variant="label">{t.link.pasteFromClipboard}</Text>
            </Pressable>
          </View>
        ) : (
          <TextInput
            placeholder={t.paste.placeholder}
            value={text}
            onChangeText={setText}
            multiline
            textAlignVertical="top"
            style={styles.textBox}
          />
        )}
        <Pressable variant="ink" style={styles.go} disabled={text.trim() === ""} onPress={go}>
          <Text variant="label" tone="inverted">
            {mode === "link" ? t.link.getRecipe : t.paste.sortButton}
          </Text>
        </Pressable>
      </ThemedScroll>
    </View>
  );
}

const styles = StyleSheet.create((theme, rt) => ({
  screen: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  content: {
    gap: theme.space.lg,
    paddingTop: rt.insets.top + theme.space.sm,
    paddingBottom: rt.insets.bottom + theme.space.xl,
    paddingHorizontal: theme.space.lg,
  },
  iconButton: {
    alignSelf: "flex-start",
    paddingHorizontal: 0,
  },
  modes: {
    flexDirection: "row",
    gap: theme.space.sm,
  },
  mode: {
    flex: 1,
    gap: theme.space.xs,
    paddingVertical: theme.space.md,
    borderRadius: theme.radius.lg,
    borderCurve: theme.curve,
  },
  linkRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.space.sm,
  },
  linkInput: {
    flex: 1,
  },
  pasteButton: {
    paddingVertical: theme.space.md,
  },
  textBox: {
    minHeight: theme.size.photo,
  },
  go: {
    paddingVertical: theme.space.md,
    borderRadius: theme.radius.lg,
    borderCurve: theme.curve,
  },
}));
