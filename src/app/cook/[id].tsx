// what: Cook mode's route; the session itself is CookSession, themed dark unless Light cook mode is on.
import { useLocalSearchParams } from "expo-router";
import { View } from "react-native";
import { StyleSheet } from "react-native-unistyles";

import { CookSession, CookTheme } from "@/components/cook-step";
import { Pressable } from "@/components/ui/pressable";
import { Text } from "@/components/ui/text";
import { useRecipe } from "@/hooks/use-store-values";
import { t } from "@/modules/lang";
import type { UnitSystem } from "@/modules/recipe";
import { settings$ } from "@/stores/settings-store";
import { closeScreen } from "@/utils/close-screen";

const factorOf = (param: string | undefined): number => {
  const value = Number(param);
  return Number.isFinite(value) && value > 0 ? value : 1;
};

const systemOf = (param: string | undefined): UnitSystem =>
  param === "us" || param === "metric" ? param : settings$.units.peek();

export default function CookScreen() {
  const params = useLocalSearchParams<{ id: string; factor?: string; units?: string }>();
  const recipe = useRecipe(params.id);
  const factor = factorOf(params.factor);
  const system = systemOf(params.units);

  return (
    <CookTheme>
      {recipe === undefined ? (
        <View style={styles.empty}>
          <Text variant="title">{t.recipe.notFound}</Text>
          <Pressable variant="ink" onPress={closeScreen}>
            <Text variant="label" tone="inverted">
              {t.common.back}
            </Text>
          </Pressable>
        </View>
      ) : (
        // why: an alarm tap can switch this screen to another recipe or other amounts; the session starts over.
        <CookSession key={`${recipe.id}:${factor}:${system}`} recipe={recipe} factor={factor} system={system} />
      )}
    </CookTheme>
  );
}

const styles = StyleSheet.create(theme => ({
  empty: {
    flex: 1,
    gap: theme.space.lg,
    justifyContent: "center",
    padding: theme.space.lg,
    backgroundColor: theme.colors.background,
  },
}));
