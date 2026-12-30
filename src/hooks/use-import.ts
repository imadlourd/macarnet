import { useValue } from "@legendapp/state/react";

import { readRowIdsKey } from "@/stores/draft-rows";
import { draft$, import$, importActions } from "@/stores/import-store";

const NO_ROWS: string[] = [];

// what: the import's state and the ids of the Draft's rows; each row reads its own text, so typing re-renders one row.
export const useImport = () => {
  const state = useValue(import$.state);
  const from = useValue(import$.from);
  const webViewUrl = useValue(import$.webViewUrl);
  const transcriptUrl = useValue(import$.transcriptUrl);
  const hasDraft = useValue(() => draft$.get(true) !== null);
  const idsKey = useValue(readRowIdsKey);
  const rowIds = idsKey === "" ? NO_ROWS : idsKey.split("\n");
  return { start: importActions.start, state, from, webViewUrl, transcriptUrl, hasDraft, rowIds };
};
