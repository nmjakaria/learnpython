"use client";

import { useProgress } from "./progress-provider";

export function LessonCompleteButton({ lessonId }: { lessonId: string }) {
  const { isComplete, toggleComplete } = useProgress();
  const done = isComplete(lessonId);

  return (
    <button
      type="button"
      onClick={() => toggleComplete(lessonId)}
      aria-pressed={done}
      className="inline-flex items-center gap-2 rounded-lg border border-border bg-surface-elevated px-4 py-2 text-sm font-medium transition-colors hover:border-accent hover:text-accent"
    >
      <span aria-hidden="true">{done ? "✓" : "○"}</span>
      {done ? "পাঠ সম্পন্ন" : "সম্পন্ন হিসেবে চিহ্নিত করুন"}
    </button>
  );
}
