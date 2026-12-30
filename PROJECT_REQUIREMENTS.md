# PROJECT_REQUIREMENTS — বাংলায় Python Programming শিখি

> **Document status:** Complete product vision. This document describes both the **CURRENT STATE** (already implemented and verified) and the **TARGET STATE** (planned, not yet implemented). Every planned feature is explicitly marked **[PLANNED — NOT IMPLEMENTED]**.
>
> **Authoritative phase status:** Phase 0, Phase 1 and Phase 2 are completed. Phase 3 curriculum content is implemented through Chapter 11 (51 published lessons). Phase 5 learner-facing local-first features are implemented (progress dashboard, quiz persistence, notes, saved snippets, export/import, search, practice catalog, responsive/mobile polish, streaks, badges). Phase 6 capstone project content is implemented/published and checkpointed. Phase 4 runtime/auto-grading remains not started. Phases 7 and 8 remain not started. See `AGENTS.md` for the strict phase-gating rules.

---

## 1. Product purpose

A Bengali-language, beginner-friendly, interactive Python learning platform built around a structured, Python-first curriculum. It is inspired by the pedagogical progression of the Bengali C programming book `source/বাংলায়_C_Programming_শিখি_by_Md_Shahriar_Alam.pdf` (Md Shahriar Alam, CPS Academy, 2026), but **teaches Python**, not translated C.

The learner should be able to go from "what is programming?" to writing and running a complete console **Student Management System**, with explanations in natural Bengali and standard English programming terminology (`statement`, `string`, `function`, `argument`, `interpreter`, `variable`, `output`, etc.).

---

## 2. Guiding principles

1. **Bengali explanations, Python idioms.** Natural Bengali prose; standard English technical terms retained where standard in the Bengali programming community.
2. **Python-first, never mechanical C-to-Python translation.** C-specific constructs (`#include`, `main()`, semicolons, `printf`, `scanf`, pointers, manual memory management, `typedef`, `enum`, `union`, preprocessor) are removed and replaced with Python concepts (`print()`, `input()`, comments, lists, dicts, `with open()`).
3. **Structured content separate from UI.** Every chapter, lesson, example, exercise, hint, quiz and summary lives in `content/` JSON documents. React components only render that data.
4. **Beginner progression.** Small examples before larger ones; define a term before using it; explain **WHY** as well as **WHAT**; no premature advanced concepts; exercises solvable with previously taught concepts only.
5. **Verified Python.** Every Python snippet and starter code must be syntactically valid and must match its stated `expectedOutput` when applicable.
6. **Generic, data-driven architecture.** One generic route per content level; no duplicated page implementations per chapter.
7. **Stability before expansion.** No schema churn, no unnecessary dependencies, and no regressions in already completed chapters.

---

## 3. CURRENT STATE — what actually exists today

### 3.1 Platform & stack (implemented)

- **Next.js 16.5.3 App Router** with React 19.3.1, TypeScript (strict), ESLint 10 / `eslint-config-next` 16.5.3, Tailwind CSS 4.3.3 via `@tailwindcss/turbopack` 4.3.3.
- `next.config.ts` uses `cacheComponents: true`, `partialPrefetching: true`, `experimental.agentFeedback: true`, and a Turbopack CSS rule for Tailwind.
- Static build-time JSON imports plus `generateStaticParams()` on all dynamic routes. Current verified build: **121 prerendered pages** (includes `/search` and `/practice`); `npm run lint`, `npx tsc --noEmit`, `npm run build` pass.

### 3.2 Structured curriculum (implemented)

- Typed schema: `lib/content/types.ts` (`schemaVersion: 1`) — `CurriculumManifest`, `ModuleMeta`, `ChapterMeta`, `LessonRef`, `LessonDocument`, `LessonSection`, `ContentBlock` union (9 block types), `ExerciseData`, `QuizData`, `ProjectDocument`, `ProjectMilestone`, `BreadcrumbItem`, `LessonLocation`.
- Manifest: `content/curriculum.json` (version `0.2.0`) — 11 modules, 11 chapters, 51 published lessons, 1 published capstone project.
- Static registry & integrity guard: `lib/content/index.ts` with `assertContentIntegrity()` checking manifest ↔ registered documents ↔ slug matching ↔ known block types, plus loaders, navigation helpers, href helpers and `generateStaticParams` helpers.

### 3.3 Content completed (implemented)

- **Chapters 1–11** are published (51 lessons total) across one-module-per-chapter manifest structure:
  - Ch1 `foundation/getting-started` (3) — reference chapter.
  - Ch2 `variables-and-data/variables` (5), Ch3 `operators/operators` (4), Ch4 `conditions/conditions` (4), Ch5 `loops/loops` (5), Ch6 `collections/collections` (5), Ch7 `strings/strings` (5), Ch8 `functions/functions` (5), Ch9 `recursion/recursion` (5), Ch10 `files/files` (5), Ch11 `debugging/debugging` (5).
- **Final capstone project (published):** `content/projects/student-management.json` (`student-management-system`, 7 guided milestones) — console-based Student Management System capstone using only Chapters 1–11 concepts; no Chapter 12 lesson chapter.
- **Placeholder content:** none in published lessons/project. (Historical placeholder records mentioned in earlier phases were replaced by published content.)

### 3.4 Routes & UI (implemented)

| Route | Status | Description |
|---|---|---|
| `/` | ✅ Implemented | Hero, progress summary, module cards, project card |
| `/curriculum` | ✅ Implemented | Complete ordered curriculum overview + compact progress |
| `/learn` | ✅ Implemented | Module index |
| `/learn/[moduleSlug]` | ✅ Implemented | Chapters and lessons of a module |
| `/learn/[moduleSlug]/[chapterSlug]` | ✅ Implemented | Ordered lesson list of a chapter |
| `/learn/[moduleSlug]/[chapterSlug]/[lessonSlug]` | ✅ Implemented | Generic lesson reader: prerequisites, `BlockRenderer`, summary, tasks, quizzes, prev/next navigation, completion button |
| `/projects` | ✅ Implemented | Project list |
| `/projects/[projectSlug]` | ✅ Implemented | Project guide with objectives, prerequisites, milestones, starter code/checklists |
| `/progress` | ✅ Implemented (local-first) | Progress dashboard: completion/percent, module/chapter breakdown, resume/continue, quiz summary, notes, saved snippets, export/import, streaks, badges, reset controls |
| `/search` | ✅ Implemented | Global registry-derived client-side content search |
| `/practice` | ✅ Implemented | Practice/exercise catalog derived from existing lesson exercise blocks |
| `/not-found` | ✅ Implemented | Custom 404 |

Reusable components:
- **Content:** `BlockRenderer`, `Callout`, `CodeBlock` (copy, editable textarea, reset, line numbers, `expectedOutput`, reserved `runnerSlot`), `Exercise` (hints reveal, self-check checklist, editable starter code), `Quiz` (instant correct/incorrect feedback + explanation + retry), `StepTrace`, `SummaryCard`, `LessonNav`.
- **Layout:** `AppShell` (desktop sidebar + mobile drawer with Escape-to-close), `SiteHeader`, `CurriculumSidebar` (expandable modules/chapters + title filter), `Breadcrumbs`, `PageHeader`, `StatusBadge`, `ThemeToggle`, `ContentCard`.
- **Progress:** `ProgressProvider`, `ProgressSummary`, `LessonCompleteButton`, `ProgressDashboard`, notes/snippet UI, streak/badge/export-import UI.

### 3.5 Styling, accessibility & responsiveness (implemented foundation)

- Tailwind v4 CSS variables in `app/globals.css` for light/dark themes; Noto Serif Bengali (normal text) + Geist Mono (code) fonts in `app/layout.tsx`; `lang="bn"`; no-flash theme init script; `@custom-variant dark`; `:focus-visible` outline.
- Responsive classes (`sm:`, `md:`, `lg:`) across shell, header, sidebar drawer and grids; `role="progressbar"` with ARIA values; `aria-label`, `aria-current`, `aria-expanded`, `aria-pressed`, `sr-only` labels; `dir="auto"` for Bengali prose and `dir="ltr"` for code.
- **Not yet audited** in a real browser across devices; responsive classes verified in prerendered HTML only.

### 3.6 Progress, learner state & personalization (implemented local-first foundation)

- `lib/progress/store.ts` — `useSyncExternalStore`-based lesson completion store (`learnpython:progress:v1`), validated against manifest lesson IDs, hydration-safe server snapshot.
- `lib/progress/quiz-store.ts` — per-question quiz progress (`learnpython:quiz-progress:v1`) with attempts/latest/best/timestamps.
- `lib/progress/notes-store.ts` — lesson notes (`learnpython:notes:v1`), local-first and sanitized.
- `lib/progress/snippets-store.ts` — saved code snippets (`learnpython:snippets:v1`), local-first and sanitized.
- `lib/progress/activity-store.ts` + `streak.ts` + `badges.ts` — lesson-completion activity (`learnpython:activity:v1`), deterministic streaks, and deterministic derived badges.
- `lib/progress/transfer.ts` — versioned JSON export/import (v2 current, accepts v1) with validation/sanitization before replace.
- `ProgressProvider` exposes completion, quiz, notes, snippets, activity/streak/badge state and reset actions.
- `/progress` dashboard renders current learner progress locally (no backend/auth/cloud sync).

### 3.7 Navigation, search & practice (implemented)

- Global header navigation, persistent curriculum sidebar, breadcrumbs, and previous/next lesson links computed from flattened manifest order.
- Sidebar has a title filter (`পাঠ খুঁজুন…`) over module/chapter/lesson titles.
- Global content search (`/search`) is implemented as a registry-derived client-side search over learner-facing lesson/project content.
- Practice/exercise catalog (`/practice`) is implemented from existing lesson exercise blocks (no duplicate exercise definitions).

---

## 4. TARGET STATE — complete product vision (planned)

All items below are **[PLANNED — NOT IMPLEMENTED]** unless the CURRENT STATE section says otherwise.

### 4.1 Structured curriculum & lessons [IMPLEMENTED THROUGH CURRENT SCOPE]

- Python-first curriculum is implemented through the current approved scope: Chapters 1–11 (51 published lessons) plus the final Student Management System capstone project (see `docs/curriculum.md`).
- Chapters were authored one at a time following `docs/chapter-template.md`, with Bengali explanations, verified Python examples, expected outputs, line-by-line explanations, common mistakes, practice exercises, hints, challenges, quizzes with answer explanations, summaries, and navigation.
- Current progression covers `print()` → variables/types/input → operators → conditions → loops → lists/tuples/dicts → strings → functions → recursion & algorithmic thinking → file I/O → error handling & debugging → final Student Management System project.
- No normal Chapter 12 lesson chapter is planned; further curriculum expansion requires explicit approval.

### 4.2 Interactive runnable Python [PLANNED — NOT IMPLEMENTED]

- Safe client-side Python execution (sandboxed runtime or WebAssembly-based interpreter) wired into `CodeBlock.runnerSlot` — the prop is already reserved but no runner exists.
- Run button, stdout display, error messages, optional `stdin`/`input()` support, reset-to-original, and comparison against `expectedOutput`.
- No server-side arbitrary Python execution; learner code must not touch the host filesystem or network.

### 4.3 Exercises & challenges [PLANNED — NOT IMPLEMENTED]

- Auto-grading of exercises and challenge problems via the safe runtime, checking output against expected output and/or test cases.
- Progressive hint disclosure (UI already exists; grading does not).
- Challenge problems that combine concepts from a chapter without introducing untaught concepts.

### 4.4 Quizzes [IMPLEMENTED (local-first) / RUNTIME AUTO-GRADING DEFERRED]

- **Current:** interactive per-question quiz with instant feedback, explanation and retry (`components/content/quiz.tsx`), plus local persisted quiz progress (`learnpython:quiz-progress:v1`) with attempts/latest/best/timestamps and chapter-level dashboard summaries.
- **Planned (Phase 4 dependency):** runtime-backed auto-grading/challenge evaluation and any execution-dependent assessment behavior.

### 4.5 Progress & personalization [IMPLEMENTED (local-first)]

- **Current:** local lesson completion, module/chapter breakdown, resume/continue, quiz summaries, notes, saved snippets, learning streaks, deterministic badges, and JSON export/import/reset controls on `/progress`.
- **Planned:** optional future enhancements only with explicit approval (e.g., cloud sync/accounts/multi-device) — not part of current local-first scope.

### 4.6 Projects & final Student Management System [IMPLEMENTED (content)]

- Guided project structure exists via existing `ProjectDocument` / `ProjectMilestone` schema.
- Capstone **Student Management System** content is published (`content/projects/student-management.json`, `/projects/student-management-system`) with data model, CRUD, validation, search/sort, JSON file persistence (`with open()` + `json`), function decomposition, and polish/testing checklist.
- Runtime execution/auto-evaluation of project code remains deferred (Phase 4).

### 4.7 Responsive design & accessibility [IMPLEMENTED FOUNDATION + POLISH / AUDIT DEFERRED]

- Mobile-first responsive layout, readable Bengali typography (Noto Serif Bengali), Geist Mono code font, light/dark theme, keyboard/focus-visible styles, semantic landmarks, and screen-reader-friendly labels are implemented.
- Focused responsive/mobile navigation polish has been applied for key surfaces (lesson, progress, search, practice, code blocks).
- **Planned:** dedicated Phase 7 real-browser accessibility/responsive audit (contrast, keyboard-only walkthrough, device/browser QA).

### 4.8 Search & navigation [IMPLEMENTED]

- **Current:** header nav, sidebar, breadcrumbs, prev/next, sidebar title filter, global `/search`, and `/practice` catalog.
- **Planned:** optional future refinements only with explicit approval; core search/practice catalog requirement is implemented.

### 4.9 Future extensibility [PLANNED — NOT IMPLEMENTED]

- Content additions should require only new JSON documents + registry/manifest entries, not new page components.
- Schema must remain stable (`schemaVersion: 1`); any genuinely necessary extension must be backwards-compatible with existing documents.
- Optional future capabilities (explicitly out of scope for current phases): authentication/cloud sync, multi-language UI, instructor tools, community discussion, certificate generation.

---

## 5. Non-goals & constraints

- **Not a C programming course.** The source PDF is a pedagogical reference for sequencing and explanations only.
- **No unnecessary dependencies.** Keep Next.js / React / Tailwind / TypeScript; add libraries only with explicit approval.
- **No server-side code execution of learner input.**
- **No placeholder text in published lessons.** Unfinished material is marked `status: "placeholder"` and kept outside published content.
- **No phase skipping.** Every phase boundary requires explicit approval from the project owner (`AGENTS.md`).

---

## 6. Verification baseline

Required after every code or content change, from the repository root:

```bash
npm run lint
npx tsc --noEmit
npm run build
```

Plus: verify every Python snippet's syntax and `expectedOutput`, verify routes/navigation/responsive classes in prerendered HTML or the running app, confirm `assertContentIntegrity()` passes, and confirm no placeholder text remains in published lessons.
