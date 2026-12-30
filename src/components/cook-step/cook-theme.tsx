import { useValue } from "@legendapp/state/react";
import type { ReactNode } from "react";
import { ScopedTheme } from "react-native-unistyles";

import { settings$ } from "@/stores/settings-store";

interface ThemeProps {
  children: ReactNode;
}

// why: the app theme turns dark once Cook mode is focused (useCookAppTheme); the scope gets the first frame right.
export function CookTheme({ children }: ThemeProps) {
  const lightCook = useValue(settings$.lightCook);

  return lightCook ? children : <ScopedTheme name="cookDark">{children}</ScopedTheme>;
}
