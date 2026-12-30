import { useIsRestoring } from "@tanstack/react-query";
import { Stack } from "expo-router";
import { hideAsync } from "expo-splash-screen";
import { useEffect } from "react";
import { useUnistyles } from "react-native-unistyles";

import { useCookAppTheme } from "@/hooks/use-cook-app-theme";

export function RootNavigator() {
  const { theme, rt } = useUnistyles();
  const isRestoring = useIsRestoring();
  useCookAppTheme();

  useEffect(() => {
    if (!isRestoring) void hideAsync();
  }, [isRestoring]);

  if (isRestoring) return null;

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        statusBarStyle: rt.themeName === "cookDark" ? "light" : "dark",
        contentStyle: { backgroundColor: theme.colors.background },
      }}
    />
  );
}
