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
import {
  quizProgressStore,
  type QuizAttemptRecord,
  type QuizProgressState,
} from "@/lib/progress/quiz-store";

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
  hydrated: boolean;
}

const ProgressContext = createContext<ProgressContextValue | null>(null);

export function ProgressProvider({ children }: { children: ReactNode }) {
  const completedLessonIds = useSyncExternalStore(
    progressStore.subscribe,
    progressStore.getSnapshot,
    progressStore.getServerSnapshot,
  );
  const quizProgress = useSyncExternalStore(
    quizProgressStore.subscribe,
    quizProgressStore.getSnapshot,
    quizProgressStore.getServerSnapshot,
  );
  const totalLessons = getTotalLessonCount();

  const isComplete = useCallback(
    (lessonId: string) => completedLessonIds.includes(lessonId),
    [completedLessonIds],
  );

  const toggleComplete = useCallback(
    (lessonId: string) => progressStore.toggle(lessonId),
    [],
  );

  const markComplete = useCallback(
    (lessonId: string) => progressStore.markComplete(lessonId),
    [],
  );

  const resetProgress = useCallback(() => progressStore.reset(), []);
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

  const completedCount = completedLessonIds.length;
  const percent =
    totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;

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
    ],
  );

  return (
    <ProgressContext.Provider value={value}>
      {children}
    </ProgressContext.Provider>
  );
}

export function useProgress(): ProgressContextValue {
  const value = useContext(ProgressContext);
  if (!value) {
    throw new Error("useProgress must be used within ProgressProvider");
  }
  return value;
}
