"use client";

import { useState, useRef, useEffect, type ReactNode } from "react";
import { useProgress } from "@/components/progress/progress-provider";
import { PythonRunner } from "./python-runner";
import type { ExerciseGradingMetadata } from "@/lib/python-runtime/grading";

export interface CodeBlockProps {
  code: string;
  language?: "python" | "text";
  filename?: string;
  expectedOutput?: string;
  editable?: boolean;
  runnable?: boolean;
  showLineNumbers?: boolean;
  /** Reserved for the interactive runner to be wired in a later phase. */
  runnerSlot?: ReactNode;
  snippetId?: string;
  lessonId?: string;
  blockKey?: string;
  grading?: ExerciseGradingMetadata;
}

export function CodeBlock({
  code,
  language = "python",
  filename,
  expectedOutput,
  editable = false,
  runnable = false,
  showLineNumbers = true,
  runnerSlot,
  snippetId,
  lessonId,
  blockKey,
  grading,
}: CodeBlockProps) {
  const { snippets, saveSnippet, removeSnippet } = useProgress();
  const [value, setValue] = useState(code);
  const [copied, setCopied] = useState(false);
  const [editing, setEditing] = useState(editable);
  const [savedFeedback, setSavedFeedback] = useState<string | null>(null);
  const valueRef = useRef(value);
  useEffect(() => {
    valueRef.current = value;
  }, [value]);
  const modified = value !== code;
  const saved = snippetId ? Boolean(snippets[snippetId]) : false;
  const canSaveSnippet = Boolean(snippetId && lessonId && blockKey);
  const canRun = runnable && language === "python";

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  function handleSaveSnippet() {
    if (!snippetId || !lessonId || !blockKey) return;
    if (saved) {
      removeSnippet(snippetId);
      setSavedFeedback("সরানো হয়েছে");
    } else {
      saveSnippet({
        id: snippetId,
        lessonId,
        blockKey,
        code: value,
        language,
        label: filename ?? `snippet.${language === "python" ? "py" : "txt"}`,
      });
      setSavedFeedback("সংরক্ষিত");
    }
    window.setTimeout(() => setSavedFeedback(null), 1500);
  }

  return (
    <div className="my-5 overflow-hidden rounded-xl border border-[#24324a] bg-code-bg text-code-fg shadow-[var(--shadow-sm)]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-white/[0.03] px-4 py-2.5 text-xs">
        <span className="min-w-0 break-all rounded-md bg-white/5 px-2 py-1 font-mono text-slate-200">
          {filename ?? `snippet.${language === "python" ? "py" : "txt"}`}
        </span>
        <div className="flex flex-wrap items-center gap-2">
          {editable && (
            <button
              type="button"
              onClick={() => setEditing((prev) => !prev)}
              className="rounded-md px-2 py-1 text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
            >
              {editing ? "দেখুন" : "সম্পাদনা"}
            </button>
          )}
          {editing && modified && (
            <button
              type="button"
              onClick={() => setValue(code)}
              className="rounded-md px-2 py-1 text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
            >
              রিসেট
            </button>
          )}
          {canSaveSnippet && (
            <button
              type="button"
              onClick={handleSaveSnippet}
              className="rounded-md px-2 py-1 text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
              aria-pressed={saved}
              title={saved ? "সংরক্ষিত স্নিপেট সরান" : "স্নিপেট সংরক্ষণ করুন"}
            >
              {savedFeedback ?? (saved ? "সংরক্ষিত ✓" : "স্নিপেট সংরক্ষণ")}
            </button>
          )}
          <button
            type="button"
            onClick={copy}
            className="rounded px-2 py-1 text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
          >
            {copied ? "কপি হয়েছে ✓" : "কপি"}
          </button>
        </div>
      </div>

      {editing ? (
        <label className="block">
          <span className="sr-only">কোড সম্পাদক</span>
          <textarea
            value={value}
            onChange={(event) => setValue(event.target.value)}
            dir="ltr"
            spellCheck={false}
            rows={Math.max(4, value.split("\n").length + 1)}
            className="w-full resize-y bg-transparent p-4 font-mono text-sm text-code-fg outline-none"
          />
        </label>
      ) : (
        <div dir="ltr" className="overflow-x-auto p-4">
          <pre className="font-mono text-sm">
            {showLineNumbers
              ? value.split("\n").map((line, index) => (
                  <div key={index} className="flex gap-4">
                    <span className="w-6 shrink-0 select-none text-right text-slate-500">
                      {index + 1}
                    </span>
                    <span className="whitespace-pre">{line || " "}</span>
                  </div>
                ))
              : value}
          </pre>
        </div>
      )}

      {expectedOutput && (
        <div className="border-t border-white/10 bg-black/20 px-4 py-3 text-sm">
          <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-400">
            প্রত্যাশিত আউটপুট
          </p>
          <pre dir="ltr" className="whitespace-pre-wrap font-mono text-slate-200">
            {expectedOutput}
          </pre>
        </div>
      )}

      {canRun ? (
        <PythonRunner
          getCode={() => valueRef.current}
          onResetCode={() => setValue(code)}
          grading={grading}
        />
      ) : (
        runnerSlot
      )}
    </div>
  );
}
