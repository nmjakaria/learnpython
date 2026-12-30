"use client";

import { useState } from "react";
import { cn } from "@/lib/utils/cn";
import { useProgress } from "@/components/progress/progress-provider";

export function Quiz({
  question,
  options,
  correctIndex,
  explanation,
  quizKey,
}: {
  question: string;
  options: string[];
  correctIndex: number;
  explanation?: string;
  quizKey?: string;
}) {
  const { getQuizRecord, recordQuizAttempt } = useProgress();
  const [selected, setSelected] = useState<number | null>(null);
  const answered = selected !== null;
  const correct = selected === correctIndex;
  const record = quizKey ? getQuizRecord(quizKey) : undefined;

  function handleSelect(index: number) {
    if (answered) return;
    setSelected(index);
    if (quizKey) {
      recordQuizAttempt(quizKey, index === correctIndex ? 1 : 0, 1);
    }
  }

  return (
    <section className="my-6 rounded-xl border border-border bg-surface-elevated p-5 shadow-[var(--shadow-sm)]">
      <p className="mb-2 inline-flex rounded-full bg-accent-soft px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-accent">
        দ্রুত কুইজ
      </p>
      <h3 className="text-base font-semibold">{question}</h3>

      <div className="mt-4 grid gap-2">
        {options.map((option, index) => {
          const isRight = answered && index === correctIndex;
          const isWrong = answered && selected === index && index !== correctIndex;
          return (
            <button
              key={index}
              type="button"
              disabled={answered}
              onClick={() => handleSelect(index)}
              className={cn(
                "flex items-center gap-3 rounded-lg border px-3.5 py-2.5 text-left text-sm transition-colors",
                isRight
                  ? "border-success/40 bg-success-soft text-foreground"
                  : isWrong
                    ? "border-danger/40 bg-danger-soft text-foreground"
                    : "border-border bg-background/40 hover:border-accent/40 hover:bg-accent-soft/40",
                answered && !isRight && !isWrong && "opacity-60",
              )}
            >
              <span className="font-mono text-xs font-bold uppercase">
                {String.fromCharCode(65 + index)}
              </span>
              <span>{option}</span>
            </button>
          );
        })}
      </div>

      {answered && (
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <span
            className={cn(
              "text-sm font-semibold",
              correct ? "text-success" : "text-danger",
            )}
          >
            {correct ? "✅ সঠিক উত্তর!" : "❌ আবার চেষ্টা করুন"}
          </span>
          {!correct && (
            <button
              type="button"
              onClick={() => setSelected(null)}
              className="text-sm font-medium text-accent hover:underline"
            >
              পুনরায় উত্তর দিন
            </button>
          )}
        </div>
      )}

      {answered && explanation && (
        <p className="mt-3 rounded-lg border border-border bg-surface-muted/70 px-3 py-2 text-sm text-muted-foreground">
          {explanation}
        </p>
      )}

      {record && (
        <p className="mt-3 rounded-md bg-surface-muted/60 px-2.5 py-2 text-xs text-muted-foreground">
          চেষ্টা: {record.attempts} · শেষ স্কোর: {record.latestCorrect}/{record.latestTotal} ({record.latestPercent}%) · সেরা: {record.bestCorrect}/{record.bestTotal} ({record.bestPercent}%)
        </p>
      )}
    </section>
  );
}
