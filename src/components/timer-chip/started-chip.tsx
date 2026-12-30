// what: a step's timer chip once started: its countdown, then Done; a tap opens Pause / +1 min / Stop.
import { StyleSheet } from "react-native-unistyles";

import { Icon } from "@/components/ui/icon";
import { Pressable } from "@/components/ui/pressable";
import { Text } from "@/components/ui/text";
import { openTimerMenu, useTimerClock, useTimerDone } from "@/hooks/use-timers";
import { t } from "@/modules/lang";

interface Props {
  id: string;
  label: string;
}

export function StartedChip({ id, label }: Props) {
  const clock = useTimerClock(id);
  const done = useTimerDone(id);

  return (
    <Pressable variant="ghost" style={styles.chip(done)} onPress={() => openTimerMenu(id)}>
      <Icon name={done ? "check" : "timer"} size="regular" tone={done ? "inverted" : "accent"} />
      <Text variant="label" tone={done ? "inverted" : "default"} style={styles.text}>
        {done ? `${label}${t.common.separator}${t.timer.doneChip}` : t.timer.running(label, clock)}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create(theme => ({
  chip: (done: boolean) => ({
    alignSelf: "flex-start",
    flexDirection: "row",
    gap: theme.space.sm,
    paddingVertical: theme.space.md,
    paddingHorizontal: theme.space.lg,
    borderRadius: theme.radius.lg,
    borderCurve: theme.curve,
    backgroundColor: done ? theme.colors.have : theme.colors.card,
  }),
  text: {
    fontWeight: theme.text.display.fontWeight,
    fontSize: theme.text.body.fontSize,
  },
}));
