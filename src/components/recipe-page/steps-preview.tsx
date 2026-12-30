// what: the steps, read only, with each ingredient's amount scaled and converted like the list above.
import { View } from "react-native";
import { StyleSheet } from "react-native-unistyles";

import { Text } from "@/components/ui/text";
import { t } from "@/modules/lang";
import { type Ingredient, type Section, type Step, stepParts, type UnitSystem } from "@/modules/recipe";

interface Props {
  steps: Section<Step>[];
  ingredients: Ingredient[];
  factor: number;
  system: UnitSystem;
}

type Line = { kind: "section"; key: string; title: string } | { kind: "step"; key: string; number: number; step: Step };

// why: steps are numbered across sections, the way the cook reads them from top to bottom.
const linesOf = (steps: Section<Step>[]): Line[] => {
  const lines: Line[] = [];
  let number = 0;
  for (const section of steps) {
    if (section.title !== null)
      lines.push({ kind: "section", key: `section-${section.items[0]?.id ?? section.title}`, title: section.title });
    for (const step of section.items) {
      number += 1;
      lines.push({ kind: "step", key: step.id, number, step });
    }
  }
  return lines;
};

export function StepsPreview({ steps, ingredients, factor, system }: Props) {
  if (steps.length === 0) return null;

  return (
    <View style={styles.steps}>
      <Text variant="title">{t.recipe.steps}</Text>
      {linesOf(steps).map(line =>
        line.kind === "section" ? (
          <Text key={line.key} variant="caption" tone="muted" style={styles.section}>
            {line.title}
          </Text>
        ) : (
          <View key={line.key} style={styles.step}>
            <Text variant="label" tone="muted" style={styles.number}>
              {String(line.number)}
            </Text>
            <Text style={styles.text}>
              {stepParts(line.step, ingredients, factor, system).map(part =>
                "amount" in part ? (
                  <Text key={part.amount} style={styles.amount}>
                    {part.text}
                  </Text>
                ) : (
                  part.text
                )
              )}
            </Text>
          </View>
        )
      )}
    </View>
  );
}

const styles = StyleSheet.create(theme => ({
  steps: {
    gap: theme.space.md,
  },
  section: {
    textTransform: "uppercase",
  },
  step: {
    flexDirection: "row",
    gap: theme.space.md,
  },
  number: {
    minWidth: theme.space.lg,
  },
  text: {
    flex: 1,
  },
  amount: {
    fontWeight: theme.text.title.fontWeight,
  },
}));
