// what: how often a recipe was cooked, when last, and its newest rating; and a cook date as a short word.
import { t } from "@/modules/lang";

import type { CookEntry, Rating } from "./types";

export interface CookHistory {
  count: number;
  lastDate: string | null;
  rating: Rating | null;
}

export const cookHistory = (entries: CookEntry[], recipeId: string): CookHistory => {
  const own = entries.filter(entry => entry.recipeId === recipeId).sort((a, b) => b.date.localeCompare(a.date));
  return {
    count: own.length,
    lastDate: own[0]?.date ?? null,
    rating: own.find(entry => entry.rating !== null)?.rating ?? null,
  };
};

const DAY_MS = 86_400_000;
const WEEK_DAYS = 7;

// why: dates are local calendar days ("2026-12-22"), so they are read as UTC to count whole days.
const parseDay = (day: string): Date => new Date(`${day.slice(0, 10)}T00:00:00Z`);

export const dayLabel = (day: string, today: string): string => {
  const date = parseDay(day);
  const ago = Math.round((parseDay(today).getTime() - date.getTime()) / DAY_MS);
  if (ago === 0) return t.dates.today;
  if (ago === 1) return t.dates.yesterday;
  if (ago > 1 && ago < WEEK_DAYS) return t.dates.weekdays[date.getUTCDay()] ?? "";
  const short = `${date.getUTCDate()} ${t.dates.months[date.getUTCMonth()] ?? ""}`;
  return date.getUTCFullYear() === parseDay(today).getUTCFullYear() ? short : `${short} ${date.getUTCFullYear()}`;
};

const pad = (n: number): string => String(n).padStart(2, "0");

export const localDay = (now: Date): string => `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
