// what: the top of the Edit screen: its heading, the hint and the recipe's title.
import { useState } from "react";
import { View } from "react-native";
import { StyleSheet } from "react-native-unistyles";

import { Text } from "@/components/ui/text";
import { TextInput } from "@/components/ui/text-input";
import { t } from "@/modules/lang";
import { draftActions } from "@/stores/draft-rows";
import { draft$ } from "@/stores/import-store";

export function EditHeader() {
  // why: the title box is seeded once; feeding each stored keystroke back as its text would move the cursor.
  const [initialTitle] = useState(() => draft$.title.peek() ?? "");

  return (
    <View style={styles.header}>
      <Text variant="title">{t.recipe.editTitle}</Text>
      <Text variant="caption" tone="muted">
        {t.check.hint}
      </Text>
      <TextInput
        label={t.check.titleField}
        defaultValue={initialTitle}
        onChangeText={draftActions.setTitle}
        multiline
        submitBehavior="blurAndSubmit"
      />
    </View>
  );
}

const styles = StyleSheet.create(theme => ({
  header: {
    gap: theme.space.sm,
    paddingBottom: theme.space.md,
  },
}));
