import { beforeEach, describe, expect, mock, test } from "bun:test";

import { draftToRecipe, type RunningTimer, timerProgress } from "@/modules/recipe";
import { recipesActions } from "@/stores/recipes-store";

const scheduled: { key: string; label: string; at: number }[] = [];
const cancelled: string[] = [];
const alarms = { answer: "allowed" as "allowed" | "denied" | "error" };

await mock.module("@/lib/timer-alarms", () => ({
  scheduleAlarm: (key: string, label: string, at: number) => {
    scheduled.push({ key, label, at });
    if (alarms.answer === "error") return Promise.reject(new Error("schedule failed"));
    return Promise.resolve(alarms.answer === "allowed" ? key : null);
  },
  cancelAlarm: (key: string) => {
    cancelled.push(key);
    return Promise.resolve();
  },
}));

const { timers$, timersActions } = await import("@/stores/timers-store");

const MINUTE = 60_000;
const NOW = 1_800_000_000_000;

const settle = () => new Promise(resolve => setTimeout(resolve, 0));

const key = (id: string, endsAt: number) => `${id}:${endsAt}`;

const stored = (id: string, endsAt: number | null, notificationId: string | null, recipeId = "r1"): RunningTimer => ({
  id,
  recipeId,
  label: id,
  endsAt,
  pausedLeft: endsAt === null ? 3 * MINUTE : null,
  notificationId,
  totalMs: 20 * MINUTE,
  source: null,
  factor: 1,
  system: "metric",
});

const start = () =>
  timersActions.startTimer(
    { recipeId: "r1", label: "Simmer", seconds: 20 * 60, source: "s1:0", factor: 2, system: "us" },
    NOW
  );

const draft = {
  title: "Tagine",
  rows: [],
  servings: null,
  prepMin: null,
  cookMin: null,
  totalMin: null,
  tags: [],
  imageUrl: null,
  source: { kind: "typed" as const },
};

beforeEach(() => {
  timersActions.reset();
  recipesActions.reset();
  recipesActions.saveRecipe(draftToRecipe(draft, "r1", "2026-12-28T10:00:00.000Z"));
  scheduled.length = 0;
  cancelled.length = 0;
  alarms.answer = "allowed";
});

describe("timersActions", () => {
  test("starting a timer schedules its alarm for the end time, named by the timer and that end time", async () => {
    const id = start();
    await settle();

    expect(scheduled).toEqual([{ key: key(id, NOW + 20 * MINUTE), label: "Simmer", at: NOW + 20 * MINUTE }]);
    expect(timers$.byId[id]?.notificationId.peek()).toBe(key(id, NOW + 20 * MINUTE));
    expect(timers$.alarmsAllowed.peek()).toBe(true);
  });

  test("pause cancels the alarm and resume schedules a new one for the time left", async () => {
    const id = start();
    await settle();

    timersActions.pauseTimer(id, NOW + 5 * MINUTE);
    expect(cancelled).toEqual([key(id, NOW + 20 * MINUTE)]);
    expect(timers$.byId[id]?.pausedLeft.peek()).toBe(15 * MINUTE);

    timersActions.resumeTimer(id, NOW + 50 * MINUTE);
    await settle();
    expect(scheduled[1]).toEqual({ key: key(id, NOW + 65 * MINUTE), label: "Simmer", at: NOW + 65 * MINUTE });
  });

  test("+1 min moves the alarm a minute later, and Stop cancels it and removes the timer", async () => {
    const id = start();
    await settle();

    timersActions.addMinute(id, NOW + MINUTE);
    await settle();
    expect(cancelled).toEqual([key(id, NOW + 20 * MINUTE)]);
    expect(scheduled[1]?.at).toBe(NOW + 21 * MINUTE);

    timersActions.stopTimer(id);
    expect(cancelled).toEqual([key(id, NOW + 20 * MINUTE), key(id, NOW + 21 * MINUTE)]);
    expect(timers$.byId.peek()[id]).toBeUndefined();
  });

  test("+1 min on a finished timer starts a fresh one-minute bar", () => {
    timers$.byId.set({ old: stored("old", NOW - 5 * MINUTE, null) });

    timersActions.addMinute("old", NOW);

    const timer = timers$.byId.peek().old;
    expect(timer?.endsAt).toBe(NOW + MINUTE);
    expect(timer === undefined ? -1 : timerProgress(timer, NOW)).toBe(0);
    expect(timer === undefined ? -1 : timerProgress(timer, NOW + MINUTE / 2)).toBe(0.5);
  });

  test("stopping a finished timer clears its alert from the shade", () => {
    timers$.byId.set({ old: stored("old", NOW - 5 * MINUTE, null) });

    timersActions.stopTimer("old");

    expect(cancelled).toEqual([key("old", NOW - 5 * MINUTE)]);
  });

  test("pausing and resuming before the first alarm is back still leaves one alarm, at the new end", async () => {
    const id = start();
    timersActions.pauseTimer(id, NOW + MINUTE);
    timersActions.resumeTimer(id, NOW + 2 * MINUTE);
    await settle();

    expect(scheduled.map(alarm => alarm.at)).toEqual([NOW + 20 * MINUTE, NOW + 21 * MINUTE]);
    expect(new Set(cancelled)).toEqual(new Set([key(id, NOW + 20 * MINUTE)]));
    expect(timers$.byId[id]?.notificationId.peek()).toBe(key(id, NOW + 21 * MINUTE));
  });

  test("an alarm that comes back after the timer was stopped is cancelled", async () => {
    const id = start();
    timersActions.stopTimer(id);
    await settle();

    expect(cancelled).toEqual([key(id, NOW + 20 * MINUTE), key(id, NOW + 20 * MINUTE)]);
  });

  test("only a refused permission marks alarms off; a failed schedule leaves that alone", async () => {
    alarms.answer = "error";
    start();
    await settle();
    expect(timers$.alarmsAllowed.peek()).toBeNull();

    alarms.answer = "denied";
    start();
    await settle();
    expect(timers$.alarmsAllowed.peek()).toBe(false);
  });
});

describe("restoreTimers (Review Focus 3)", () => {
  test("a timer that ended 10 minutes ago shows Done and gets no new alarm", async () => {
    timers$.byId.set({ old: stored("old", NOW - 10 * MINUTE, "alarm-old") });

    timersActions.restoreTimers(NOW);
    await settle();

    expect(scheduled).toEqual([]);
    expect(timers$.byId.old?.notificationId.peek()).toBeNull();
    expect(timers$.byId.old?.endsAt.peek()).toBe(NOW - 10 * MINUTE);
  });

  test("a running timer keeps its alarm, a paused one stays silent, one that lost its alarm gets it back", async () => {
    timers$.byId.set({
      armed: stored("armed", NOW + 5 * MINUTE, "alarm-armed"),
      paused: stored("paused", null, null),
      lost: stored("lost", NOW + 8 * MINUTE, null),
    });

    timersActions.restoreTimers(NOW);
    timersActions.restoreTimers(NOW);
    await settle();

    expect(scheduled).toEqual([{ key: key("lost", NOW + 8 * MINUTE), label: "lost", at: NOW + 8 * MINUTE }]);
    expect(timers$.byId.armed?.notificationId.peek()).toBe("alarm-armed");
  });

  test("an alarm whose id was lost (the app died mid-schedule) is re-armed under the same name and still stops", async () => {
    timers$.byId.set({ lost: stored("lost", NOW + 8 * MINUTE, null) });
    timersActions.restoreTimers(NOW);
    await settle();
    timers$.byId.lost?.notificationId.set(null);

    timersActions.restoreTimers(NOW);
    await settle();
    timers$.byId.lost?.notificationId.set(null);
    timersActions.stopTimer("lost");

    expect(scheduled.map(alarm => alarm.key)).toEqual([key("lost", NOW + 8 * MINUTE), key("lost", NOW + 8 * MINUTE)]);
    expect(cancelled).toEqual([key("lost", NOW + 8 * MINUTE)]);
  });

  test("a timer whose recipe was deleted is dropped, alarm and all", async () => {
    timers$.byId.set({ orphan: stored("orphan", NOW + 8 * MINUTE, null, "gone") });

    timersActions.restoreTimers(NOW);
    await settle();

    expect(timers$.byId.peek().orphan).toBeUndefined();
    expect(scheduled).toEqual([]);
    expect(cancelled).toEqual([key("orphan", NOW + 8 * MINUTE)]);
  });
});

describe("restoreTimers drops finished timers", () => {
  test("a timer that ended over 30 minutes ago is dropped with its alarm; a recent or paused one stays", () => {
    timers$.byId.set({
      stale: stored("stale", NOW - 31 * MINUTE, "alarm-stale"),
      recent: stored("recent", NOW - 29 * MINUTE, null),
      paused: stored("paused", null, null),
    });

    timersActions.restoreTimers(NOW);

    expect(Object.keys(timers$.byId.peek()).sort()).toEqual(["paused", "recent"]);
    expect(cancelled).toEqual([key("stale", NOW - 31 * MINUTE)]);
  });

  test("a later restore drops the timer that was still shown as Done before", () => {
    timers$.byId.set({ done: stored("done", NOW - 10 * MINUTE, null) });

    timersActions.restoreTimers(NOW);
    expect(timers$.byId.peek().done).toBeDefined();

    timersActions.restoreTimers(NOW + 21 * MINUTE + 1);
    expect(timers$.byId.peek().done).toBeUndefined();
  });

  test("clearFinished drops ended timers and cancels their alarms; running and paused ones stay", () => {
    timers$.byId.set({
      doneOne: stored("doneOne", NOW - MINUTE, "alarm-1"),
      doneTwo: stored("doneTwo", NOW, null, "r2"),
      running: stored("running", NOW + 5 * MINUTE, "alarm-r", "r2"),
      paused: stored("paused", null, null),
    });

    timersActions.clearFinished(NOW);

    expect(Object.keys(timers$.byId.peek()).sort()).toEqual(["paused", "running"]);
    expect(cancelled.sort()).toEqual([key("doneOne", NOW - MINUTE), key("doneTwo", NOW)]);
  });

  test("stopRecipeTimers cancels and removes only that recipe's timers", () => {
    timers$.byId.set({
      mine: stored("mine", NOW + 5 * MINUTE, null, "r1"),
      other: stored("other", NOW + 5 * MINUTE, null, "r2"),
    });

    timersActions.stopRecipeTimers("r1");

    expect(Object.keys(timers$.byId.peek())).toEqual(["other"]);
    expect(cancelled).toEqual([key("mine", NOW + 5 * MINUTE)]);
  });
});
