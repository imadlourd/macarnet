// what: the inline editor of one Check row; every keystroke reaches the Draft, so a save or a tap elsewhere keeps it.
import { useEffect, useState } from "react";
import { View } from "react-native";
import { StyleSheet } from "react-native-unistyles";

import { TextInput } from "@/components/ui/text-input";
import { draftActions } from "@/stores/draft-rows";
import { checkUi$ } from "@/stores/import-store";

interface Props {
  id: string;
  text: string;
}

const finishEditing = (id: string, text: string) => {
  if (text.trim() === "") draftActions.deleteRow(id);
  draftActions.editRow(null);
};

export function RowEditor({ id, text }: Props) {
  // why: the input is seeded once; feeding each stored keystroke back as its text would move the cursor.
  const [initialText] = useState(text);

  // why: a row recycled away mid-edit never ends editing, and would grab the keyboard again on scrolling back.
  useEffect(
    () => () => {
      if (checkUi$.editingRowId.peek() === id) draftActions.editRow(null);
    },
    [id]
  );

  return (
    <View style={styles.editor}>
      <TextInput
        defaultValue={initialText}
        autoFocus
        multiline
        submitBehavior="blurAndSubmit"
        onChangeText={value => draftActions.setText(id, value)}
        onEndEditing={event => finishEditing(id, event.nativeEvent.text)}
      />
    </View>
  );
}

const styles = StyleSheet.create(theme => ({
  editor: {
    flex: 1,
    paddingVertical: theme.space.xs,
  },
}));
