import { getCurriculum } from "@/lib/content";

export const ACTIVITY_STORAGE_KEY = "learnpython:activity:v1";

// Maps lessonId -> local YYYY-MM-DD when it was first completed.
export type ActivityState = Readonly<Record<string, string>>;

const EMPTY: ActivityState = {};

let snapshot: ActivityState = EMPTY;
let initialized = false;
const listeners = new Set<() => void>();

let cachedLessonIds: Set<string> | null = null;
function getValidLessonIds(): Set<string> {
  if (!cachedLessonIds) {
    cachedLessonIds = new Set<string>();
    for (const courseModule of getCurriculum().modules) {
      for (const chapter of courseModule.chapters) {
        for (const lesson of chapter.lessons) {
          cachedLessonIds.add(`${courseModule.slug}/${chapter.slug}/${lesson.slug}`);
        }
      }
    }
  }
  return cachedLessonIds;
}

function isValidLocalDateKey(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [y, m, d] = value.split("-").map(Number);
  if (!y || !m || !d) return false;
  const dt = new Date(y, m - 1, d);
  if (dt.getFullYear() !== y || dt.getMonth() !== m - 1 || dt.getDate() !== d) return false;
  // reject future dates beyond "today" local by more than 1 day tolerance
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (dt.getTime() > today.getTime() + 24 * 60 * 60 * 1000) return false;
  return y >= 2020;
}

export function localDateKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function sanitizeActivity(value: unknown): ActivityState {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return EMPTY;
  const valid = getValidLessonIds();
  const next: Record<string, string> = {};
  for (const [lessonId, dateKey] of Object.entries(value as Record<string, unknown>)) {
    if (!valid.has(lessonId)) continue;
    if (typeof dateKey !== "string" || !isValidLocalDateKey(dateKey)) continue;
    next[lessonId] = dateKey;
  }
  return Object.keys(next).length === 0 ? EMPTY : next;
}

function readStored(): ActivityState {
  try {
    const raw = window.localStorage.getItem(ACTIVITY_STORAGE_KEY);
    if (!raw) return EMPTY;
    return sanitizeActivity(JSON.parse(raw));
  } catch {
    return EMPTY;
  }
}

function ensureInitialized(): void {
  if (initialized || typeof window === "undefined") return;
  initialized = true;
  snapshot = readStored();
}

function commit(next: ActivityState): void {
  snapshot = next;
  try {
    window.localStorage.setItem(ACTIVITY_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
  listeners.forEach((l) => l());
}

export const activityStore = {
  subscribe(listener: () => void): () => void {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
  getSnapshot(): ActivityState {
    ensureInitialized();
    return snapshot;
  },
  getServerSnapshot(): ActivityState {
    return EMPTY;
  },
  recordCompletion(lessonId: string, date = new Date()): void {
    ensureInitialized();
    if (!getValidLessonIds().has(lessonId)) return;
    if (snapshot[lessonId]) return; // keep first completion day; no duplicate inflation
    const key = localDateKey(date);
    if (!isValidLocalDateKey(key)) return;
    commit({ ...snapshot, [lessonId]: key });
  },
  removeCompletion(lessonId: string): void {
    ensureInitialized();
    if (!snapshot[lessonId]) return;
    const rest = { ...snapshot };
    delete rest[lessonId];
    commit(Object.keys(rest).length ? rest : EMPTY);
  },
  reset(): void {
    ensureInitialized();
    commit(EMPTY);
  },
  replaceState(value: unknown): void {
    ensureInitialized();
    commit(sanitizeActivity(value));
  },
};
