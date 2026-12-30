# TASKS — Detailed status checklist

> Legend: `[x]` completed · `[~]` in progress / partial · `[ ]` not started
>
> **Current phase:** Phase 0–2 completed. **Phase 3 curriculum content is implemented through Chapter 11** (51 published lessons, Chapters 1–11; no normal Chapter 12 lesson). **Phase 6 capstone project content is implemented/published** (`student-management-system`). **Phase 5 learner-facing features are implemented** (progress dashboard, quiz persistence, notes, saved snippets, export/import, search, practice catalog, responsive/mobile polish, streaks, badges). **Phase 4 runtime/auto-grading remains not started.** Next work requires explicit approval (`AGENTS.md` stop rule).

---

## Phase 0 — Source Analysis `[x]`

- [x] Locate and analyze `source/বাংলায়_C_Programming_শিখি_by_Md_Shahriar_Alam.pdf` (1044 pages; front matter + 15 chapters).
- [x] Identify Chapter 1 Foundation sections: ১.১ Programming কী, কন; ১.২ Setup — Computer প্রস্তুত কর; ১.৩ Hello World Program.
- [x] Extract the 15-chapter table of contents and pedagogical symbols (★ Tip, ▲ Warning, ✎ Exercise, ▶ Example, ◆ Deep Dive, ● Key Point).
- [x] Deliver 14-point pedagogical analysis and record decisions in `docs/source-analysis.md`, `docs/curriculum.md`, `docs/decisions.md`.
- [x] Decide Python-first approach: source C book as pedagogical reference, not a translation source.

## Phase 1 — Foundation Architecture `[x]`

### Stack & config
- [x] Next.js 16.5.3 App Router + React 19.3.1 + TypeScript strict.
- [x] Tailwind CSS 4.3.3 with `@tailwindcss/turbopack` 4.3.3; ESLint 10 + `eslint-config-next` 16.5.3.
- [x] `next.config.ts`: `cacheComponents: true`, `partialPrefetching: true`, `experimental.agentFeedback: true`.
- [x] No unnecessary dependencies added beyond the original scaffold + Turbopack Tailwind plugin.

### Structured content system
- [x] `lib/content/types.ts`: `ContentStatus`, `CalloutVariant`, `Difficulty`, 9 `ContentBlock` variants, `LessonDocument`, `CurriculumManifest`, `ProjectDocument`, navigation types.
- [x] `content/curriculum.json` manifest (`schemaVersion: 1`, `version: "0.2.0"`).
- [x] `lib/content/index.ts`: static build-time registry, `assertContentIntegrity()` with `KNOWN_BLOCK_TYPES`, loaders, ordering, href helpers, breadcrumbs, `getLessonLocation()` prev/next, `generateStaticParams` helpers.
- [x] `lib/utils/cn.ts` class-name helper.

### Generic routes & reusable components
- [x] `app/page.tsx`, `app/curriculum/page.tsx`, `app/learn/page.tsx`, `app/not-found.tsx`.
- [x] `app/learn/[moduleSlug]/page.tsx`, `app/learn/[moduleSlug]/[chapterSlug]/page.tsx`, `app/learn/[moduleSlug]/[chapterSlug]/[lessonSlug]/page.tsx`.
- [x] `app/projects/page.tsx`, `app/projects/[projectSlug]/page.tsx`, `app/progress/page.tsx`.
- [x] Content components: `BlockRenderer`, `Callout`, `CodeBlock` (copy/edit/reset/line numbers/`expectedOutput`/`runnerSlot`), `Exercise`, `Quiz`, `StepTrace`, `SummaryCard`, `LessonNav`.
- [x] Layout components: `AppShell`, `SiteHeader`, `CurriculumSidebar` (with title filter), `Breadcrumbs`, `PageHeader`, `StatusBadge`, `ThemeToggle`, `ContentCard`.
- [x] Progress components: `ProgressProvider`, `ProgressSummary`, `LessonCompleteButton`.

### Styling, progress foundation & verification
- [x] `app/globals.css` light/dark CSS variables, Bengali + monospace fonts, focus-visible outline.
- [x] `app/layout.tsx` `lang="bn"`, Hind Siliguri + Geist Mono, no-flash theme init script, root metadata.
- [x] `lib/progress/store.ts` local `useSyncExternalStore` store (`learnpython:progress:v1`) validated against manifest lesson IDs.
- [x] Placeholder records `variables-intro.json` and `student-management.json` marked `status: "placeholder"` for navigation validation.
- [x] `npm run lint`, `npx tsc --noEmit`, `npm run build` pass (26 pages at Phase 1).

## Phase 2 — First Complete Chapter `[x]`

### `foundation/getting-started` — reference implementation
- [x] `welcome.json`: Programming কী/কেন, Binary/Machine Language, Interpreter vs Compiler, why Python, terminology, diagram, key-point/tip/warning/deep-dive callouts, 3 quizzes.
- [x] `first-program.json`: online editor vs local setup, `python --version`, `.py` files, PATH, REPL note, common setup mistakes, trace table, 2 exercises with hints/checklists/starter code, 3 quizzes.
- [x] `hello-python.json`: `print()`, strings/Bengali text/quotes/blank lines, comments, common mistakes, line-by-line trace, 4 exercises (including 1 challenge), 6 quizzes, chapter closing guidance.
- [x] Verified totals: 3 published lessons, 6 exercises, 12 quizzes with explanations, 11 verified Python code blocks; chapter summary and task checklists.
- [x] No placeholder wording remains inside the completed chapter.
- [x] Fixed Phase 2 audit issues: `"step-trace"` → `"trace"` (3 blocks), added `"type": "quiz"` to 7 document-level quiz items, added `KNOWN_BLOCK_TYPES` integrity guard, corrected Bengali typo `তামার` → `তোমার` in the lesson task label.
- [x] Verified chapter/lesson routes, content, exercises, quizzes, traces, diagrams, navigation chain `welcome → first-program → hello-python → variables-intro`, and responsive classes in prerendered HTML.
- [x] `npm run lint`, `npx tsc --noEmit`, `npm run build` pass (27 pages); `assertContentIntegrity()` passes.

## Current state — partial / known gaps `[~]`

- [x] `/progress` dashboard implemented (local-first): overall lesson progress, module/chapter breakdown, resume/continue, quiz summary, notes, saved snippets, export/import (v2, accepts v1), learning streaks, deterministic badges, reset controls.
- [x] Search and practice catalog implemented: `/search` (registry-derived client-side global search) and `/practice` (exercise catalog derived from existing lesson blocks). Sidebar title filter also remains.
- [~] Responsive/accessibility: semantic markup, ARIA attributes, focus outlines, responsive classes, and focused mobile navigation/UI polish implemented; no real-browser/device accessibility audit yet.
- [x] `README.md` updated to describe current project state (kept in sync with meaningful milestones).
- [~] `package.json` version `0.1.0` vs `content/curriculum.json` version `0.2.0`; unused default `public/*.svg` assets remain.
- [~] Module 2 chapter title restarts at `অধ্যায় ১ · ভ্যারিয়েবল` (global chapter numbering not yet established).

## Phase 3 — Curriculum Expansion `[~]`

- [x] STOP-at-boundary rule followed for Chapters 2–11 authoring (each chapter completed/verified before next). Further chapters/expansion require explicit approval.
- [x] Author Chapter 2 (`variables-and-data/variables` — "অধ্যায় ২ · ভ্যারিয়েবল ও ডেটা") using `docs/chapter-template.md`: 5 published lessons, 16 exercises (including 1 challenge), 23 quizzes with explanations, 28 verified Python code blocks with `expectedOutput` + 16 syntactically valid Python starter snippets.
- [x] Replace `variables-intro.json` placeholder with real published lessons; update `content/curriculum.json` and `lib/content/index.ts`.
- [x] Author Chapter 3 (`variables-and-data/operators` — "অধ্যায় ৩ · অপারেটর") using `docs/chapter-template.md`: 4 published lessons, 13 exercises (including 1 challenge), 14 quizzes with explanations, 19 verified Python code blocks with `expectedOutput` + 13 syntactically valid Python starter snippets.
- [x] Author Chapter 4 (`variables-and-data/conditions` — "অধ্যায় ৪ · শর্ত (Conditions)") using `docs/chapter-template.md`: 4 published lessons, 14 exercises (including 1 challenge), 16 quizzes with explanations, 17 verified Python code blocks with `expectedOutput` + 14 syntactically valid Python starter snippets.
- [x] Author Chapter 5 (`variables-and-data/loops` — "অধ্যায় ৫ · লুপ (Loops)") using `docs/chapter-template.md`: 5 published lessons, 17 exercises (including 1 challenge), 18 quizzes with explanations, 21 Python code blocks (19 runnable with `expectedOutput` + 2 static infinite-loop demonstration blocks) + 17 syntactically valid Python starter snippets.
- [x] Author Chapter 6 (`variables-and-data/collections` — "অধ্যায় ৬ · কালেকশন (Collections)") using `docs/chapter-template.md`: 5 published lessons, 20 exercises (including 1 integrated challenge), 20 quizzes with explanations, 34 Python code blocks (28 runnable with `expectedOutput` + 6 static error-demonstration blocks) + 20 syntactically valid Python starter snippets.
- [x] Author Chapter 7 (`variables-and-data/strings` — "অধ্যায় ৭ · স্ট্রিং (Strings)") using `docs/chapter-template.md`: 5 published lessons, 20 exercises (including 1 integrated challenge), 20 quizzes with explanations, 31 Python code blocks (29 runnable with `expectedOutput` + 2 static error-demonstration blocks) + 20 syntactically valid Python starter snippets.
- [x] Author Chapter 8 (`variables-and-data/functions` — "অধ্যায় ৮ · ফাংশন (Functions)") using `docs/chapter-template.md`: 5 published lessons, 20 exercises (including 1 integrated challenge), 20 quizzes with explanations, 32 Python code blocks (27 runnable with `expectedOutput` + 5 static error/behavior demonstration blocks) + 20 syntactically valid Python starter snippets.
- [x] Author Chapter 9 (`variables-and-data/recursion` — "অধ্যায় ৯ · রিকার্সন ও সমস্যা সমাধান (Recursion & Problem Solving)") using `docs/chapter-template.md`: 5 published lessons, 20 exercises (including 1 integrated advanced challenge), 20 quizzes with explanations, 30 Python code blocks (26 runnable with `expectedOutput` + 4 static error/behavior demonstration blocks) + 20 syntactically valid Python starter snippets.
- [x] Restructure curriculum hierarchy safely: split Chapters 2–9 into separate pedagogical modules in `content/curriculum.json` (one module per chapter) while preserving Chapter 1–9 lesson JSON content and physical file locations; updated `lib/content/index.ts` lesson keys; added backward-compatible redirects in `next.config.ts` for old `/learn/variables-and-data/<chapter>/...` deep links.
- [x] Author Chapter 10 (`files/files` — "অধ্যায় ১০ · ফাইল ও ডেটা সংরক্ষণ (Files & Data Persistence)") using `docs/chapter-template.md`: 5 published lessons, 20 exercises (including 1 integrated advanced challenge), 20 quizzes with explanations, 30 Python code blocks (26 runnable with `expectedOutput` + 4 static error/behavior demonstration blocks) + 20 syntactically valid Python starter snippets.
- [x] Author Chapter 11 (`debugging/debugging` — "অধ্যায় ১১ · ত্রুটি ও ডিবাগিং (Errors & Debugging)") using `docs/chapter-template.md`: 5 published lessons, 20 exercises (including 1 integrated advanced challenge), 20 quizzes with explanations, 32 Python code blocks (24 runnable with `expectedOutput` + 8 static error/behavior demonstration blocks) + 20 syntactically valid Python starter snippets.
- [ ] No normal Chapter 12 lesson chapter planned. Any further curriculum/advanced content beyond Chapter 1–11 + capstone requires explicit approval.
- [x] Chapter 2 verification complete: Python syntax/outputs checked, exercises/quizzes/hints/challenge present, prev/next navigation verified, integrity guard passes via build, `npm run lint` + `npx tsc --noEmit` + `npm run build` pass.
- [x] Chapter 3 verification complete: Python syntax/outputs checked, exercises/quizzes/hints/challenge present, prev/next navigation verified (Ch2 last -> Ch3 first), integrity guard passes via build, `npm run lint` + `npx tsc --noEmit` + `npm run build` pass.
- [x] Chapter 4 verification complete: Python syntax/outputs checked, exercises/quizzes/hints/challenge present, prev/next navigation verified (Ch3 last -> Ch4 first), integrity guard passes via build, `npm run lint` + `npx tsc --noEmit` + `npm run build` pass.
- [x] Chapter 5 verification complete: Python syntax/outputs checked (infinite-loop demos not executed), exercises/quizzes/hints/challenge present, prev/next navigation verified (Ch4 last -> Ch5 first), integrity guard passes via build, `npm run lint` + `npx tsc --noEmit` + `npm run build` pass.
- [x] Chapter 6 verification complete: all 34 Python code blocks compiled; 28 runnable examples matched `expectedOutput` exactly; 6 static error demos not executed; 20 exercise starter snippets compiled and ran; exercises/quizzes/hints/challenge present; prev/next navigation verified (Ch5 last -> Ch6 first; Ch6 last has no next); Ch1–6 pages render; integrity guard passes via build; `npm run lint` + `npx tsc --noEmit` + `npm run build` pass (57 static pages).
- [x] Chapter 7 verification complete: all 31 Python code blocks compiled; 29 runnable examples matched `expectedOutput` exactly (input-based examples verified with sample stdin); 2 static error demos not executed; 20 exercise starter snippets compiled and ran; exercises/quizzes/hints/challenge present; prev/next navigation verified (Ch6 last -> Ch7 first; Ch7 internal links; Ch7 last has no next); Ch1–7 pages render; integrity guard passes via build; `npm run lint` + `npx tsc --noEmit` + `npm run build` pass (64 static pages).
- [x] Chapter 8 verification complete: all 32 Python code blocks compiled; 27 runnable examples matched `expectedOutput` exactly (input-based examples verified with sample stdin); 5 static demos checked for intended behavior/errors; 20 exercise starter snippets compiled and ran; exercises/quizzes/hints/challenge present; prev/next navigation verified (Ch7 last -> Ch8 first; Ch8 internal links; Ch8 last has no next); Ch1–8 pages render; integrity guard passes via build; `npm run lint` + `npx tsc --noEmit` + `npm run build` pass (71 static pages).
- [x] Chapter 9 verification complete: all 30 Python code blocks compiled; 26 runnable examples matched `expectedOutput` exactly (input-based example verified with sample stdin); 4 static error/behavior demos checked for intended behavior (2 RecursionError, 1 None return, 1 print-instead-of-return output); 20 exercise starter snippets compiled and ran; exercises/quizzes/hints/challenge present; prev/next navigation verified (Ch8 last -> Ch9 first; Ch9 internal links; Ch9 last has no next); Ch1–9 pages render (9 chapter pages + 41 lesson pages); integrity guard passes via build; `npm run lint` + `npx tsc --noEmit` + `npm run build` pass (78 static pages).
- [x] Chapter 10 verification complete: all 30 Python code blocks compiled; 26 runnable examples matched `expectedOutput` exactly; 4 static error demos checked for intended behavior (TypeError, JSONDecodeError, TypeError, FileNotFoundError); 20 exercise starter snippets compiled and ran; exercises/quizzes/hints/challenge present; prev/next navigation verified (Ch9 last -> Ch10 first; Ch10 internal links; Ch10 last has no next); Ch1–10 pages render (10 chapter pages + 46 lesson pages); integrity guard passes via build; `npm run lint` + `npx tsc --noEmit` + `npm run build` pass.
- [x] Chapter 11 verification complete: all 32 Python code blocks compiled; 24 runnable examples matched `expectedOutput` exactly; 8 static error demos checked for intended behavior (NameError, TypeError, ZeroDivisionError, ValueError, IndexError, KeyError, FileNotFoundError, ValueError); 20 exercise starter snippets compiled and ran; exercises/quizzes/hints/challenge present; prev/next navigation verified (Ch10 last -> Ch11 first; Ch11 internal links; Ch11 last has no next); Ch1–11 pages render; integrity guard passes via build; `npm run lint` + `npx tsc --noEmit` + `npm run build` pass.
- [x] Chapter 1–10 unchanged and still build/render; Chapter 11 routes/lessons render.

## Phase 4 — Interactive Python Runtime `[ ]`

- [ ] Design/select safe client-side Python runtime (sandboxed/WASM) with no host filesystem/network access.
- [ ] Wire execution into `CodeBlock.runnerSlot` with Run/Reset controls, stdout/stderr display and `input()`/`stdin` support.
- [ ] Compare output with `expectedOutput`; keep `language: "text"` terminal snippets non-executable.
- [ ] Verify all existing chapters and full lint/typecheck/build.

## Phase 5 — Practice / Quiz / Progress `[~]`

- [ ] Auto-grade exercises and evaluate challenge problems using Phase 4 runtime. *(Phase 4 dependency)*
- [x] Persist quiz attempts and scores (per-question); chapter-level quiz summaries on `/progress` (`learnpython:quiz-progress:v1`).
- [x] `/progress` dashboard: module/chapter breakdown, streaks, badges, saved snippets, notes, resume link, reset/export implemented (local-first).
- [x] Remove outdated `/progress` placeholder notice; dashboard shows implemented progress/quiz/notes/snippets/export-import/streaks/badges sections.
- [x] Global content search (`/search`) and practice-problem catalog (`/practice`) implemented (registry-derived, no duplicate content source).

## Phase 6 — Projects `[x]` (content)

- [x] Replace `content/projects/student-management.json` placeholder with real guided milestones (7 milestones, published).
- [x] Implement full Student Management System capstone content: data model, CRUD, validation, search/sort, JSON file persistence (`with open()` + `json`), function decomposition, debugging/polish checklist.
- [x] Verify project JSON/schema/registry/route render, compile all starter Python snippets, and run lint/typecheck/build/content-integrity checks.
- [x] Capstone content checkpointed in Git history (see repository history; no pending capstone-content checkpoint).

## Phase 7 — QA / Content Review `[ ]`

- [ ] Curriculum-wide pedagogical and Python correctness audit.
- [ ] Accessibility audit (keyboard, ARIA, contrast, Bengali typography).
- [ ] Responsive audit (mobile/tablet/desktop, light/dark themes).
- [ ] Resolve remaining inconsistencies (README, version mismatch, unused assets, chapter numbering).

## Phase 8 — Production Readiness `[ ]`

- [ ] SEO metadata, Open Graph, sitemap/robots, canonical URLs.
- [ ] Production deployment verification (`next build` / `next start`).
- [ ] Performance and final documentation polish.
