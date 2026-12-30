import { router } from "expo-router";
import { useEffect } from "react";

import { DraftFrame, DraftRows, TypedHeader } from "@/components/check-rows";
import { useDiscardGuard } from "@/hooks/use-discard-guard";
import { useImport } from "@/hooks/use-import";
import { importActions } from "@/stores/import-store";

const open = (id: string) => router.replace(`/recipe/${id}`);

export default function RecipeEditorScreen() {
  const { hasDraft, rowIds } = useImport();
  useDiscardGuard();

  // why: the typed recipe lives in the same Draft as an import, and leaving drops it unsaved.
  useEffect(() => {
    importActions.startTyping();
    return () => importActions.reset();
  }, []);

  return <DraftFrame>{hasDraft ? <DraftRows rowIds={rowIds} header={TypedHeader} onSaved={open} /> : null}</DraftFrame>;
}
