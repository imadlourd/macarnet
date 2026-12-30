// what: Cook mode's running timers, saved with their end times so they outlive the app; plus the shared clock.
import { batch, observable } from "@legendapp/state";

import { persist } from "@/lib/storage";
import { cancelAlarm, scheduleAlarm } from "@/lib/timer-alarms";
import { isDone, type RunningTimer, timeLeft, type UnitSystem } from "@/modules/recipe";
import { recipes$ } from "@/stores/recipes-store";
import { isRecord } from "@/utils/is-record";
import { newId } from "@/utils/new-id";

interface TimersState {
  byId: Record<string, RunningTimer>;
  // why: null until the first alarm is asked for; false means timers only run on screen.
  alarmsAllowed: boolean | null;
}

export interface NewTimer {
  recipeId: string;
  label: string;
  seconds: number;
  source: string | null;
  factor: number;
  system: UnitSystem;
}

const MINUTE = 60_000;
const SECOND = 1000;
// why: a timer that ended this long ago has been seen; keeping it would pile Done tiles up from cook to cook.
const STALE_AFTER = 30 * MINUTE;

const initialState = (): TimersState => ({ byId: {}, alarmsAllowed: null });

export const timers$ = observable<TimersState>(initialState());

// why: one clock for the whole Cook screen; every countdown is read from it, and it is never saved.
export const now$ = observable(Date.now());

const isNumberOrNull = (value: unknown) => value === null || typeof value === "number";

const isTimer = (entry: unknown): entry is RunningTimer =>
  isRecord(entry) &&
  typeof entry.id === "string" &&
  typeof entry.recipeId === "string" &&
  typeof entry.label === "string" &&
  isNumberOrNull(entry.endsAt) &&
  isNumberOrNull(entry.pausedLeft) &&
  (entry.endsAt !== null || entry.pausedLeft !== null) &&
  typeof entry.totalMs === "number" &&
  typeof entry.factor === "number" &&
  (entry.system === "metric" || entry.system === "us");

const stringOrNull = (value: unknown): string | null => (typeof value === "string" ? value : null);

const timersOf = (value: unknown): Record<string, RunningTimer> => {
  const byId: Record<string, RunningTimer> = {};
  for (const entry of isRecord(value) ? Object.values(value) : []) {
    if (!isTimer(entry)) continue;
    byId[entry.id] = {
      ...entry,
      notificationId: stringOrNull(entry.notificationId),
      source: stringOrNull(entry.source),
    };
  }
  return byId;
};

export const migrateTimers = (stored: unknown): TimersState => {
  const record = isRecord(stored) ? stored : {};
  const alarmsAllowed = typeof record.alarmsAllowed === "boolean" ? record.alarmsAllowed : null;
  return { byId: timersOf(record.byId), alarmsAllowed };
};

persist(timers$, "timers", migrateTimers);

const read = (id: string): RunningTimer | undefined => timers$.byId.peek()[id];

// why: the end time whose alarm is being scheduled; a second restore for the same end time must not schedule twice.
const arming = new Map<string, number>();

// why: a fixed name per end time, so an alarm whose id was lost still cancels and re-arming replaces, not doubles.
const alarmKey = (id: string, endsAt: number) => `${id}:${endsAt}`;

const ignore = () => undefined;

const arm = (id: string) => {
  const timer = read(id);
  if (timer === undefined || timer.endsAt === null || arming.get(id) === timer.endsAt) return;
  const endsAt = timer.endsAt;
  const key = alarmKey(id, endsAt);
  arming.set(id, endsAt);
  const settle = (notificationId: string | null) => {
    if (arming.get(id) === endsAt) arming.delete(id);
    if (read(id)?.endsAt === endsAt) timers$.byId[id]?.notificationId.set(notificationId);
    else void cancelAlarm(key).catch(ignore);
  };
  scheduleAlarm(key, timer.label, endsAt, { recipeId: timer.recipeId, factor: timer.factor, system: timer.system })
    .then(
      notificationId => {
        timers$.alarmsAllowed.set(notificationId !== null);
        settle(notificationId);
      },
      () => settle(null)
    )
    .catch(ignore);
};

// why: cancelling by name also clears an alarm that already rang from the notification shade.
const disarm = (id: string) => {
  const endsAt = read(id)?.endsAt ?? null;
  if (endsAt === null) return;
  void cancelAlarm(alarmKey(id, endsAt)).catch(ignore);
  timers$.byId[id]?.notificationId.set(null);
};

// why: a timer whose recipe was deleted, or that finished long ago, would show in every Cook session.
const drop = (id: string) => {
  disarm(id);
  timers$.byId[id]?.delete();
};

// why: Review Focus 3. An ended timer's alarm already rang (or was missed); it shows Done and is never re-armed.
const restoreRunning = (timer: RunningTimer, now: number) => {
  if (isDone(timer, now)) timers$.byId[timer.id]?.notificationId.set(null);
  else if (timer.notificationId === null) arm(timer.id);
};

export const timersActions = {
  tick: (now: number) => {
    now$.set(now);
  },

  startTimer: (input: NewTimer, now: number): string => {
    const id = newId();
    const totalMs = Math.max(SECOND, input.seconds * SECOND);
    timers$.byId[id]?.set({
      id,
      recipeId: input.recipeId,
      label: input.label,
      endsAt: now + totalMs,
      pausedLeft: null,
      notificationId: null,
      totalMs,
      source: input.source,
      factor: input.factor,
      system: input.system,
    });
    arm(id);
    return id;
  },

  pauseTimer: (id: string, now: number) => {
    const timer = read(id);
    if (timer === undefined || timer.endsAt === null || isDone(timer, now)) return;
    disarm(id);
    batch(() => {
      timers$.byId[id]?.pausedLeft.set(timeLeft(timer, now));
      timers$.byId[id]?.endsAt.set(null);
    });
  },

  resumeTimer: (id: string, now: number) => {
    const timer = read(id);
    if (timer === undefined || timer.endsAt !== null) return;
    batch(() => {
      timers$.byId[id]?.endsAt.set(now + timeLeft(timer, now));
      timers$.byId[id]?.pausedLeft.set(null);
    });
    arm(id);
  },

  // why: a finished timer gets one fresh minute from now, with its bar starting again from empty.
  addMinute: (id: string, now: number) => {
    const timer = read(id);
    if (timer === undefined) return;
    const done = isDone(timer, now);
    disarm(id);
    batch(() => {
      timers$.byId[id]?.totalMs.set(done ? MINUTE : timer.totalMs + MINUTE);
      if (timer.endsAt === null) timers$.byId[id]?.pausedLeft.set(timeLeft(timer, now) + MINUTE);
      else timers$.byId[id]?.endsAt.set(Math.max(timer.endsAt, now) + MINUTE);
    });
    arm(id);
  },

  stopTimer: (id: string) => {
    drop(id);
  },

  // why: a deleted recipe's alarms would still ring and open "not found".
  stopRecipeTimers: (recipeId: string) => {
    for (const timer of Object.values(timers$.byId.peek())) if (timer.recipeId === recipeId) drop(timer.id);
  },

  // why: a new cook starts without the Done tiles of the last one; running and paused timers stay.
  clearFinished: (now: number) => {
    for (const timer of Object.values(timers$.byId.peek()))
      if (timer.endsAt !== null && isDone(timer, now)) drop(timer.id);
  },

  restoreTimers: (now: number) => {
    now$.set(now);
    const recipes = recipes$.byId.peek();
    for (const timer of Object.values(timers$.byId.peek())) {
      if (recipes[timer.recipeId] === undefined || (timer.endsAt !== null && now - timer.endsAt > STALE_AFTER)) {
        drop(timer.id);
      } else if (timer.endsAt !== null) restoreRunning(timer, now);
    }
  },

  reset: () => {
    arming.clear();
    timers$.set(initialState());
  },
};
