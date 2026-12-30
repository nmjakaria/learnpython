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

interface ProgressContextValue {
  completedLessonIds: readonly string[];
  isComplete: (lessonId: string) => boolean;
  toggleComplete: (lessonId: string) => void;
  markComplete: (lessonId: string) => void;
  resetProgress: () => void;
  completedCount: number;
  totalLessons: number;
  percent: number;
  hydrated: boolean;
}

const ProgressContext = createContext<ProgressContextValue | null>(null);

export function ProgressProvider({ children }: { children: ReactNode }) {
  const completedLessonIds = useSyncExternalStore(
    progressStore.subscribe,
    progressStore.getSnapshot,
    progressStore.getServerSnapshot,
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
