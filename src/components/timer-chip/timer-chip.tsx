// what: a timer found in a step: "Start 'Simmer' 20:00", then its countdown once started, then Done.
import { StyleSheet } from "react-native-unistyles";

import { Icon } from "@/components/ui/icon";
import { Pressable } from "@/components/ui/pressable";
import { Text } from "@/components/ui/text";
import { useTimerFor } from "@/hooks/use-timers";
import { t } from "@/modules/lang";
import { clockText, type UnitSystem } from "@/modules/recipe";
import type { FoundTimer } from "@/modules/splitter";
import { timersActions } from "@/stores/timers-store";

import { StartedChip } from "./started-chip";

const SECOND = 1000;

interface Props {
  recipeId: string;
  timer: FoundTimer;
  source: string;
  factor: number;
  system: UnitSystem;
}

export function TimerChip({ recipeId, timer, source, factor, system }: Props) {
  const runningId = useTimerFor(recipeId, source);
  const label = timer.label.trim() === "" ? t.timer.defaultName : timer.label;

  if (runningId !== null) return <StartedChip id={runningId} label={label} />;

  const start = () =>
    timersActions.startTimer({ recipeId, label, seconds: timer.seconds, source, factor, system }, Date.now());

  return (
    <Pressable variant="primary" style={styles.chip} onPress={start}>
      <Icon name="timer" size="regular" tone="onAccent" />
      <Text variant="label" tone="onAccent" style={styles.text}>
        {t.timer.start(label, clockText(timer.seconds * SECOND))}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create(theme => ({
  chip: {
    alignSelf: "flex-start",
    flexDirection: "row",
    gap: theme.space.sm,
    paddingVertical: theme.space.md,
    paddingHorizontal: theme.space.lg,
    borderRadius: theme.radius.lg,
    borderCurve: theme.curve,
  },
  text: {
    fontWeight: theme.text.display.fontWeight,
    fontSize: theme.text.body.fontSize,
  },
}));
