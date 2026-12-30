import { getCurriculum } from "@/lib/content";

export const QUIZ_STORAGE_KEY = "learnpython:quiz-progress:v1";

export interface QuizAttemptRecord {
  attempts: number;
  latestCorrect: number;
  latestTotal: number;
  latestPercent: number;
  bestCorrect: number;
  bestTotal: number;
  bestPercent: number;
  lastAttemptAt: string;
}

export type QuizProgressState = Readonly<Record<string, QuizAttemptRecord>>;

const EMPTY: QuizProgressState = Object.freeze({});

let snapshot: QuizProgressState = EMPTY;
let initialized = false;
const listeners = new Set<() => void>();

let cachedLessonIds: Set<string> | null = null;
function getValidLessonIds(): Set<string> {
  if (!cachedLessonIds) {
    cachedLessonIds = new Set<string>();
    for (const courseModule of getCurriculum().modules) {
      for (const chapter of courseModule.chapters) {
        for (const lesson of chapter.lessons) {
          cachedLessonIds.add(
            `${courseModule.slug}/${chapter.slug}/${lesson.slug}`,
          );
        }
      }
    }
  }
  return cachedLessonIds;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function toFiniteInt(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) && Number.isInteger(value)
    ? value
    : null;
}

function sanitizeRecord(value: unknown): QuizAttemptRecord | null {
  if (!isRecord(value)) return null;
  const attempts = toFiniteInt(value.attempts);
  const latestCorrect = toFiniteInt(value.latestCorrect);
  const latestTotal = toFiniteInt(value.latestTotal);
  const latestPercent = toFiniteInt(value.latestPercent);
  const bestCorrect = toFiniteInt(value.bestCorrect);
  const bestTotal = toFiniteInt(value.bestTotal);
  const bestPercent = toFiniteInt(value.bestPercent);
  const lastAttemptAt = typeof value.lastAttemptAt === "string" ? value.lastAttemptAt : null;
  if (
    attempts === null ||
    latestCorrect === null ||
    latestTotal === null ||
    latestPercent === null ||
    bestCorrect === null ||
    bestTotal === null ||
    bestPercent === null ||
    lastAttemptAt === null
  ) {
    return null;
  }
  if (
    attempts < 0 ||
    latestTotal <= 0 ||
    bestTotal <= 0 ||
    latestCorrect < 0 ||
    bestCorrect < 0 ||
    latestCorrect > latestTotal ||
    bestCorrect > bestTotal ||
    latestPercent < 0 ||
    latestPercent > 100 ||
    bestPercent < 0 ||
    bestPercent > 100
  ) {
    return null;
  }
  return {
    attempts,
    latestCorrect,
    latestTotal,
    latestPercent,
    bestCorrect,
    bestTotal,
    bestPercent,
    lastAttemptAt,
  };
}

function readStored(): QuizProgressState {
  try {
    const raw = window.localStorage.getItem(QUIZ_STORAGE_KEY);
    if (!raw) return EMPTY;
    const parsed: unknown = JSON.parse(raw);
    if (!isRecord(parsed)) return EMPTY;
    const validLessonIds = getValidLessonIds();
    const next: Record<string, QuizAttemptRecord> = {};
    for (const [key, value] of Object.entries(parsed)) {
      if (typeof key !== "string") continue;
      const lessonId = key.split("::")[0];
      if (!lessonId || !validLessonIds.has(lessonId)) continue;
      const record = sanitizeRecord(value);
      if (record) next[key] = record;
    }
    return Object.keys(next).length === 0 ? EMPTY : next;
  } catch {
    return EMPTY;
  }
}

function ensureInitialized(): void {
  if (initialized || typeof window === "undefined") return;
  initialized = true;
  snapshot = readStored();
}

function commit(next: QuizProgressState): void {
  snapshot = next;
  try {
    window.localStorage.setItem(QUIZ_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Storage may be unavailable; keep in memory.
  }
  listeners.forEach((listener) => listener());
}

export function recordQuizAttempt(input: {
  quizKey: string;
  correct: number;
  total: number;
}): void {
  ensureInitialized();
  const { quizKey, correct, total } = input;
  if (!quizKey || total <= 0 || correct < 0 || correct > total) return;
  const lessonId = quizKey.split("::")[0];
  if (!lessonId || !getValidLessonIds().has(lessonId)) return;

  const prev = snapshot[quizKey];
  const percent = Math.round((correct / total) * 100);
  const isBetter =
    !prev ||
    percent > prev.bestPercent ||
    (percent === prev.bestPercent && correct > prev.bestCorrect);

  const nextRecord: QuizAttemptRecord = {
    attempts: (prev?.attempts ?? 0) + 1,
    latestCorrect: correct,
    latestTotal: total,
    latestPercent: percent,
    bestCorrect: isBetter ? correct : prev!.bestCorrect,
    bestTotal: isBetter ? total : prev!.bestTotal,
    bestPercent: isBetter ? percent : prev!.bestPercent,
    lastAttemptAt: new Date().toISOString(),
  };

  commit({ ...snapshot, [quizKey]: nextRecord });
}

export function sanitizeQuizProgress(value: unknown): QuizProgressState {
  if (!isRecord(value)) return EMPTY;
  const validLessonIds = getValidLessonIds();
  const next: Record<string, QuizAttemptRecord> = {};
  for (const [key, v] of Object.entries(value)) {
    if (typeof key !== "string") continue;
    const lessonId = key.split("::")[0];
    if (!lessonId || !validLessonIds.has(lessonId)) continue;
    const record = sanitizeRecord(v);
    if (record) next[key] = record;
  }
  return Object.keys(next).length === 0 ? EMPTY : next;
}

export const quizProgressStore = {
  subscribe(listener: () => void): () => void {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
  getSnapshot(): QuizProgressState {
    ensureInitialized();
    return snapshot;
  },
  getServerSnapshot(): QuizProgressState {
    return EMPTY;
  },
  recordAttempt: recordQuizAttempt,
  reset(): void {
    ensureInitialized();
    commit(EMPTY);
  },
  replaceState(value: unknown): void {
    ensureInitialized();
    commit(sanitizeQuizProgress(value));
  },
};
