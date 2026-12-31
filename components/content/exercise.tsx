"use client";

import { useState } from "react";
import type { Difficulty } from "@/lib/content/types";
import { CodeBlock } from "./code-block";

const DIFFICULTY_LABEL: Record<Difficulty, string> = {
  basic: "সহজ",
  intermediate: "মাঝারি",
  advanced: "কঠিন",
};

export function Exercise({
  title,
  description,
  difficulty,
  starterCode,
  hints = [],
  checklist = [],
}: {
  title: string;
  description?: string;
  difficulty?: Difficulty;
  starterCode?: string;
  hints?: string[];
  checklist?: string[];
}) {
  const [revealedHints, setRevealedHints] = useState(0);
  const [checked, setChecked] = useState<boolean[]>(() => checklist.map(() => false));

  return (
    <section className="my-6 rounded-xl border border-border bg-surface-elevated p-5 shadow-[var(--shadow-sm)]">
      <div className="flex flex-wrap items-center gap-2">
        <h3 className="text-lg font-semibold">✎ {title}</h3>
        {difficulty && (
          <span className="rounded-full bg-surface-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
            {DIFFICULTY_LABEL[difficulty]}
          </span>
        )}
      </div>

      {description && <p className="mt-2 text-muted-foreground">{description}</p>}

      {starterCode && (
        <CodeBlock code={starterCode} editable runnable filename="exercise.py" />
      )}

      {checklist.length > 0 && (
        <ul className="mt-4 space-y-2">
          {checklist.map((item, index) => (
            <li key={index}>
              <label className="flex cursor-pointer items-start gap-2.5 text-sm">
                <input
                  type="checkbox"
                  checked={checked[index]}
                  onChange={() =>
                    setChecked((prev) =>
                      prev.map((value, i) => (i === index ? !value : value)),
                    )
                  }
                  className="mt-1 h-4 w-4 accent-[var(--accent)]"
                />
                <span>{item}</span>
              </label>
            </li>
          ))}
        </ul>
      )}

      {hints.length > 0 && (
        <div className="mt-4 border-t border-border pt-4">
          <div className="flex flex-wrap items-center gap-3">
            {revealedHints < hints.length && (
              <button
                type="button"
                onClick={() => setRevealedHints((count) => count + 1)}
                className="rounded-lg border border-border px-3 py-1.5 text-sm font-medium transition-colors hover:border-accent hover:text-accent"
              >
                ইঙ্গিত দেখুন ({revealedHints}/{hints.length})
              </button>
            )}
            <span className="text-xs text-muted-foreground">
              স্বয়ংক্রিয় মূল্যায়ন পরবর্তী পর্যায়ে যোগ হবে।
            </span>
          </div>
          {revealedHints > 0 && (
            <ul className="mt-3 space-y-1.5 text-sm">
              {hints.slice(0, revealedHints).map((hint, index) => (
                <li key={index} className="rounded-lg bg-surface-muted px-3 py-2">
                  💡 {hint}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  );
}
