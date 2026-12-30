// what: a Cook mode timer as saved, and what its time left is at a given moment; times are epoch milliseconds.
import type { UnitSystem } from "./units";

// why: running has endsAt, paused has pausedLeft, so the countdown is read from the clock; factor/system reopen it.
export interface RunningTimer {
  id: string;
  recipeId: string;
  label: string;
  endsAt: number | null;
  pausedLeft: number | null;
  notificationId: string | null;
  totalMs: number;
  source: string | null;
  factor: number;
  system: UnitSystem;
}

const SECOND = 1000;
const MINUTE = 60;
const HOUR = 3600;

export const timeLeft = (timer: RunningTimer, now: number): number =>
  Math.max(0, timer.endsAt === null ? (timer.pausedLeft ?? 0) : timer.endsAt - now);

export const isDone = (timer: RunningTimer, now: number): boolean => timeLeft(timer, now) === 0;

export const timerProgress = (timer: RunningTimer, now: number): number =>
  timer.totalMs <= 0 ? 1 : Math.min(1, Math.max(0, 1 - timeLeft(timer, now) / timer.totalMs));

const two = (n: number) => String(n).padStart(2, "0");

// why: a part second rounds up, so the clock shows 00:00 only once the timer has really ended.
export const clockText = (ms: number): string => {
  const total = Math.ceil(Math.max(0, ms) / SECOND);
  const hours = Math.floor(total / HOUR);
  const minutes = Math.floor((total % HOUR) / MINUTE);
  const seconds = total % MINUTE;
  return hours > 0 ? `${hours}:${two(minutes)}:${two(seconds)}` : `${two(minutes)}:${two(seconds)}`;
};

// why: the key ties a running timer back to the chip it came from, so that chip can show the countdown and Done.
export const timerSource = (stepId: string, index: number): string => `${stepId}:${index}`;
