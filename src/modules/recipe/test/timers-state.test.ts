import { describe, expect, test } from "bun:test";

import { clockText, isDone, type RunningTimer, timeLeft, timerProgress } from "@/modules/recipe";

const MINUTE = 60_000;
const NOW = 1_800_000_000_000;

const running = (endsAt: number): RunningTimer => ({
  id: "t1",
  recipeId: "r1",
  label: "Simmer",
  endsAt,
  pausedLeft: null,
  notificationId: "n1",
  totalMs: 20 * MINUTE,
  source: "s1:0",
  factor: 1,
  system: "metric",
});

describe("timeLeft", () => {
  test("a running timer counts down with the clock", () => {
    const timer = running(NOW + 20 * MINUTE);

    expect(timeLeft(timer, NOW)).toBe(20 * MINUTE);
    expect(timeLeft(timer, NOW + 5 * MINUTE)).toBe(15 * MINUTE);
    expect(isDone(timer, NOW + 5 * MINUTE)).toBe(false);
  });

  test("a paused timer keeps its time however long it waits", () => {
    const timer: RunningTimer = { ...running(NOW), endsAt: null, pausedLeft: 7 * MINUTE };

    expect(timeLeft(timer, NOW)).toBe(7 * MINUTE);
    expect(timeLeft(timer, NOW + 60 * MINUTE)).toBe(7 * MINUTE);
    expect(isDone(timer, NOW + 60 * MINUTE)).toBe(false);
  });

  test("a timer that ended 10 minutes ago has nothing left and is done, never negative", () => {
    const timer = running(NOW - 10 * MINUTE);

    expect(timeLeft(timer, NOW)).toBe(0);
    expect(isDone(timer, NOW)).toBe(true);
  });
});

describe("clockText and timerProgress", () => {
  test("shows minutes and seconds, rounding a part second up, and hours past an hour", () => {
    expect(clockText(20 * MINUTE)).toBe("20:00");
    expect(clockText(6 * MINUTE + 41_200)).toBe("06:42");
    expect(clockText(0)).toBe("00:00");
    expect(clockText(90 * MINUTE)).toBe("1:30:00");
  });

  test("progress runs from 0 to 1 and stays there once done", () => {
    const timer = running(NOW + 20 * MINUTE);

    expect(timerProgress(timer, NOW)).toBe(0);
    expect(timerProgress(timer, NOW + 5 * MINUTE)).toBe(0.25);
    expect(timerProgress(timer, NOW + 30 * MINUTE)).toBe(1);
  });
});
