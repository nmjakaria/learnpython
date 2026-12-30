import { getCurriculum } from "@/lib/content";

export const NOTES_STORAGE_KEY = "learnpython:notes:v1";

export interface LessonNote {
  id: string;
  lessonId: string;
  text: string;
  createdAt: string;
  updatedAt: string;
}

export type NotesState = Readonly<Record<string, LessonNote>>; // keyed by note id

const EMPTY: NotesState = Object.freeze({});
const MAX_NOTE_LENGTH = 5000;

let snapshot: NotesState = EMPTY;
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

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function sanitizeNote(value: unknown): LessonNote | null {
  if (!isRecord(value)) return null;
  const id = typeof value.id === "string" ? value.id : null;
  const lessonId = typeof value.lessonId === "string" ? value.lessonId : null;
  const text = typeof value.text === "string" ? value.text : null;
  const createdAt = typeof value.createdAt === "string" ? value.createdAt : null;
  const updatedAt = typeof value.updatedAt === "string" ? value.updatedAt : null;
  if (!id || !lessonId || text === null || !createdAt || !updatedAt) return null;
  if (!getValidLessonIds().has(lessonId)) return null;
  const trimmed = text.slice(0, MAX_NOTE_LENGTH);
  if (!trimmed.trim()) return null;
  return { id, lessonId, text: trimmed, createdAt, updatedAt };
}

function readStored(): NotesState {
  try {
    const raw = window.localStorage.getItem(NOTES_STORAGE_KEY);
    if (!raw) return EMPTY;
    const parsed: unknown = JSON.parse(raw);
    if (!isRecord(parsed)) return EMPTY;
    const next: Record<string, LessonNote> = {};
    for (const [key, value] of Object.entries(parsed)) {
      const note = sanitizeNote(value);
      if (note && key === note.id) next[key] = note;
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

function commit(next: NotesState): void {
  snapshot = next;
  try {
    window.localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Storage unavailable; keep in memory.
  }
  listeners.forEach((listener) => listener());
}

function makeId(): string {
  return `note_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

export function sanitizeNotes(value: unknown): NotesState {
  if (!isRecord(value)) return EMPTY;
  const next: Record<string, LessonNote> = {};
  for (const [key, v] of Object.entries(value)) {
    const note = sanitizeNote(v);
    if (note && key === note.id) next[key] = note;
  }
  return Object.keys(next).length === 0 ? EMPTY : next;
}

export const notesStore = {
  subscribe(listener: () => void): () => void {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
  getSnapshot(): NotesState {
    ensureInitialized();
    return snapshot;
  },
  getServerSnapshot(): NotesState {
    return EMPTY;
  },
  save(input: { id?: string; lessonId: string; text: string }): void {
    ensureInitialized();
    const lessonId = input.lessonId;
    const text = input.text.slice(0, MAX_NOTE_LENGTH).trim();
    if (!lessonId || !getValidLessonIds().has(lessonId)) return;
    const now = new Date().toISOString();
    if (input.id && snapshot[input.id]) {
      if (!text) {
        const rest = { ...snapshot };
        delete rest[input.id];
        commit(Object.keys(rest).length ? rest : EMPTY);
        return;
      }
      commit({
        ...snapshot,
        [input.id]: { ...snapshot[input.id], text, updatedAt: now },
      });
      return;
    }
    if (!text) return;
    const id = makeId();
    commit({ ...snapshot, [id]: { id, lessonId, text, createdAt: now, updatedAt: now } });
  },
  remove(id: string): void {
    ensureInitialized();
    if (!snapshot[id]) return;
    const rest = { ...snapshot };
    delete rest[id];
    commit(Object.keys(rest).length ? rest : EMPTY);
  },
  reset(): void {
    ensureInitialized();
    commit(EMPTY);
  },
  replaceState(value: unknown): void {
    ensureInitialized();
    commit(sanitizeNotes(value));
  },
};
