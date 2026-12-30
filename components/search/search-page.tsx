"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { searchContent } from "@/lib/content/search";

export function SearchPageClient() {
  const [query, setQuery] = useState("");
  const trimmed = query.trim();

  const results = useMemo(() => {
    if (!trimmed) return [];
    return searchContent(trimmed, 40);
  }, [trimmed]);

  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-border bg-surface-elevated p-4 sm:p-5 shadow-[var(--shadow-sm)]">
        <label htmlFor="global-search" className="block text-sm font-medium">
          পাঠ, টপিক বা কীওয়ার্ড খুঁজুন
        </label>
        <div className="mt-2 flex flex-col gap-3 sm:flex-row">
          <input
            id="global-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="যেমন: list, loop, ফাইল, dictionary…"
            className="min-w-0 flex-1 rounded-lg border border-border bg-surface px-3 py-2 text-sm placeholder:text-muted-foreground"
            autoComplete="off"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="rounded-lg border border-border bg-surface px-4 py-2 text-sm font-medium transition-colors hover:border-accent"
            >
              মুছুন
            </button>
          )}
        </div>
        <p className="mt-2 text-xs text-muted-foreground">
          lesson title, summary, section, exercise, quiz এবং project তথ্যের মধ্যে খোঁজা হয়।
        </p>
      </div>

      {!trimmed && (
        <div className="rounded-xl border border-dashed border-border bg-surface-muted/40 p-6 text-sm text-muted-foreground">
          একটি কীওয়ার্ড লিখুন। উদাহরণ: <span className="font-mono text-foreground">for</span>, <span className="font-mono text-foreground">string</span>, <span className="text-foreground">ফাংশন</span>, <span className="text-foreground">ত্রুটি</span>।
        </div>
      )}

      {trimmed && (
        <div className="space-y-3">
          <p className="text-sm text-muted-foreground" aria-live="polite">
            {results.length > 0
              ? `${results.length}টি ফলাফল পাওয়া গেছে`
              : "কোনো ফলাফল পাওয়া যায়নি।"}
          </p>

          {results.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border bg-surface-muted/40 p-6 text-sm text-muted-foreground">
              <p className="font-medium text-foreground">কোনো মিল পাওয়া যায়নি</p>
              <p className="mt-1">অন্য কীওয়ার্ড চেষ্টা করুন, বা ছোট/সহজ শব্দ ব্যবহার করুন।</p>
            </div>
          ) : (
            <ul className="space-y-3">
              {results.map((r) => (
                <li key={`${r.kind}-${r.href}`}>
                  <Link
                    href={r.href}
                    className="block rounded-xl border border-border bg-surface-elevated p-4 shadow-[var(--shadow-sm)] transition-all hover:-translate-y-0.5 hover:border-accent/40 hover:shadow-[var(--shadow-md)]"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-accent">{r.context}</p>
                        <h2 className="mt-1 text-base font-semibold text-foreground">{r.title}</h2>
                      </div>
                      <span className="shrink-0 rounded-full bg-surface-muted px-2 py-0.5 text-[11px] text-muted-foreground">
                        {r.kind === "project" ? "প্রজেক্ট" : "পাঠ"}
                      </span>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground break-words">
                      {r.snippet}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
