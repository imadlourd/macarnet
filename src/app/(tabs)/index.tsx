import { LegendList } from "@legendapp/list/react-native";
import { useState } from "react";
import { View } from "react-native";
import { StyleSheet } from "react-native-unistyles";

import { AddButton, FabClearance, FilterChips, PasteBanner, SearchBox } from "@/components/home";
import { RecipeCard } from "@/components/recipe-card";
import { TabScreen } from "@/components/tab-screen";
import { Text } from "@/components/ui/text";
import { useRecipeList } from "@/hooks/use-store-values";
import { t } from "@/modules/lang";
import { chipList, filterRecipes, type Recipe } from "@/modules/recipe";

const COLUMNS = 2;

const renderCard = ({ item }: { item: Recipe }) => (
  <View style={styles.cell}>
    <RecipeCard id={item.id} title={item.title} photo={item.photo} totalMin={item.totalMin} />
  </View>
);
const keyOf = (recipe: Recipe) => recipe.id;

export default function RecipesScreen() {
  const recipes = useRecipeList();
  const [query, setQuery] = useState("");
  const [chip, setChip] = useState("all");
  const chips = chipList(recipes);
  // why: a tag chip goes away when its last recipe loses the tag, and then the grid shows everything again.
  const active = chips.some(option => option.id === chip) ? chip : "all";
  const shown = filterRecipes(recipes, query, active);

  return (
    <TabScreen title={t.home.title}>
      <View style={styles.content}>
        <SearchBox value={query} onChange={setQuery} />
        <FilterChips chips={chips} active={active} onPick={setChip} />
        <PasteBanner />
        {shown.length === 0 ? (
          <Text tone="muted" style={styles.empty}>
            {recipes.length === 0 ? t.home.empty : t.home.noMatch}
          </Text>
        ) : (
          <LegendList
            data={shown}
            renderItem={renderCard}
            keyExtractor={keyOf}
            numColumns={COLUMNS}
            recycleItems
            estimatedItemSize={190}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
            style={styles.list}
            ListFooterComponent={FabClearance}
          />
        )}
      </View>
      <AddButton />
    </TabScreen>
  );
}

const styles = StyleSheet.create(theme => ({
  content: {
    flex: 1,
    gap: theme.space.md,
  },
  list: {
    flex: 1,
    marginHorizontal: -theme.space.xs,
  },
  cell: {
    flex: 1,
    padding: theme.space.xs,
  },
  empty: {
    paddingTop: theme.space.xl,
    textAlign: "center",
  },
}));
