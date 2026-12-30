// what: one Cook mode step in very large text, with its amounts highlighted inline and a chip for each timer.
import { ScrollView, View } from "react-native";
import { StyleSheet, withUnistyles } from "react-native-unistyles";

import { NextTimeNote } from "@/components/recipe-page";
import { TimerChip } from "@/components/timer-chip";
import { Text } from "@/components/ui/text";
import { type Ingredient, type Step, stepParts, timerSource, type UnitSystem } from "@/modules/recipe";

const ThemedScroll = withUnistyles(ScrollView);

export interface CookLine {
  step: Step;
  // why: set only on a section's first step, where its title is shown above the text.
  sectionTitle: string | null;
}

interface Props {
  recipeId: string;
  line: CookLine;
  // why: the recipe's Next-time note, passed for the first step only.
  note: string | null;
  ingredients: Ingredient[];
  factor: number;
  system: UnitSystem;
}

export function CookStep({ recipeId, line, note, ingredients, factor, system }: Props) {
  const { step, sectionTitle } = line;

  return (
    <ThemedScroll style={styles.pane} contentContainerStyle={styles.content}>
      {sectionTitle === null ? null : (
        <Text variant="label" tone="muted" style={styles.section}>
          {sectionTitle}
        </Text>
      )}
      <Text variant="cook">
        {stepParts(step, ingredients, factor, system).map((part, i) =>
          "amount" in part ? (
            // oxlint-disable-next-line no-array-index-key -- why: parts are rebuilt from the same text in order.
            <Text key={i} variant="cook" tone="accent" style={styles.amount}>
              {part.text}
            </Text>
          ) : (
            part.text
          )
        )}
      </Text>
      {step.timers.length === 0 ? null : (
        <View style={styles.chips}>
          {step.timers.map((timer, i) => (
            <TimerChip
              key={timerSource(step.id, i)}
              recipeId={recipeId}
              timer={timer}
              source={timerSource(step.id, i)}
              factor={factor}
              system={system}
            />
          ))}
        </View>
      )}
      {note === null ? null : <NextTimeNote note={note} />}
    </ThemedScroll>
  );
}

const styles = StyleSheet.create((theme, rt) => ({
  pane: {
    width: rt.screen.width,
  },
  content: {
    gap: theme.space.lg,
    paddingHorizontal: theme.space.lg,
    paddingVertical: theme.space.md,
  },
  chips: {
    gap: theme.space.sm,
  },
  section: {
    textTransform: "uppercase",
  },
  amount: {
    fontWeight: theme.text.display.fontWeight,
  },
}));
