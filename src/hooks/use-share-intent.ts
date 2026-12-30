import { router } from "expo-router";
import { useShareIntent } from "expo-share-intent";
import { useEffect, useEffectEvent } from "react";

import { importActions } from "@/stores/import-store";

// what: a link or text shared to maCarnet starts an import and opens the Check screen, cold start included.
export const useShareImport = () => {
  const { hasShareIntent, shareIntent, resetShareIntent } = useShareIntent();
  const shared = hasShareIntent ? (shareIntent.text ?? shareIntent.webUrl ?? "") : "";

  // why: the library hands out a new reset function every render, so it is read when a share arrives, not watched.
  const receive = useEffectEvent((text: string) => {
    resetShareIntent();
    void importActions.start(text);
    router.navigate("/check");
  });

  useEffect(() => {
    if (shared !== "") receive(shared);
  }, [shared]);
};
