import { router, useLocalSearchParams } from "expo-router";
import { openBrowserAsync } from "expo-web-browser";
import { useState } from "react";
import { Alert, ScrollView, View } from "react-native";
import { StyleSheet, withUnistyles } from "react-native-unistyles";

import { IngredientList } from "@/components/ingredient-list";
import {
  AddToList,
  NextTimeNote,
  RecipeHero,
  ServingsStepper,
  StepsPreview,
  TagsEditor,
  UnitsSwitch,
} from "@/components/recipe-page";
import { type MenuAction, MoreMenu } from "@/components/ui/more-menu";
import { Pressable } from "@/components/ui/pressable";
import { Text } from "@/components/ui/text";
import { useDeleteOnLeave } from "@/hooks/use-delete-on-leave";
import { useEntries, useRecipe } from "@/hooks/use-store-values";
import { cookHistory, dayLabel, localDay } from "@/modules/diary";
import { t } from "@/modules/lang";
import { type Recipe, servingsFactor, type UnitSystem } from "@/modules/recipe";
import { recipesActions } from "@/stores/recipes-store";
import { settings$ } from "@/stores/settings-store";
import { timersActions } from "@/stores/timers-store";
import { closeScreen } from "@/utils/close-screen";

const ThemedScroll = withUnistyles(ScrollView);

// why: useDeleteOnLeave runs its cleanup when this changes, so it must live outside the component.
const deleteRecipeAndTimers = (recipeId: string) => {
  recipesActions.deleteRecipe(recipeId);
  timersActions.stopRecipeTimers(recipeId);
};

const confirmDelete = (onConfirm: () => void) => {
  Alert.alert(t.recipe.deleteTitle, t.recipe.deleteBody, [
    { text: t.common.cancel, style: "cancel" },
    { text: t.common.delete, style: "destructive", onPress: onConfirm },
  ]);
};

const sourceUrl = (recipe: Recipe): string | null =>
  recipe.source.kind === "web" || recipe.source.kind === "youtube" ? recipe.source.url : null;

export default function RecipeScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const recipe = useRecipe(id);
  const entries = useEntries();
  // why: the switch starts from Settings and, like the servings and the marks, is forgotten when the page closes.
  const [system, setSystem] = useState<UnitSystem>(() => settings$.units.peek());
  const [chosen, setChosen] = useState<number | null>(null);
  const [have, setHave] = useState<string[]>([]);
  const [tagsOpen, setTagsOpen] = useState(false);
  const [today] = useState(() => localDay(new Date()));
  const deleteAndLeave = useDeleteOnLeave(closeScreen, deleteRecipeAndTimers);

  if (recipe === undefined) {
    return (
      <View style={styles.missing}>
        <Text variant="title">{t.recipe.notFound}</Text>
        <Pressable variant="ink" onPress={closeScreen}>
          <Text variant="label" tone="inverted">
            {t.common.back}
          </Text>
        </Pressable>
      </View>
    );
  }

  const servings = chosen ?? recipe.servings ?? 1;
  const factor = servingsFactor(recipe.servings, servings);
  const history = cookHistory(entries, recipe.id);
  const url = sourceUrl(recipe);
  const meta = [
    recipe.totalMin === null ? null : t.home.minutes(recipe.totalMin),
    history.lastDate === null ? null : t.recipe.cookedLast(history.count, dayLabel(history.lastDate, today)),
  ].filter(part => part !== null);

  const toggle = (ingredientId: string) =>
    setHave(marked =>
      marked.includes(ingredientId) ? marked.filter(m => m !== ingredientId) : [...marked, ingredientId]
    );

  const missing = recipe.ingredients.flatMap(section => section.items).filter(item => !have.includes(item.id));

  const actions: MenuAction[] = [
    { label: t.recipe.menuEdit, onPress: () => router.push(`/recipe/${recipe.id}/edit`) },
    { label: t.recipe.menuTags, onPress: () => setTagsOpen(true) },
    ...(url === null ? [] : [{ label: t.recipe.menuOpenSource, onPress: () => void openBrowserAsync(url) }]),
    {
      label: t.recipe.menuAddToDiary,
      onPress: () => router.push({ pathname: "/diary/new", params: { recipeId: recipe.id } }),
    },
    { label: t.recipe.menuDelete, onPress: () => confirmDelete(() => deleteAndLeave(recipe.id, recipe.photo)) },
  ];

  return (
    <View style={styles.screen}>
      <ThemedScroll contentContainerStyle={styles.scroll}>
        <RecipeHero
          id={recipe.id}
          title={recipe.title}
          photo={recipe.photo}
          onBack={closeScreen}
          menu={<MoreMenu actions={actions} />}
        />
        <View style={styles.sheet}>
          <View style={styles.heading}>
            <Text variant="title" style={styles.title}>
              {recipe.title}
            </Text>
            {meta.length === 0 ? null : (
              <Text variant="caption" tone="muted">
                {meta.join(t.common.separator)}
              </Text>
            )}
          </View>
          <NextTimeNote note={recipe.nextTimeNote} />
          <ServingsStepper value={servings} isFactor={recipe.servings === null} onChange={setChosen} />
          <UnitsSwitch value={system} onChange={setSystem} />
          <IngredientList sections={recipe.ingredients} factor={factor} system={system} have={have} onToggle={toggle} />
          {missing.length === 0 ? null : (
            <AddToList
              key={`${factor}-${missing.map(item => item.id).join()}`}
              recipeId={recipe.id}
              missing={missing}
              factor={factor}
            />
          )}
          <StepsPreview
            steps={recipe.steps}
            ingredients={recipe.ingredients.flatMap(section => section.items)}
            factor={factor}
            system={system}
          />
          {recipe.steps.length === 0 ? null : (
            <Pressable
              variant="ink"
              style={styles.start}
              onPress={() => {
                // why: only a new start clears the last cook's Done timers; coming back to Cook keeps them.
                timersActions.clearFinished(Date.now());
                router.push({
                  pathname: "/cook/[id]",
                  params: { id: recipe.id, factor: String(factor), units: system },
                });
              }}
            >
              <Text variant="label" tone="inverted">
                {t.recipe.startCooking}
              </Text>
            </Pressable>
          )}
        </View>
      </ThemedScroll>
      {tagsOpen ? <TagsEditor recipeId={recipe.id} tags={recipe.tags} onClose={() => setTagsOpen(false)} /> : null}
    </View>
  );
}

const styles = StyleSheet.create((theme, rt) => ({
  screen: {
    flex: 1,
    backgroundColor: theme.colors.card,
  },
  scroll: {
    flexGrow: 1,
    backgroundColor: theme.colors.background,
  },
  sheet: {
    flexGrow: 1,
    gap: theme.space.md,
    marginTop: -theme.space.xl,
    padding: theme.space.lg,
    paddingBottom: rt.insets.bottom + theme.space.xl,
    borderTopLeftRadius: theme.radius.xl,
    borderTopRightRadius: theme.radius.xl,
    borderCurve: theme.curve,
    backgroundColor: theme.colors.card,
  },
  heading: {
    gap: theme.space.xs,
  },
  title: {
    fontWeight: theme.text.display.fontWeight,
  },
  start: {
    paddingVertical: theme.space.lg,
    borderRadius: theme.radius.lg,
    borderCurve: theme.curve,
  },
  missing: {
    flex: 1,
    gap: theme.space.lg,
    justifyContent: "center",
    padding: theme.space.lg,
    backgroundColor: theme.colors.background,
  },
}));
