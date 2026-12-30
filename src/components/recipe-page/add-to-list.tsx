// what: "+ N to list": sends the ingredients not marked "I have it" to the shopping list, scaled to the servings.
import { useState } from "react";
import { StyleSheet } from "react-native-unistyles";

import { Pressable } from "@/components/ui/pressable";
import { Text } from "@/components/ui/text";
import { t } from "@/modules/lang";
import type { Ingredient } from "@/modules/recipe";
import { shoppingActions } from "@/stores/shopping-store";

interface Props {
  recipeId: string;
  missing: Ingredient[];
  factor: number;
}

// why: the caller keys this by what it would send, so a change to the marks or servings brings the button back.
export function AddToList({ recipeId, missing, factor }: Props) {
  const [added, setAdded] = useState(false);

  return (
    <Pressable
      variant="surface"
      style={styles.button}
      disabled={added}
      onPress={() => {
        shoppingActions.addToList({ id: recipeId }, missing, factor);
        setAdded(true);
      }}
    >
      <Text variant="label" tone={added ? "muted" : "default"}>
        {added ? t.recipe.addedToList : t.recipe.addMissing(missing.length)}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create(theme => ({
  button: {
    paddingVertical: theme.space.md,
    borderRadius: theme.radius.lg,
    borderCurve: theme.curve,
    borderWidth: theme.border.thin,
    borderColor: theme.colors.border,
  },
}));
