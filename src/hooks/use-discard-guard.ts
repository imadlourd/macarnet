// what: asks "Discard changes?" before a screen with unsaved changes closes, by button or back.
import { useValue } from "@legendapp/state/react";
import { usePreventRemove } from "expo-router";
import { Alert } from "react-native";

import { t } from "@/modules/lang";
import { importActions, readUnsavedEdits } from "@/stores/import-store";

// why: a save closes the screen a moment before the screen re-renders clean, so the guard asks `stillDirty` then.
export const useLeaveGuard = (dirty: boolean, stillDirty: () => boolean, onDiscard?: () => void) => {
  usePreventRemove(dirty, ({ repeat }) => {
    if (!stillDirty()) {
      repeat();
      return;
    }
    Alert.alert(t.editor.discardTitle, t.editor.discardBody, [
      { text: t.editor.keepEditing, style: "cancel" },
      {
        text: t.editor.discardConfirm,
        style: "destructive",
        onPress: () => {
          onDiscard?.();
          repeat();
        },
      },
    ]);
  });
};

// what: the guard for Edit and the Recipe editor, whose unsaved changes live in the Draft.
export const useDiscardGuard = () => {
  const dirty = useValue(readUnsavedEdits);
  useLeaveGuard(dirty, readUnsavedEdits, importActions.markClean);
};
