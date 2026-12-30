import { progressStore, sanitizeLessonProgress, LESSON_PROGRESS_STORAGE_KEY } from "./store";
import { quizProgressStore, sanitizeQuizProgress, QUIZ_STORAGE_KEY } from "./quiz-store";
import { notesStore, sanitizeNotes, NOTES_STORAGE_KEY } from "./notes-store";
import { snippetsStore, sanitizeSnippets, SNIPPETS_STORAGE_KEY } from "./snippets-store";
import { activityStore, sanitizeActivity, ACTIVITY_STORAGE_KEY } from "./activity-store";

export const PROGRESS_EXPORT_VERSION = 2;
export const PROGRESS_EXPORT_APP = "learnpython";

export interface ProgressExportV2 {
  version: 2;
  app: "learnpython";
  exportedAt: string;
  data: {
    [LESSON_PROGRESS_STORAGE_KEY]: readonly string[];
    [QUIZ_STORAGE_KEY]: ReturnType<typeof sanitizeQuizProgress>;
    [NOTES_STORAGE_KEY]: ReturnType<typeof sanitizeNotes>;
    [SNIPPETS_STORAGE_KEY]: ReturnType<typeof sanitizeSnippets>;
    [ACTIVITY_STORAGE_KEY]: ReturnType<typeof sanitizeActivity>;
  };
}

export interface ImportSummary {
  lessons: number;
  quizRecords: number;
  notes: number;
  snippets: number;
  activityDays: number;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function buildProgressExport(): ProgressExportV2 {
  const lessons = sanitizeLessonProgress(progressStore.getSnapshot());
  const quiz = sanitizeQuizProgress(quizProgressStore.getSnapshot());
  const notes = sanitizeNotes(notesStore.getSnapshot());
  const snippets = sanitizeSnippets(snippetsStore.getSnapshot());
  const activity = sanitizeActivity(activityStore.getSnapshot());
  return {
    version: 2,
    app: "learnpython",
    exportedAt: new Date().toISOString(),
    data: {
      [LESSON_PROGRESS_STORAGE_KEY]: lessons,
      [QUIZ_STORAGE_KEY]: quiz,
      [NOTES_STORAGE_KEY]: notes,
      [SNIPPETS_STORAGE_KEY]: snippets,
      [ACTIVITY_STORAGE_KEY]: activity,
    },
  };
}

export function downloadProgressExport(): ProgressExportV2 {
  const payload = buildProgressExport();
  const json = JSON.stringify(payload, null, 2);
  const blob = new Blob([json], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  const date = payload.exportedAt.slice(0, 10);
  a.href = url;
  a.download = `learnpython-progress-${date}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  return payload;
}

export function parseAndValidateProgressImport(text: string): { ok: true; data: ProgressExportV2["data"]; summary: ImportSummary } | { ok: false; error: string } {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    return { ok: false, error: "ফাইলটি সঠিক JSON নয়।" };
  }
  if (!isRecord(parsed)) return { ok: false, error: "ফাইলের গঠন সঠিক নয়।" };
  if (parsed.app !== PROGRESS_EXPORT_APP) return { ok: false, error: "এটি Learn Python progress export ফাইল নয়।" };
  if (parsed.version !== 1 && parsed.version !== 2) return { ok: false, error: "এই export version সমর্থিত নয়।" };
  if (!isRecord(parsed.data)) return { ok: false, error: "ফাইলের data অংশ সঠিক নয়।" };

  const data = parsed.data;
  // Only accept known sections; missing sections treated as empty (v1 had no activity).
  const lessons = sanitizeLessonProgress(data[LESSON_PROGRESS_STORAGE_KEY] ?? []);
  const quiz = sanitizeQuizProgress(data[QUIZ_STORAGE_KEY] ?? {});
  const notes = sanitizeNotes(data[NOTES_STORAGE_KEY] ?? {});
  const snippets = sanitizeSnippets(data[SNIPPETS_STORAGE_KEY] ?? {});
  const activity = sanitizeActivity(data[ACTIVITY_STORAGE_KEY] ?? {});

  const sanitized: ProgressExportV2["data"] = {
    [LESSON_PROGRESS_STORAGE_KEY]: lessons,
    [QUIZ_STORAGE_KEY]: quiz,
    [NOTES_STORAGE_KEY]: notes,
    [SNIPPETS_STORAGE_KEY]: snippets,
    [ACTIVITY_STORAGE_KEY]: activity,
  };

  return {
    ok: true,
    data: sanitized,
    summary: {
      lessons: lessons.length,
      quizRecords: Object.keys(quiz).length,
      notes: Object.keys(notes).length,
      snippets: Object.keys(snippets).length,
      activityDays: new Set(Object.values(activity)).size,
    },
  };
}

export function applyProgressImport(data: ProgressExportV2["data"]): void {
  progressStore.replaceState(data[LESSON_PROGRESS_STORAGE_KEY]);
  quizProgressStore.replaceState(data[QUIZ_STORAGE_KEY]);
  notesStore.replaceState(data[NOTES_STORAGE_KEY]);
  snippetsStore.replaceState(data[SNIPPETS_STORAGE_KEY]);
  activityStore.replaceState(data[ACTIVITY_STORAGE_KEY]);
}
