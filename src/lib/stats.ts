import { dayKey } from './dates';

export type Daily = Record<string, number>;

/** Merges per-mantra histories into one day → count map. */
export function combine(histories: Daily[]): Daily {
  const out: Daily = {};
  for (const h of histories) for (const [k, v] of Object.entries(h)) out[k] = (out[k] ?? 0) + v;
  return out;
}

function daysAgo(n: number): Date {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() - n);
  return d;
}

/** Sum of the last `days` days, including today. */
export function sumLast(daily: Daily, days: number): number {
  let s = 0;
  for (let i = 0; i < days; i++) s += daily[dayKey(daysAgo(i))] ?? 0;
  return s;
}

export function sumAll(daily: Daily): number {
  return Object.values(daily).reduce((a, b) => a + b, 0);
}

export function bestDay(daily: Daily): { key: string; value: number } | null {
  let best: { key: string; value: number } | null = null;
  for (const [key, value] of Object.entries(daily)) if (!best || value > best.value) best = { key, value };
  return best && best.value > 0 ? best : null;
}

export function currentStreak(daily: Daily): number {
  let i = (daily[dayKey(daysAgo(0))] ?? 0) > 0 ? 0 : 1;
  let n = 0;
  while ((daily[dayKey(daysAgo(i))] ?? 0) > 0) {
    n++;
    i++;
  }
  return n;
}

export function longestStreak(daily: Daily): number {
  const keys = Object.keys(daily)
    .filter((k) => daily[k] > 0)
    .sort();
  let best = 0;
  let run = 0;
  let prev: Date | null = null;
  for (const k of keys) {
    const [y, m, d] = k.split('-').map(Number);
    const date = new Date(y, m - 1, d, 12);
    const gap = prev ? Math.round((date.getTime() - prev.getTime()) / 86400000) : 0;
    run = gap === 1 ? run + 1 : 1;
    best = Math.max(best, run);
    prev = date;
  }
  return best;
}

/** Last `n` days oldest-first, for bar charts. */
export function lastDays(daily: Daily, n: number): { date: Date; value: number }[] {
  return Array.from({ length: n }, (_, i) => {
    const date = daysAgo(n - 1 - i);
    return { date, value: daily[dayKey(date)] ?? 0 };
  });
}

/**
 * Calendar grid of `weeks` columns × 7 rows (Sunday first), ending with the current week.
 * Future days are null.
 */
export function calendarGrid(daily: Daily, weeks: number): ({ key: string; value: number } | null)[][] {
  const today = daysAgo(0);
  const start = new Date(today);
  start.setDate(start.getDate() - today.getDay() - (weeks - 1) * 7);
  const cols: ({ key: string; value: number } | null)[][] = [];
  for (let w = 0; w < weeks; w++) {
    const col: ({ key: string; value: number } | null)[] = [];
    for (let d = 0; d < 7; d++) {
      const date = new Date(start);
      date.setDate(start.getDate() + w * 7 + d);
      if (date > today) col.push(null);
      else {
        const key = dayKey(date);
        col.push({ key, value: daily[key] ?? 0 });
      }
    }
    cols.push(col);
  }
  return cols;
}
