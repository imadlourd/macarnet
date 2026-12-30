// what: the running timers, side by side above Cook mode's buttons, and a warning when they cannot ring.
import { View } from "react-native";
import { StyleSheet } from "react-native-unistyles";

import { Text } from "@/components/ui/text";
import { useAlarmsOff, useTimerIds } from "@/hooks/use-timers";
import { t } from "@/modules/lang";

import { TimerTile } from "./timer-tile";

export function RunningTimers() {
  const ids = useTimerIds();
  const alarmsOff = useAlarmsOff();

  if (ids.length === 0) return null;

  return (
    <>
      <View style={styles.row}>
        {ids.map(id => (
          <TimerTile key={id} id={id} />
        ))}
      </View>
      {alarmsOff ? (
        <Text variant="caption" tone="danger">
          {t.timer.alarmsOff}
        </Text>
      ) : null}
    </>
  );
}

const styles = StyleSheet.create(theme => ({
  row: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: theme.space.sm,
  },
}));
