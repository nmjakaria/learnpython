"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { getTotalLessonCount } from "@/lib/content";
import { progressStore } from "@/lib/progress/store";
import { activityStore, type ActivityState } from "@/lib/progress/activity-store";
import { calculateStreak, type StreakState } from "@/lib/progress/streak";
import { getBadges, type BadgeStatus } from "@/lib/progress/badges";
import {
  quizProgressStore,
  type QuizAttemptRecord,
  type QuizProgressState,
} from "@/lib/progress/quiz-store";
import { notesStore, type NotesState } from "@/lib/progress/notes-store";
import { snippetsStore, type SnippetsState } from "@/lib/progress/snippets-store";

interface ProgressContextValue {
  completedLessonIds: readonly string[];
  isComplete: (lessonId: string) => boolean;
  toggleComplete: (lessonId: string) => void;
  markComplete: (lessonId: string) => void;
  resetProgress: () => void;
  completedCount: number;
  totalLessons: number;
  percent: number;
  quizProgress: QuizProgressState;
  getQuizRecord: (quizKey: string) => QuizAttemptRecord | undefined;
  recordQuizAttempt: (quizKey: string, correct: number, total: number) => void;
  resetQuizProgress: () => void;
  notes: NotesState;
  saveNote: (input: { id?: string; lessonId: string; text: string }) => void;
  removeNote: (id: string) => void;
  resetNotes: () => void;
  snippets: SnippetsState;
  saveSnippet: (input: { id: string; lessonId: string; blockKey: string; code: string; language: "python" | "text"; label: string }) => void;
  removeSnippet: (id: string) => void;
  resetSnippets: () => void;
  activity: ActivityState;
  streak: StreakState;
  badges: BadgeStatus[];
  hydrated: boolean;
}

const ProgressContext = createContext<ProgressContextValue | null>(null);

export function ProgressProvider({ children }: { children: ReactNode }) {
  const completedLessonIds = useSyncExternalStore(
    progressStore.subscribe,
    progressStore.getSnapshot,
    progressStore.getServerSnapshot,
  );
  const activity = useSyncExternalStore(
    activityStore.subscribe,
    activityStore.getSnapshot,
    activityStore.getServerSnapshot,
  );
  const quizProgress = useSyncExternalStore(
    quizProgressStore.subscribe,
    quizProgressStore.getSnapshot,
    quizProgressStore.getServerSnapshot,
  );
  const notes = useSyncExternalStore(
    notesStore.subscribe,
    notesStore.getSnapshot,
    notesStore.getServerSnapshot,
  );
  const snippets = useSyncExternalStore(
    snippetsStore.subscribe,
    snippetsStore.getSnapshot,
    snippetsStore.getServerSnapshot,
  );
  const totalLessons = getTotalLessonCount();

  const isComplete = useCallback(
    (lessonId: string) => completedLessonIds.includes(lessonId),
    [completedLessonIds],
  );

  const toggleComplete = useCallback(
    (lessonId: string) => {
      if (progressStore.getSnapshot().includes(lessonId)) {
        progressStore.toggle(lessonId);
        activityStore.removeCompletion(lessonId);
      } else {
        progressStore.toggle(lessonId);
        activityStore.recordCompletion(lessonId);
      }
    },
    [],
  );

  const markComplete = useCallback(
    (lessonId: string) => {
      const wasComplete = progressStore.getSnapshot().includes(lessonId);
      progressStore.markComplete(lessonId);
      if (!wasComplete) activityStore.recordCompletion(lessonId);
    },
    [],
  );

  const resetProgress = useCallback(() => {
    progressStore.reset();
    activityStore.reset();
  }, []);
  const resetQuizProgress = useCallback(() => quizProgressStore.reset(), []);
  const getQuizRecord = useCallback(
    (quizKey: string) => quizProgress[quizKey],
    [quizProgress],
  );
  const recordQuizAttempt = useCallback(
    (quizKey: string, correct: number, total: number) =>
      quizProgressStore.recordAttempt({ quizKey, correct, total }),
    [],
  );
  const saveNote = useCallback(
    (input: { id?: string; lessonId: string; text: string }) => notesStore.save(input),
    [],
  );
  const removeNote = useCallback((id: string) => notesStore.remove(id), []);
  const resetNotes = useCallback(() => notesStore.reset(), []);
  const saveSnippet = useCallback(
    (input: { id: string; lessonId: string; blockKey: string; code: string; language: "python" | "text"; label: string }) =>
      snippetsStore.save(input),
    [],
  );
  const removeSnippet = useCallback((id: string) => snippetsStore.remove(id), []);
  const resetSnippets = useCallback(() => snippetsStore.reset(), []);

  const completedCount = completedLessonIds.length;
  const percent = totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;
  const streak = useMemo(() => calculateStreak(activity), [activity]);
  const badges = useMemo(() => getBadges({ completedCount, totalLessons, streak }), [completedCount, totalLessons, streak]);

  const value = useMemo<ProgressContextValue>(
    () => ({
      completedLessonIds,
      isComplete,
      toggleComplete,
      markComplete,
      resetProgress,
      completedCount,
      totalLessons,
      percent,
      quizProgress,
      getQuizRecord,
      recordQuizAttempt,
      resetQuizProgress,
      notes,
      saveNote,
      removeNote,
      resetNotes,
      snippets,
      saveSnippet,
      removeSnippet,
      resetSnippets,
      activity,
      streak,
      badges,
      hydrated: true,
    }),
    [
      completedLessonIds,
      isComplete,
      toggleComplete,
      markComplete,
      resetProgress,
      completedCount,
      totalLessons,
      percent,
      quizProgress,
      getQuizRecord,
      recordQuizAttempt,
      resetQuizProgress,
      notes,
      saveNote,
      removeNote,
      resetNotes,
      snippets,
      saveSnippet,
      removeSnippet,
      resetSnippets,
      activity,
      streak,
      badges,
    ],
  );

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}

export function useProgress(): ProgressContextValue {
  const value = useContext(ProgressContext);
  if (!value) {
    throw new Error("useProgress must be used within ProgressProvider");
  }
  return value;
}
