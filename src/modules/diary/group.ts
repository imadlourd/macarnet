// what: the Diary tab's day groups, newest first, and its headings ("Tue 22 Dec", "11 dishes in December").
import { t } from "@/modules/lang";

import type { CookEntry } from "./types";

export interface DayGroup {
  day: string;
  entries: CookEntry[];
}

// why: an entry keeps only its day, so on one day the one added last (later in the store) comes first.
export const groupByDay = (entries: CookEntry[]): DayGroup[] => {
  const sorted = entries
    .map((entry, order) => ({ entry, order }))
    .sort((a, b) => b.entry.date.localeCompare(a.entry.date) || b.order - a.order);
  const groups: DayGroup[] = [];
  for (const { entry } of sorted) {
    const last = groups[groups.length - 1];
    if (last?.day === entry.date) last.entries.push(entry);
    else groups.push({ day: entry.date, entries: [entry] });
  }
  return groups;
};

const pad = (n: number): string => String(n).padStart(2, "0");

export const monthCount = (entries: CookEntry[], year: number, month: number): number => {
  const prefix = `${year}-${pad(month)}-`;
  return entries.filter(entry => entry.date.startsWith(prefix)).length;
};

// why: dates are local calendar days, read as UTC so the weekday never shifts with the phone's time zone.
const parseDay = (day: string): Date => new Date(`${day.slice(0, 10)}T00:00:00Z`);

export const dayHeading = (day: string, today: string): string => {
  const date = parseDay(day);
  const short = `${t.dates.weekdays[date.getUTCDay()] ?? ""} ${date.getUTCDate()} ${t.dates.months[date.getUTCMonth()] ?? ""}`;
  return date.getUTCFullYear() === parseDay(today).getUTCFullYear() ? short : `${short} ${date.getUTCFullYear()}`;
};

export const monthHeading = (entries: CookEntry[], today: string): string => {
  const date = parseDay(today);
  const count = monthCount(entries, date.getUTCFullYear(), date.getUTCMonth() + 1);
  return t.diary.monthCount(count, t.dates.monthNames[date.getUTCMonth()] ?? "");
};
