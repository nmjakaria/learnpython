import { getCurriculum } from "@/lib/content";

const STORAGE_KEY = "learnpython:progress:v1";
const EMPTY: readonly string[] = [];

let snapshot: readonly string[] = EMPTY;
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

function readStored(): readonly string[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY;
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return EMPTY;
    const valid = getValidLessonIds();
    return parsed.filter(
      (id): id is string => typeof id === "string" && valid.has(id),
    );
  } catch {
    return EMPTY;
  }
}

function ensureInitialized(): void {
  if (initialized || typeof window === "undefined") return;
  initialized = true;
  snapshot = readStored();
}

function commit(next: readonly string[]): void {
  snapshot = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Storage may be unavailable (private mode); progress stays in memory.
  }
  listeners.forEach((listener) => listener());
}

export const progressStore = {
  subscribe(listener: () => void): () => void {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
  getSnapshot(): readonly string[] {
    ensureInitialized();
    return snapshot;
  },
  getServerSnapshot(): readonly string[] {
    return EMPTY;
  },
  toggle(lessonId: string): void {
    ensureInitialized();
    if (!getValidLessonIds().has(lessonId)) return;
    commit(
      snapshot.includes(lessonId)
        ? snapshot.filter((id) => id !== lessonId)
        : [...snapshot, lessonId],
    );
  },
  markComplete(lessonId: string): void {
    ensureInitialized();
    if (!getValidLessonIds().has(lessonId) || snapshot.includes(lessonId)) return;
    commit([...snapshot, lessonId]);
  },
  reset(): void {
    ensureInitialized();
    commit(EMPTY);
  },
};
