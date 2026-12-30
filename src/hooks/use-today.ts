// what: today's local day, read again each time the screen comes back into view, so a tab kept overnight is right.
import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";

import { localDay } from "@/modules/diary";

export const useToday = (): string => {
  const [today, setToday] = useState(() => localDay(new Date()));
  useFocusEffect(
    // why: a fresh callback each render re-runs the focus effect, which must run only when the screen comes into view.
    useCallback(() => {
      setToday(localDay(new Date()));
    }, [])
  );
  return today;
};
