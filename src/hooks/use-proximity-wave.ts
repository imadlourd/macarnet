// what: calls onWave when a hand passes over the top of the phone, only while enabled and this screen is focused.
import { useIsFocused } from "expo-router";
import { useEffect, useEffectEvent } from "react";

import { listenToProximity } from "@/lib/proximity";
import { detectWave, type ProximityReading } from "@/utils/detect-wave";

// why: longer than a wave plus the quiet second after one, so older readings can no longer change the answer.
const KEEP_MS = 5000;

export const useProximityWave = (enabled: boolean, onWave: () => void) => {
  const focused = useIsFocused();
  const active = enabled && focused;
  const wave = useEffectEvent(onWave);

  useEffect(() => {
    if (!active) return undefined;
    let readings: ProximityReading[] = [];
    return listenToProximity(reading => {
      readings = [...readings.filter(old => reading.t - old.t <= KEEP_MS), reading];
      // why: only a wave finished by this reading is new; earlier ones already fired.
      if (detectWave(readings).at(-1) === reading.t) wave();
    });
  }, [active]);
};
