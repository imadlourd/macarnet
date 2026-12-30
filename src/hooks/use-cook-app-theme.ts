import { useValue } from "@legendapp/state/react";
import { usePathname } from "expo-router";
import { useEffect } from "react";
import { UnistylesRuntime } from "react-native-unistyles";

import { settings$ } from "@/stores/settings-store";

// why: sole owner of the app theme; styles re-run inside ScopedTheme after mount read it, so Cook mode sets it dark.
export const useCookAppTheme = () => {
  const pathname = usePathname();
  const lightCook = useValue(settings$.lightCook);
  const dark = pathname.startsWith("/cook/") && !lightCook;

  useEffect(() => {
    UnistylesRuntime.setTheme(dark ? "cookDark" : "light");
  }, [dark]);
};
