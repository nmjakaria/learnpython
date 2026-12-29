# PROJECT_REQUIREMENTS — বাংলায় Python Programming শিখি

> **Document status:** Complete product vision. This document describes both the **CURRENT STATE** (already implemented and verified) and the **TARGET STATE** (planned, not yet implemented). Every planned feature is explicitly marked **[PLANNED — NOT IMPLEMENTED]**.
>
> **Authoritative phase status:** Phase 0, Phase 1 and Phase 2 are completed. Phase 3 is in progress (Chapters 1–11 published). Phase 6 capstone project content is implemented/published and checkpointed; Phases 4, 5, 7, 8 remain not started. See `AGENTS.md` for the strict phase-gating rules.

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
- Static build-time JSON imports plus `generateStaticParams()` on all dynamic routes. Current verified build: **119 prerendered pages**; `npm run lint`, `npx tsc --noEmit`, `npm run build` pass.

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
| `/progress` | ⚠️ Partial | Real completion count/percent via `ProgressSummary`; rest explicitly labelled placeholder |
| `/not-found` | ✅ Implemented | Custom 404 |

Reusable components:
- **Content:** `BlockRenderer`, `Callout`, `CodeBlock` (copy, editable textarea, reset, line numbers, `expectedOutput`, reserved `runnerSlot`), `Exercise` (hints reveal, self-check checklist, editable starter code), `Quiz` (instant correct/incorrect feedback + explanation + retry), `StepTrace`, `SummaryCard`, `LessonNav`.
- **Layout:** `AppShell` (desktop sidebar + mobile drawer with Escape-to-close), `SiteHeader`, `CurriculumSidebar` (expandable modules/chapters + title filter), `Breadcrumbs`, `PageHeader`, `StatusBadge`, `ThemeToggle`, `ContentCard`.
- **Progress:** `ProgressProvider`, `ProgressSummary`, `LessonCompleteButton`.

### 3.5 Styling, accessibility & responsiveness (implemented foundation)

- Tailwind v4 CSS variables in `app/globals.css` for light/dark themes; Noto Serif Bengali (normal text) + Geist Mono (code) fonts in `app/layout.tsx`; `lang="bn"`; no-flash theme init script; `@custom-variant dark`; `:focus-visible` outline.
- Responsive classes (`sm:`, `md:`, `lg:`) across shell, header, sidebar drawer and grids; `role="progressbar"` with ARIA values; `aria-label`, `aria-current`, `aria-expanded`, `aria-pressed`, `sr-only` labels; `dir="auto"` for Bengali prose and `dir="ltr"` for code.
- **Not yet audited** in a real browser across devices; responsive classes verified in prerendered HTML only.

### 3.6 Progress foundation (implemented)

- `lib/progress/store.ts` — `useSyncExternalStore`-based store persisted in `localStorage` under `learnpython:progress:v1`, validated against known lesson IDs from the manifest, with server snapshot for hydration safety.
- `ProgressProvider` exposes `completedLessonIds`, `isComplete`, `toggleComplete`, `markComplete`, `completedCount`, `totalLessons`, `percent`.
- `LessonCompleteButton` toggles completion on any lesson page.

### 3.7 Navigation & search (implemented foundation)

- Global header navigation, persistent curriculum sidebar, breadcrumbs, and previous/next lesson links computed from the flattened manifest order.
- Sidebar has a **title substring filter** (`পাঠ খুঁজুন…`) over module/chapter/lesson titles. This is **not** full-text content search.

---

## 4. TARGET STATE — complete product vision (planned)

All items below are **[PLANNED — NOT IMPLEMENTED]** unless the CURRENT STATE section says otherwise.

### 4.1 Structured curriculum & lessons [PLANNED — NOT IMPLEMENTED]

- Complete Python-first curriculum spanning foundational programming through the capstone project (see `docs/curriculum.md` for the intended module/chapter map and C-to-Python concept decisions).
- Chapters authored **one at a time** following `docs/chapter-template.md`, each with Bengali explanations, verified Python examples, expected outputs, line-by-line explanations, common mistakes, practice exercises, hints, at least one challenge, quizzes with answer explanations, summary, and navigation.
- Smooth progression from `print()` → variables/types/input → operators → conditions → loops → lists/tuples/dicts → strings → functions → recursion & algorithmic thinking → file I/O → error handling & debugging → final Student Management System.

### 4.2 Interactive runnable Python [PLANNED — NOT IMPLEMENTED]

- Safe client-side Python execution (sandboxed runtime or WebAssembly-based interpreter) wired into `CodeBlock.runnerSlot` — the prop is already reserved but no runner exists.
- Run button, stdout display, error messages, optional `stdin`/`input()` support, reset-to-original, and comparison against `expectedOutput`.
- No server-side arbitrary Python execution; learner code must not touch the host filesystem or network.

### 4.3 Exercises & challenges [PLANNED — NOT IMPLEMENTED]

- Auto-grading of exercises and challenge problems via the safe runtime, checking output against expected output and/or test cases.
- Progressive hint disclosure (UI already exists; grading does not).
- Challenge problems that combine concepts from a chapter without introducing untaught concepts.

### 4.4 Quizzes [PARTIAL → PLANNED EXPANSION]

- **Current:** interactive per-question quiz with instant feedback, explanation and retry (`components/content/quiz.tsx`).
- **Planned:** persisted quiz scores, chapter-level quiz results, retry analytics, and integration with progress/completion rules.

### 4.5 Progress & personalization [PARTIAL → PLANNED EXPANSION]

- **Current:** local completion tracking, count and percentage bar, basic `/progress` page.
- **Planned:** full progress dashboard with per-module/chapter breakdown, streaks, badges/achievements, saved code snippets, personal notes on lessons, resume-learning link, and optional export/reset of local data.

### 4.6 Projects & final Student Management System [PLANNED — NOT IMPLEMENTED]

- Guided projects that apply accumulated concepts.
- Capstone **Student Management System** (console app) with: data model (dicts/lists), CRUD operations, input validation, search/sort, persistence with `with open()` (text/JSON), clean function decomposition, and a final polish/testing checklist.
- Reuse the existing `ProjectDocument` / `ProjectMilestone` schema. The capstone project JSON has been implemented as published content (Phase 6 content); future project-scope changes require explicit approval.

### 4.7 Responsive design & accessibility [FOUNDATION → PLANNED AUDIT]

- Maintain mobile-first responsive layout, readable Bengali typography, light/dark theme, keyboard navigation, visible focus states, semantic landmarks, and screen-reader-friendly labels.
- **Planned:** dedicated accessibility and responsive audit (Phase 7) including real-browser checks, contrast checks, keyboard-only walkthrough, and Bengali line-height/overflow verification.

### 4.8 Search & navigation [FOUNDATION → PLANNED EXPANSION]

- **Current:** header nav, sidebar, breadcrumbs, prev/next, and sidebar title filter.
- **Planned:** global search across lesson titles and content, practice-problem catalog filtered by concept/difficulty, and quick jump between chapters.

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
