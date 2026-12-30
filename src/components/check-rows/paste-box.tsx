// what: the "Paste text instead" box shown when a link gives no recipe; its text starts a new import.
import { useState } from "react";
import { View } from "react-native";
import { StyleSheet } from "react-native-unistyles";

import { Pressable } from "@/components/ui/pressable";
import { Text } from "@/components/ui/text";
import { TextInput } from "@/components/ui/text-input";
import { t } from "@/modules/lang";
import { importActions } from "@/stores/import-store";

export function PasteBox() {
  const [text, setText] = useState("");

  return (
    <View style={styles.box}>
      <TextInput
        label={t.link.pasteTextInstead}
        placeholder={t.paste.placeholder}
        value={text}
        onChangeText={setText}
        multiline
        textAlignVertical="top"
        style={styles.input}
      />
      <Pressable variant="ink" disabled={text.trim() === ""} onPress={() => void importActions.start(text)}>
        <Text variant="label" tone="inverted">
          {t.paste.sortButton}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create(theme => ({
  box: {
    gap: theme.space.md,
  },
  input: {
    minHeight: theme.size.photo,
  },
}));
