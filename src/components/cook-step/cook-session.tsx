// what: the running Cook mode: header, the swipeable steps, the running timers and the Back / Next buttons.
import { useValue } from "@legendapp/state/react";
import { activateKeepAwakeAsync, deactivateKeepAwake } from "expo-keep-awake";
import { router, useFocusEffect, usePreventRemove } from "expo-router";
import { useRef, useState } from "react";
import { Alert, View } from "react-native";
import { StyleSheet } from "react-native-unistyles";

import { RunningTimers } from "@/components/timer-chip";
import { Text } from "@/components/ui/text";
import { useProximityWave } from "@/hooks/use-proximity-wave";
import { useStepPager } from "@/hooks/use-step-pager";
import { t } from "@/modules/lang";
import type { Recipe, Section, Step, UnitSystem } from "@/modules/recipe";
import { settings$ } from "@/stores/settings-store";
import { timersActions } from "@/stores/timers-store";
import { closeScreen } from "@/utils/close-screen";

import { AddTimerDialog } from "./add-timer-dialog";
import { CookHeader } from "./cook-header";
import { CookNav } from "./cook-nav";
import { type CookLine, CookStep } from "./cook-step";
import { StepPager } from "./step-pager";

const KEEP_AWAKE_TAG = "cook-mode";
const TICK_MS = 500;
const SECONDS_PER_MINUTE = 60;

// why: module scope keeps one function identity, so focus alone (not a re-render) restarts the clock.
const runWhileFocused = () => {
  void activateKeepAwakeAsync(KEEP_AWAKE_TAG);
  timersActions.restoreTimers(Date.now());
  const clock = setInterval(() => timersActions.tick(Date.now()), TICK_MS);
  return () => {
    clearInterval(clock);
    void deactivateKeepAwake(KEEP_AWAKE_TAG);
  };
};

const linesOf = (steps: Section<Step>[]): CookLine[] =>
  steps.flatMap(section => section.items.map((step, i) => ({ step, sectionTitle: i === 0 ? section.title : null })));

interface Props {
  recipe: Recipe;
  factor: number;
  system: UnitSystem;
}

export function CookSession({ recipe, factor, system }: Props) {
  const lines = linesOf(recipe.steps);
  const ingredients = recipe.ingredients.flatMap(section => section.items);
  const pager = useStepPager(lines.length);
  const [adding, setAdding] = useState(false);
  // why: Done leaves on purpose; the guard reads this in its callback, before the screen re-renders.
  const finished = useRef(false);

  useFocusEffect(runWhileFocused);

  // why: a wave only moves forward; on the last step it does nothing, so a stray hand never ends the session.
  const wave = useValue(settings$.wave);
  useProximityWave(wave && !adding, () => pager.goTo(pager.index + 1));

  usePreventRemove(true, ({ repeat }) => {
    if (finished.current) {
      repeat();
      return;
    }
    Alert.alert(t.cook.stopTitle, t.cook.stopBody, [
      { text: t.cook.keepCooking, style: "cancel" },
      { text: t.cook.stopConfirm, style: "destructive", onPress: repeat },
    ]);
  });

  // why: the Diary card takes Cook mode's place, so its back and close return to the recipe.
  const finish = () => {
    finished.current = true;
    router.replace({ pathname: "/diary/new", params: { recipeId: recipe.id } });
  };

  const addTimer = (label: string, minutes: number) => {
    setAdding(false);
    timersActions.startTimer(
      { recipeId: recipe.id, label, seconds: Math.round(minutes * SECONDS_PER_MINUTE), source: null, factor, system },
      Date.now()
    );
  };

  const isLast = pager.index >= lines.length - 1;

  return (
    <View style={styles.screen}>
      <CookHeader
        index={pager.index}
        count={lines.length}
        actions={[{ label: t.cook.addTimer, onPress: () => setAdding(true) }]}
        onClose={closeScreen}
      />
      {lines.length === 0 ? (
        <View style={styles.empty}>
          <Text variant="title">{t.cook.noSteps}</Text>
        </View>
      ) : (
        <StepPager pager={pager}>
          {lines.map((line, i) => (
            <CookStep
              key={line.step.id}
              recipeId={recipe.id}
              line={line}
              note={i === 0 ? recipe.nextTimeNote : null}
              ingredients={ingredients}
              factor={factor}
              system={system}
            />
          ))}
        </StepPager>
      )}
      <View style={styles.footer}>
        <RunningTimers />
        <CookNav
          isFirst={pager.index === 0}
          isLast={isLast}
          onBack={() => pager.goTo(pager.index - 1)}
          onNext={() => (isLast ? finish() : pager.goTo(pager.index + 1))}
        />
      </View>
      {adding ? <AddTimerDialog onStart={addTimer} onClose={() => setAdding(false)} /> : null}
    </View>
  );
}

const styles = StyleSheet.create((theme, rt) => ({
  screen: {
    flex: 1,
    gap: theme.space.md,
    paddingTop: rt.insets.top + theme.space.md,
    // why: the steps sit side by side in one wide row; only the one on screen may show.
    overflow: "hidden",
    backgroundColor: theme.colors.background,
  },
  empty: {
    flex: 1,
    gap: theme.space.lg,
    justifyContent: "center",
    padding: theme.space.lg,
    backgroundColor: theme.colors.background,
  },
  footer: {
    gap: theme.space.md,
    paddingHorizontal: theme.space.lg,
    paddingBottom: rt.insets.bottom + theme.space.md,
  },
}));
