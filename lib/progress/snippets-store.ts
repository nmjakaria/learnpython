import { getCurriculum } from "@/lib/content";

export const SNIPPETS_STORAGE_KEY = "learnpython:snippets:v1";
const MAX_CODE_LENGTH = 20000;

export interface SavedSnippet {
  id: string; // stable key
  lessonId: string;
  blockKey: string;
  code: string;
  language: "python" | "text";
  label: string;
  createdAt: string;
  updatedAt: string;
}

export type SnippetsState = Readonly<Record<string, SavedSnippet>>;

const EMPTY: SnippetsState = Object.freeze({});

let snapshot: SnippetsState = EMPTY;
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

function sanitizeSnippet(value: unknown): SavedSnippet | null {
  if (!isRecord(value)) return null;
  const id = typeof value.id === "string" ? value.id : null;
  const lessonId = typeof value.lessonId === "string" ? value.lessonId : null;
  const blockKey = typeof value.blockKey === "string" ? value.blockKey : null;
  const code = typeof value.code === "string" ? value.code : null;
  const language = value.language === "python" || value.language === "text" ? value.language : null;
  const label = typeof value.label === "string" ? value.label : null;
  const createdAt = typeof value.createdAt === "string" ? value.createdAt : null;
  const updatedAt = typeof value.updatedAt === "string" ? value.updatedAt : null;
  if (!id || !lessonId || !blockKey || code === null || !language || !label || !createdAt || !updatedAt) return null;
  if (!getValidLessonIds().has(lessonId)) return null;
  if (!code.trim()) return null;
  return {
    id,
    lessonId,
    blockKey,
    code: code.slice(0, MAX_CODE_LENGTH),
    language,
    label: label.slice(0, 120),
    createdAt,
    updatedAt,
  };
}

function readStored(): SnippetsState {
  try {
    const raw = window.localStorage.getItem(SNIPPETS_STORAGE_KEY);
    if (!raw) return EMPTY;
    const parsed: unknown = JSON.parse(raw);
    if (!isRecord(parsed)) return EMPTY;
    const next: Record<string, SavedSnippet> = {};
    for (const [key, value] of Object.entries(parsed)) {
      const snippet = sanitizeSnippet(value);
      if (snippet && key === snippet.id) next[key] = snippet;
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

function commit(next: SnippetsState): void {
  snapshot = next;
  try {
    window.localStorage.setItem(SNIPPETS_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Storage unavailable; keep in memory.
  }
  listeners.forEach((listener) => listener());
}

export function sanitizeSnippets(value: unknown): SnippetsState {
  if (!isRecord(value)) return EMPTY;
  const next: Record<string, SavedSnippet> = {};
  for (const [key, v] of Object.entries(value)) {
    const snippet = sanitizeSnippet(v);
    if (snippet && key === snippet.id) next[key] = snippet;
  }
  return Object.keys(next).length === 0 ? EMPTY : next;
}

export const snippetsStore = {
  subscribe(listener: () => void): () => void {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
  getSnapshot(): SnippetsState {
    ensureInitialized();
    return snapshot;
  },
  getServerSnapshot(): SnippetsState {
    return EMPTY;
  },
  save(input: { id: string; lessonId: string; blockKey: string; code: string; language: "python" | "text"; label: string }): void {
    ensureInitialized();
    const { id, lessonId, blockKey, language } = input;
    const code = input.code.slice(0, MAX_CODE_LENGTH);
    const label = input.label.slice(0, 120) || "snippet";
    if (!id || !lessonId || !blockKey || !code.trim()) return;
    if (!getValidLessonIds().has(lessonId)) return;
    const now = new Date().toISOString();
    const prev = snapshot[id];
    commit({
      ...snapshot,
      [id]: {
        id,
        lessonId,
        blockKey,
        code,
        language,
        label,
        createdAt: prev?.createdAt ?? now,
        updatedAt: now,
      },
    });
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
    commit(sanitizeSnippets(value));
  },
};
