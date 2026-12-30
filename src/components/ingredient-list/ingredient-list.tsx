// what: the recipe's ingredients by section, scaled and in the chosen units, each with its "I have it" dot.
import { Fragment } from "react";
import { View } from "react-native";
import { StyleSheet } from "react-native-unistyles";

import { IngredientRow } from "@/components/ingredient-list/ingredient-row";
import { Text } from "@/components/ui/text";
import { type Ingredient, ingredientAmount, type Section, type UnitSystem } from "@/modules/recipe";

interface Props {
  sections: Section<Ingredient>[];
  factor: number;
  system: UnitSystem;
  have: string[];
  onToggle: (id: string) => void;
}

const nameOf = (item: Ingredient): string => (item.note === null ? item.name : `${item.name}, ${item.note}`);

export function IngredientList({ sections, factor, system, have, onToggle }: Props) {
  return (
    <View>
      {sections.map(section => (
        <Fragment key={section.items[0]?.id ?? section.title ?? "section"}>
          {section.title === null ? null : (
            <Text variant="caption" tone="muted" style={styles.section}>
              {section.title}
            </Text>
          )}
          {section.items.map(item => (
            <IngredientRow
              key={item.id}
              id={item.id}
              amount={ingredientAmount(item, factor, system)}
              name={nameOf(item)}
              have={have.includes(item.id)}
              onToggle={onToggle}
            />
          ))}
        </Fragment>
      ))}
    </View>
  );
}

const styles = StyleSheet.create(theme => ({
  section: {
    paddingTop: theme.space.md,
    textTransform: "uppercase",
  },
}));
