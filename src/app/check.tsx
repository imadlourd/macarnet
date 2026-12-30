import { router } from "expo-router";
import { useEffect } from "react";

import { CheckHeader, DraftFrame, DraftRows, ImportStatus } from "@/components/check-rows";
import { useImport } from "@/hooks/use-import";
import { importActions } from "@/stores/import-store";

const open = (id: string) => router.replace(`/recipe/${id}`);

export default function CheckScreen() {
  const { state, from, webViewUrl, transcriptUrl, hasDraft, rowIds } = useImport();

  // why: leaving the screen drops the import, so a fetch still running cannot land on a screen nobody sees.
  useEffect(() => () => importActions.reset(), []);

  return (
    <DraftFrame>
      {hasDraft ? (
        <DraftRows rowIds={rowIds} header={CheckHeader} onSaved={open} />
      ) : (
        <ImportStatus state={state} from={from} webViewUrl={webViewUrl} transcriptUrl={transcriptUrl} />
      )}
    </DraftFrame>
  );
}
