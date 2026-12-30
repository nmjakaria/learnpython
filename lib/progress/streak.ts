import type { ActivityState } from "./activity-store";

export interface StreakState {
  currentStreak: number;
  longestStreak: number;
  totalLearningDays: number;
  lastActivityDate: string | null;
}

function parseDateKey(key: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(key)) return null;
  const [y, m, d] = key.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  if (dt.getFullYear() !== y || dt.getMonth() !== m - 1 || dt.getDate() !== d) return null;
  return dt;
}

function diffDays(a: string, b: string): number | null {
  const da = parseDateKey(a);
  const db = parseDateKey(b);
  if (!da || !db) return null;
  const msPerDay = 24 * 60 * 60 * 1000;
  return Math.round((db.getTime() - da.getTime()) / msPerDay);
}

export function getUniqueActivityDates(activity: ActivityState): string[] {
  const set = new Set<string>();
  for (const dateKey of Object.values(activity)) {
    if (parseDateKey(dateKey)) set.add(dateKey);
  }
  return Array.from(set).sort();
}

export function calculateStreak(activity: ActivityState): StreakState {
  const dates = getUniqueActivityDates(activity);
  if (dates.length === 0) {
    return { currentStreak: 0, longestStreak: 0, totalLearningDays: 0, lastActivityDate: null };
  }

  let longest = 1;
  let run = 1;
  for (let i = 1; i < dates.length; i++) {
    const diff = diffDays(dates[i - 1], dates[i]);
    if (diff === 1) {
      run += 1;
      if (run > longest) longest = run;
    } else if (diff === 0) {
      // duplicate date shouldn't happen, ignore
    } else {
      run = 1;
    }
  }

  // Current streak = consecutive run ending at the latest recorded activity day.
  // Deterministic (no current-date dependency) so it is hydration/prerender safe.
  let current = 1;
  for (let i = dates.length - 1; i > 0; i--) {
    const diff = diffDays(dates[i - 1], dates[i]);
    if (diff === 1) current += 1;
    else if (diff === 0) continue;
    else break;
  }

  return {
    currentStreak: current,
    longestStreak: longest,
    totalLearningDays: dates.length,
    lastActivityDate: dates[dates.length - 1],
  };
}
