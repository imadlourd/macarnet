// what: the dark Save button under the rows; Not sure lines are dropped after asking, then the caller decides where to go.
import { useValue } from "@legendapp/state/react";
import { Alert } from "react-native";
import { StyleSheet } from "react-native-unistyles";

import { Pressable } from "@/components/ui/pressable";
import { Text } from "@/components/ui/text";
import { t } from "@/modules/lang";
import { checkUi$, draft$, importActions } from "@/stores/import-store";

interface Props {
  onSaved: (id: string) => void;
}

const readUnsure = () => (draft$.rows.get() ?? []).filter(row => row.kind === "unsure").length;
const readEmpty = () => (draft$.rows.get(true) ?? []).length === 0;

export function SaveRecipeButton({ onSaved }: Props) {
  const saving = useValue(checkUi$.saving);
  const unsure = useValue(readUnsure);
  const empty = useValue(readEmpty);

  const saveNow = async () => {
    const result = await importActions.save();
    if (result === null) return;
    if (result.photoLost) Alert.alert(t.check.photoNotSaved);
    onSaved(result.id);
  };

  const save = () => {
    if (unsure === 0) {
      void saveNow();
      return;
    }
    Alert.alert(t.check.dropUnsureTitle(unsure), t.check.dropUnsureBody, [
      { text: t.check.keepUnsure, style: "cancel" },
      { text: t.check.dropUnsureConfirm, style: "destructive", onPress: () => void saveNow() },
    ]);
  };

  return (
    <Pressable variant="ink" style={styles.save} disabled={saving || empty} onPress={save}>
      <Text variant="label" tone="inverted">
        {t.check.saveRecipe}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create(theme => ({
  save: {
    paddingVertical: theme.space.md,
    borderRadius: theme.radius.lg,
    borderCurve: theme.curve,
  },
}));
