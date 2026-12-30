import { useLocalSearchParams } from "expo-router";
import { useEffect } from "react";

import { AddRowButton, closeDraftScreen, DraftFrame, DraftRows, EditHeader } from "@/components/check-rows";
import { useDiscardGuard } from "@/hooks/use-discard-guard";
import { useImport } from "@/hooks/use-import";
import { readRecipe } from "@/hooks/use-store-values";
import { importActions } from "@/stores/import-store";

export default function EditRecipeScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { hasDraft, rowIds } = useImport();
  useDiscardGuard();

  // why: the saved recipe is loaded into the same Draft the Check screen edits, and leaving drops it unsaved.
  useEffect(() => {
    const recipe = readRecipe(id);
    if (recipe === undefined) closeDraftScreen();
    else importActions.edit(recipe);
    return () => importActions.reset();
  }, [id]);

  return (
    <DraftFrame>
      {hasDraft ? (
        <DraftRows rowIds={rowIds} header={EditHeader} footer={AddRowButton} keepEndInView onSaved={closeDraftScreen} />
      ) : null}
    </DraftFrame>
  );
}
