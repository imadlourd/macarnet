import { Tabs } from "expo-router";
import { useUnistyles } from "react-native-unistyles";

import { Icon, type IconName } from "@/components/ui/icon";
import { useAlarmTaps } from "@/hooks/use-alarm-taps";
import { useShareImport } from "@/hooks/use-share-intent";
import { t } from "@/modules/lang";

const SCREENS: { name: string; icon: IconName; title: string }[] = [
  { name: "index", icon: "recipes", title: t.tabs.recipes },
  { name: "shopping", icon: "shopping", title: t.tabs.shopping },
  { name: "diary", icon: "diary", title: t.tabs.diary },
  { name: "settings", icon: "settings", title: t.tabs.settings },
];

export default function TabsLayout() {
  const { theme } = useUnistyles();
  useShareImport();
  useAlarmTaps();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: theme.colors.text,
        tabBarInactiveTintColor: theme.colors.textMuted,
        tabBarStyle: { backgroundColor: theme.colors.card, borderTopColor: theme.colors.border },
        tabBarLabelStyle: { fontFamily: theme.text.label.fontFamily, fontWeight: theme.text.label.fontWeight },
        sceneStyle: { backgroundColor: theme.colors.background },
      }}
    >
      {SCREENS.map(screen => (
        <Tabs.Screen
          key={screen.name}
          name={screen.name}
          options={{
            title: screen.title,
            tabBarIcon: ({ color }) => <Icon name={screen.icon} color={color} />,
          }}
        />
      ))}
    </Tabs>
  );
}
