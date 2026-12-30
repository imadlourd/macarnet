// what: primitive reads of the running timers, so a countdown re-renders only when its own text changes.
import { useValue } from "@legendapp/state/react";
import { Alert } from "react-native";

import { t } from "@/modules/lang";
import { clockText, isDone, timeLeft, timerProgress } from "@/modules/recipe";
import { now$, timers$, timersActions } from "@/stores/timers-store";

const PROGRESS_STEPS = 100;

// why: ids joined into one string, so adding a timer re-renders the row while a tick or an alarm id does not.
export const useTimerIds = (): string[] => {
  const ids = useValue(() => Object.keys(timers$.byId.get()).join(","));
  return ids === "" ? [] : ids.split(",");
};

export const useTimerFor = (recipeId: string, source: string): string | null =>
  useValue(() => {
    for (const timer of Object.values(timers$.byId.get()))
      if (timer.recipeId === recipeId && timer.source === source) return timer.id;
    return null;
  });

export const useTimerLabel = (id: string): string => useValue(() => timers$.byId[id]?.label.get() ?? "");

export const useTimerClock = (id: string): string =>
  useValue(() => {
    const timer = timers$.byId[id]?.get();
    return timer === undefined ? "" : clockText(timeLeft(timer, now$.get()));
  });

export const useTimerDone = (id: string): boolean =>
  useValue(() => {
    const timer = timers$.byId[id]?.get();
    return timer !== undefined && isDone(timer, now$.get());
  });

export const useTimerPaused = (id: string): boolean => useValue(() => timers$.byId[id]?.endsAt.get() === null);

// why: rounded to whole percents, so the thin bar redraws at most a hundred times over the timer's life.
export const useTimerProgress = (id: string): number =>
  useValue(() => {
    const timer = timers$.byId[id]?.get();
    return timer === undefined ? 0 : Math.round(timerProgress(timer, now$.get()) * PROGRESS_STEPS);
  });

export const useAlarmsOff = (): boolean =>
  useValue(() => timers$.alarmsAllowed.get() === false && Object.keys(timers$.byId.get()).length > 0);

// what: Pause or Resume, +1 min and Stop for one timer; a finished timer only offers +1 min and Stop.
export const openTimerMenu = (id: string) => {
  const timer = timers$.byId.peek()[id];
  if (timer === undefined) return;
  const now = Date.now();
  const toggle =
    timer.endsAt === null
      ? { text: t.timer.resume, onPress: () => timersActions.resumeTimer(id, Date.now()) }
      : { text: t.timer.pause, onPress: () => timersActions.pauseTimer(id, Date.now()) };
  Alert.alert(
    timer.label,
    clockText(timeLeft(timer, now)),
    [
      ...(isDone(timer, now) ? [] : [toggle]),
      { text: t.timer.addMinute, onPress: () => timersActions.addMinute(id, Date.now()) },
      { text: t.timer.stop, style: "destructive", onPress: () => timersActions.stopTimer(id) },
    ],
    { cancelable: true }
  );
};
