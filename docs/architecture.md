# docs/architecture.md — Actual architecture and planned direction

> **CURRENT STATE:** Phases 0–2 completed; Chapters 1–11 and the final guided capstone project content (Phase 6 content) are implemented/published. Phase 5 learner-facing local-first features are also implemented (dashboard, quiz persistence, notes, snippets, export/import, search, practice catalog, responsive/mobile polish, streaks, badges). Everything described in sections 1–6 exists in the repository today unless noted.
> **TARGET STATE:** Section 7 describes remaining planned architecture (interactive runtime, auto-grading/challenge evaluation, QA, production hardening, and any future approved scope); those runtime/QA/production features are **not implemented**.

---

## 1. Current Next.js architecture

- **Framework:** Next.js 16.5.3 App Router, React 19.3.1, TypeScript strict, ESLint 10 with `eslint-config-next` 16.5.3.
- **Styling:** Tailwind CSS 4.3.3 compiled by Turbopack via `@tailwindcss/turbopack` 4.3.3 (configured in `next.config.ts`).
- **Config (`next.config.ts`):** `cacheComponents: true`, `partialPrefetching: true`, `experimental.agentFeedback: true`, Turbopack `*.css` rule. Agent rules and feedback blocks in `AGENTS.md` are auto-maintained by `next dev`.
- **Fonts (`app/layout.tsx`):** `Noto_Serif_Bengali` (Bengali, `--font-bengali`) + `Geist_Mono` (`--font-geist-mono`), `lang="bn"`, root metadata derived from `content/curriculum.json`, no-flash theme init script in `<head>`.
- **Rendering model:** All routes are statically prerenderable at build time. Content JSON is imported statically in `lib/content/index.ts` (no runtime filesystem reads or database), and each dynamic route exports `generateStaticParams()` from the registry. Verified production build: 121 prerendered pages (current scope, includes `/search` and `/practice`).
- **Directory layout:**

```text
app/                  # App Router routes, layout, globals.css
components/
  cards/              # ContentCard
  content/            # BlockRenderer, Callout, CodeBlock, Exercise, Quiz, StepTrace, SummaryCard, LessonNav
  layout/             # AppShell, SiteHeader, CurriculumSidebar, Breadcrumbs, PageHeader, StatusBadge, ThemeToggle
  progress/           # ProgressProvider, ProgressSummary, LessonCompleteButton
content/              # Structured JSON content (data only, no React)
  curriculum.json     # Manifest
  lessons/<module>/<chapter>/<lesson>.json
  projects/<project>.json
lib/
  content/types.ts    # Typed schema (schemaVersion: 1)
  content/index.ts    # Static registry, integrity guard, loaders, nav/href helpers
  content/search.ts   # Registry-derived search/practice catalog helpers
  progress/store.ts   # Lesson completion store (local-first)
  progress/quiz-store.ts
  progress/notes-store.ts
  progress/snippets-store.ts
  progress/activity-store.ts
  progress/streak.ts
  progress/badges.ts
  progress/transfer.ts # Export/import (v2, accepts v1)
  utils/cn.ts
source/               # Source C PDF (pedagogical reference only)
docs/                 # Persistent project documentation
```

---

## 2. Current routing

All routes are generic and data-driven — there is **one page implementation per content level**, never per chapter.

| Route | File | `generateStaticParams` | Status |
|---|---|---|---|
| `/` | `app/page.tsx` | — | Published home: hero, progress, module/project cards |
| `/curriculum` | `app/curriculum/page.tsx` | — | Full ordered curriculum + compact progress |
| `/learn` | `app/learn/page.tsx` | — | Module index |
| `/learn/[moduleSlug]` | `app/learn/[moduleSlug]/page.tsx` | `getModuleParams()` | Module overview, chapters, lessons |
| `/learn/[moduleSlug]/[chapterSlug]` | `app/learn/[moduleSlug]/[chapterSlug]/page.tsx` | `getChapterParams()` | Ordered lesson list with `StatusBadge` |
| `/learn/[moduleSlug]/[chapterSlug]/[lessonSlug]` | `app/learn/[moduleSlug]/[chapterSlug]/[lessonSlug]/page.tsx` | `getLessonParams()` | Generic lesson reader |
| `/projects` | `app/projects/page.tsx` | — | Project list |
| `/projects/[projectSlug]` | `app/projects/[projectSlug]/page.tsx` | `getProjectParams()` | Objectives, prerequisites, milestones, starter code |
| `/progress` | `app/progress/page.tsx` | — | Local-first progress dashboard (completion, quiz, notes, snippets, export/import, streaks, badges) |
| `/search` | `app/search/page.tsx` | — | Registry-derived client-side global content search |
| `/practice` | `app/practice/page.tsx` | — | Practice/exercise catalog derived from lesson exercise blocks |
| 404 | `app/not-found.tsx` | — | Custom not-found page |

### Generic lesson page flow

1. Await `params`, resolve `getLessonLocation()` and `getLessonDocument()`, call `notFound()` if missing.
2. Render `Breadcrumbs` from `getLessonBreadcrumbs(location)`.
3. Render `PageHeader` with `StatusBadge` and `LessonCompleteButton` (`lessonId = module/chapter/lesson`).
4. Render `document.prerequisites` chips, then `document.intro` via `BlockRenderer`.
5. Render `document.sections`: section heading + `BlockRenderer` for each `section.blocks`.
6. Render `SummaryCard` (`document.summary`), `Exercise` task checklist (`document.tasks`), and `Quiz` items (`document.quiz`).
7. Render `LessonNav` from `location.previous` / `location.next` (flattened manifest order).
8. `generateMetadata()` sets the page title from `document.title`.

---

## 3. Current content architecture

- **Data-only content:** All educational prose, examples, outputs, exercises, hints, quizzes and summaries live in `content/` JSON documents, never in React components. Learner state (progress/quiz/notes/snippets/activity) is stored separately in local browser storage, not in curriculum JSON.
- **Schema:** `lib/content/types.ts`, `schemaVersion: 1`. See `docs/content-architecture.md` for the exact interfaces and block types.
- **Registry (`lib/content/index.ts`):**
  - Static imports of `curriculum.json`, all registered lesson documents (currently 51 published lessons across Chapters 1–11), and project document(s) (currently 1 published capstone project: `student-management-system`).
  - `LESSONS: Record<string, LessonDocument>` keyed by `"<moduleSlug>/<chapterSlug>/<lessonSlug>"` (manifest route key); `PROJECTS: Record<string, ProjectDocument>` keyed by project slug.
  - `assertContentIntegrity()` runs at module load: for every manifest lesson it requires a registered document, matching `document.slug`, and every block type in `KNOWN_BLOCK_TYPES` = `{paragraph, heading, list, callout, code, exercise, quiz, trace, diagram}`; for every manifest project it requires a registered project document. Throws on violation.
  - Helpers: `getCurriculum`, `getModules`, `getModule`, `getChapters`, `getChapter`, `getLessonLocation`, `getLessonDocument`, `getProjects`, `getProject`, `getTotalLessonCount`, `getAllLessonLocations`, `moduleHref`, `chapterHref`, `lessonHref`, `projectHref`, `get*Params`, `getLessonId`, `getLessonBreadcrumbs`.
- **Adding content (current process):** create JSON under `content/`, import and register it in `lib/content/index.ts`, add its metadata entry to `content/curriculum.json`, and set `status: "published"` only when complete. No new page component is needed.

---

## 4. Current reusable components

### Content rendering
| Component | File | Client? | Responsibility |
|---|---|---|---|
| `BlockRenderer` | `components/content/block-renderer.tsx` | Server | Dispatches all 9 `ContentBlock` types to their renderers |
| `Callout` | `components/content/callout.tsx` | Server | `tip`, `warning`, `key-point`, `deep-dive`, `note` variants |
| `CodeBlock` | `components/content/code-block.tsx` | Client | Copy, editable textarea, reset, line numbers, filename, `expectedOutput`, reserved `runnerSlot?: ReactNode` |
| `Exercise` | `components/content/exercise.tsx` | Client | Difficulty badge, description, editable `starterCode`, progressive hint reveal, self-check checklist; explicitly notes auto-grading comes later |
| `Quiz` | `components/content/quiz.tsx` | Client | Multiple-choice, instant right/wrong feedback, explanation, retry |
| `StepTrace` | `components/content/step-trace.tsx` | Server | Tabular step/state trace (`trace` block) |
| `SummaryCard` | `components/content/summary-card.tsx` | Server | Lesson summary bullets |
| `LessonNav` | `components/content/lesson-nav.tsx` | Server | Previous / next lesson links |

### Layout & navigation
| Component | File | Client? | Responsibility |
|---|---|---|---|
| `AppShell` | `components/layout/app-shell.tsx` | Client | Sticky header, desktop sidebar, mobile drawer (Escape to close), centered `max-w-4xl` main column |
| `SiteHeader` | `components/layout/site-header.tsx` | Client | Brand, primary nav with active state, mobile menu button, theme toggle |
| `CurriculumSidebar` | `components/layout/curriculum-sidebar.tsx` | Client | Collapsible module/chapter tree, title substring filter (`পাঠ খুঁজুন…`), project links, `aria-current`/`aria-expanded` |
| `Breadcrumbs` | `components/layout/breadcrumbs.tsx` | Server | Ordered breadcrumb trail |
| `PageHeader` | `components/layout/page-header.tsx` | Server | Eyebrow, title, description, action slot |
| `StatusBadge` | `components/layout/status-badge.tsx` | Server | `placeholder` (নমুনা), `draft` (খসড়া), `published` (প্রকাশিত) |
| `ThemeToggle` | `components/layout/theme-toggle.tsx` | Client | Light/dark toggle persisted in `localStorage` (`learnpython-theme`) |
| `ContentCard` | `components/cards/content-card.tsx` | Server | Card link with eyebrow, title, description, meta, optional status |

### Progress
| Component | File | Client? | Responsibility |
|---|---|---|---|
| `ProgressProvider` | `components/progress/progress-provider.tsx` | Client | Context over local stores via `useSyncExternalStore`; exposes lesson progress, quiz, notes, snippets, activity/streak/badges, and reset actions |
| `ProgressSummary` | `components/progress/progress-summary.tsx` | Client | Compact `completedCount / totalLessons`, percent, `role="progressbar"` |
| `LessonCompleteButton` | `components/progress/lesson-complete-button.tsx` | Client | Toggle completion on a lesson (`aria-pressed`) |
| `ProgressDashboard` | `components/progress/progress-dashboard.tsx` | Client | Full `/progress` UI: breakdown, quiz summary, notes/snippets, export/import, streaks, badges, resets |

---

## 5. Current progress / learner-state architecture

- **Lesson completion (`lib/progress/store.ts`):** `learnpython:progress:v1` stores completed lesson IDs (`readonly string[]`) validated against manifest lesson IDs. `useSyncExternalStore` + server snapshot for hydration safety.
- **Quiz progress (`lib/progress/quiz-store.ts`):** `learnpython:quiz-progress:v1` stores per-question attempt records (attempts, latest/best, timestamps), validated/sanitized.
- **Notes (`lib/progress/notes-store.ts`):** `learnpython:notes:v1` stores lesson-associated notes locally.
- **Saved snippets (`lib/progress/snippets-store.ts`):** `learnpython:snippets:v1` stores lesson/code-block-associated snippets locally.
- **Activity/streaks (`lib/progress/activity-store.ts`, `streak.ts`):** `learnpython:activity:v1` stores lesson completion day records (`lessonId -> YYYY-MM-DD` local date) for deterministic streak calculation.
- **Badges (`lib/progress/badges.ts`):** derived deterministically from completion totals and streak state (no badge persistence store).
- **Export/import (`lib/progress/transfer.ts`):** versioned JSON export/import (v2 current, accepts v1) with validation/sanitization before replace.
- **What it does NOT do yet:** no backend sync/auth, no runtime execution, no auto-grading/challenge evaluation, no cloud analytics.

---

## 6. Current styling system

- `app/globals.css`: Tailwind v4 `@import "tailwindcss";`, `@custom-variant dark (&:where(.dark, .dark *));`, light and `.dark` CSS variables (`--background`, `--foreground`, `--surface`, `--surface-elevated`, `--surface-muted`, `--border`, `--accent`, `--accent-foreground`, `--muted-foreground`, `--code-bg`, `--code-fg`), `@theme inline` mapping to Tailwind color utilities (`bg-surface`, `text-muted-foreground`, `border-border`, `bg-code-bg`, etc.), `--font-sans` = Bengali + system fallback, `--font-mono`, `line-height: 1.8` for Bengali readability, `:focus-visible` outline.
- Responsive breakpoints used: `sm:`, `md:`, `lg:` on header nav, sidebar visibility/drawer, card grids, and main padding.
- Accessibility basics implemented: semantic landmarks (`header`, `nav`, `main`, `aside`, `article`, `section`), `lang="bn"`, `dir="auto"` for Bengali text and `dir="ltr"` for code, ARIA labels/current/expanded/pressed/valuenow, `sr-only` labels, focus outlines.
- **Not yet done:** real-browser responsive/contrast/keyboard audit (Phase 7).

---

## 7. Planned architecture for future phases (NOT IMPLEMENTED)

### Phase 3 — Curriculum Expansion
- **No architectural change.** Additional chapters are pure JSON additions registered in `lib/content/index.ts` and `content/curriculum.json`, following `docs/chapter-template.md`. Reuse the existing schema and generic routes.

### Phase 4 — Interactive Python Runtime
- Add a **client-side safe Python runtime** (sandboxed/WASM, e.g. a browser Python distribution evaluated for size and safety) behind a dedicated client component (e.g. `components/content/python-runner.tsx`).
- Wire it into the already reserved `CodeBlock.runnerSlot?: ReactNode` prop so `BlockRenderer` and existing lesson JSON stay unchanged.
- Runtime must not call any server endpoint that executes learner code; no host filesystem or network access.
- Support stdout, syntax/runtime errors, optional `stdin` for `input()`, reset, and comparison with `expectedOutput`; keep `language: "text"` snippets (Terminal examples) non-executable.

### Phase 5 — Practice / Quiz / Progress (current status)
- **Implemented (local-first):** lesson progress dashboard, quiz progress persistence, notes, saved snippets, export/import (v2, accepts v1), global search, practice catalog, responsive/mobile polish, learning streaks, deterministic badges.
- **Still deferred (Phase 4 dependency):** auto-grading, runtime-backed challenge evaluation, and code execution/result checking.

### Phase 6 — Projects
- Replace the placeholder `ProjectDocument` with real milestones; render via the existing `/projects/[projectSlug]` route. Only extend `ProjectDocument`/`ProjectMilestone` if genuinely necessary, with backwards-compatible defaults.

### Phase 7 — QA / Content Review
- Audit content integrity, Python correctness, pedagogy, accessibility and responsiveness. Fix issues without restructuring the architecture.

### Phase 8 — Production Readiness
- Add SEO metadata/OG images, sitemap/robots, deployment verification, and performance polish. Replace the `create-next-app` `README.md` with accurate project documentation.

### Architectural invariants for all future phases
1. Reuse `lib/content/types.ts`, `content/curriculum.json`, `lib/content/index.ts`, generic routes, `BlockRenderer` and layout components.
2. Content remains in `content/` JSON; React components only render data.
3. Schema changes only when genuinely necessary and always backwards-compatible with `schemaVersion: 1` documents.
4. No new dependencies without explicit approval.
5. Never break previously published chapters (`foundation/getting-started` is the reference implementation).
