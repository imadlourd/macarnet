// what: one running timer above Cook mode's buttons: name, time left and a thin bar; a tap opens its menu.
import { StyleSheet } from "react-native-unistyles";

import { Pressable } from "@/components/ui/pressable";
import { ProgressBar } from "@/components/ui/progress-bar";
import { Text } from "@/components/ui/text";
import {
  openTimerMenu,
  useTimerClock,
  useTimerDone,
  useTimerLabel,
  useTimerPaused,
  useTimerProgress,
} from "@/hooks/use-timers";
import { t } from "@/modules/lang";

interface Props {
  id: string;
}

export function TimerTile({ id }: Props) {
  const label = useTimerLabel(id);
  const clock = useTimerClock(id);
  const done = useTimerDone(id);
  const paused = useTimerPaused(id);
  const progress = useTimerProgress(id);

  return (
    <Pressable variant="ghost" style={styles.tile(done)} onPress={() => openTimerMenu(id)}>
      <Text variant="caption" tone={done ? "inverted" : "muted"} numberOfLines={1}>
        {paused ? t.timer.paused(label) : label}
      </Text>
      <Text variant="title" tone={done ? "inverted" : "default"}>
        {done ? t.timer.doneChip : clock}
      </Text>
      <ProgressBar percent={progress} variant="thin" />
    </Pressable>
  );
}

const styles = StyleSheet.create(theme => ({
  tile: (done: boolean) => ({
    flexGrow: 1,
    minWidth: theme.size.timerTile,
    alignItems: "stretch",
    gap: theme.space.xs,
    paddingVertical: theme.space.sm,
    paddingHorizontal: theme.space.md,
    borderRadius: theme.radius.lg,
    borderCurve: theme.curve,
    backgroundColor: done ? theme.colors.have : theme.colors.card,
  }),
}));
