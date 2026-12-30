import { useValue } from "@legendapp/state/react";
import { getStringAsync } from "expo-clipboard";
import { useEffect } from "react";
import { AppState } from "react-native";

import { clipboardActions, clipboardOffer$ } from "@/stores/clipboard-store";

const readClipboard = () => {
  getStringAsync()
    .then(clipboardActions.consider)
    .catch(() => undefined);
};

// what: the clipboard text worth offering on Home, read when the app comes to the front.
export const useClipboardOffer = (): string | null => {
  useEffect(() => {
    readClipboard();
    // why: Android hands the clipboard only to the focused window, which "focus" reports after "active".
    const onChange = AppState.addEventListener("change", state => {
      if (state === "active") readClipboard();
    });
    const onFocus = AppState.addEventListener("focus", readClipboard);
    return () => {
      onChange.remove();
      onFocus.remove();
    };
  }, []);
  return useValue(clipboardOffer$);
};
