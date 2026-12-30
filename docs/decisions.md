# docs/decisions.md — Decision log & implementation status

> **Current authoritative status:** Phase 0 ✅ · Phase 1 ✅ · Phase 2 ✅ · Phase 3 ✅ (Chapters 1–11 published; no normal Chapter 12 lesson) · Phase 4 ⛔ · Phase 5 ✅ learner-facing local-first scope (runtime auto-grading deferred) · Phase 6 ✅ capstone content published/checkpointed · Phase 7 ⛔ · Phase 8 ⛔.
>
> This log records decisions made so far and the actual state of the implementation. Historical entries are kept for context; "Current..." notes below should be read against the latest checkpoint. Planned features are never described as completed.

---

## Decision log

### D-01 — Next.js as the platform ✅ Implemented (Phase 1)
- **Decision:** Use Next.js 16.5.3 App Router + React 19.3.1 + Tailwind CSS 4.3.3 + TypeScript strict + ESLint 10.
- **Reason:** Static prerendering, strong TypeScript support, low operational complexity, and a clean data-driven route model suitable for a large structured curriculum.
- **Configuration:** `cacheComponents: true`, `partialPrefetching: true`, `experimental.agentFeedback: true`, Turbopack Tailwind loader via `@tailwindcss/turbopack` 4.3.3. Content is imported at build time; all dynamic routes use `generateStaticParams()`.

### D-02 — Python-first curriculum ✅ Implemented (Phase 0/2)
- **Decision:** Teach Python idioms and concepts from the ground up; do not produce a C-to-Python translation.
- **Reason:** The learner's goal is to learn Python; C-only constructs create confusion and unnecessary ceremony.
- **Consequence:** Compiler → Interpreter, `printf`/`scanf` → `print()`/`input()`, arrays → lists, char arrays → strings, structs → dicts, `with open()` for files; pointers, preprocessor, manual memory management, `typedef`, `enum`, `union` removed. See `docs/curriculum.md` for the full concept decision matrix.

### D-03 — Bengali educational content with standard English terminology ✅ Implemented (Phase 2)
- **Decision:** Write natural Bengali prose while retaining standard English programming terms (`statement`, `string`, `function`, `argument`, `interpreter`, `variable`, `output`, etc.).
- **Reason:** Matches the source book's successful pedagogical voice and the vocabulary Bengali learners encounter in documentation and tooling.
- **Implementation:** `lang="bn"`, Bengali typography (`Hind Siliguri` initially; later updated to `Noto Serif Bengali` for normal text), `dir="auto"` for prose and `dir="ltr"` for code, Bengali line-height 1.8.

### D-04 — Source C book as pedagogical reference, not translation source ✅ Implemented (Phase 0/2)
- **Decision:** Use `source/বাংলায়_C_Programming_শিখি_by_Md_Shahriar_Alam.pdf` for sequencing, analogies, callout hierarchy and beginner pacing only.
- **Reason:** Its 15-chapter progression and Bengali explanatory style are valuable; its C syntax is not.
- **Consequence:** Retained the three Foundation beats (programming fundamentals → setup → first program) and the symbol system (★/▲/✎/▶/◆/● → `tip`/`warning`/`exercise`/`code`/`deep-dive`/`key-point`), rebuilt entirely in Python.

### D-05 — Structured content separate from UI ✅ Implemented (Phase 1/2)
- **Decision:** All educational prose, code, outputs, exercises/hints, quizzes, summaries and projects live in `content/` JSON documents; React components only render data.
- **Reason:** Enables non-developer content authoring, deterministic integrity checks, and reuse of one UI for all chapters.
- **Implementation:** `lib/content/types.ts` (`schemaVersion: 1`), `content/curriculum.json`, `content/lessons/**`, `content/projects/**`.

### D-06 — Generic data-driven routes ✅ Implemented (Phase 1)
- **Decision:** One generic route implementation per content level (`/learn/[moduleSlug]`, `/learn/[moduleSlug]/[chapterSlug]`, `/learn/[moduleSlug]/[chapterSlug]/[lessonSlug]`, `/projects/[projectSlug]`), plus `BlockRenderer` for all block types.
- **Reason:** Adding a chapter requires only JSON + registry/manifest entries, never duplicate page components.
- **Consequence:** `assertContentIntegrity()` in `lib/content/index.ts` guards manifest ↔ registry ↔ slug ↔ known block types.

### D-07 — First complete chapter as reference implementation ✅ Implemented (Phase 2)
- **Decision:** Complete `foundation/getting-started` fully (3 published lessons, 6 exercises with 1 challenge, 12 quizzes with explanations, 11 verified Python blocks, summary, tasks, navigation) before expanding to other chapters; treat it as the authoritative template.
- **Reason:** Proves the architecture end-to-end and provides a concrete reference for `docs/chapter-template.md`.
- **Verification:** `npm run lint`, `npx tsc --noEmit`, `npm run build` (27 prerendered pages); prerendered HTML checked for content, exercises, quizzes, traces, diagrams, navigation and responsive classes; no placeholder text in published lessons.

### D-08 — Python runtime intentionally deferred ⛔ Not implemented (Phase 4)
- **Decision:** Do not implement Python execution in Phases 1–2; reserve `runnerSlot?: ReactNode` on `CodeBlock`.
- **Reason:** Keep the first chapter focused on high-quality content and a stable architecture; evaluate a safe client-side/WASM runtime deliberately rather than bolting on an unsafe evaluator.
- **Current UI behaviour:** `CodeBlock` supports copy, editable textarea, reset, line numbers and `expectedOutput`; `Exercise` shows progressive hints and a self-check checklist and explicitly states that auto-grading comes later. No runner exists today.

### D-09 — No unnecessary dependencies ✅ Implemented
- **Decision:** Keep the existing Next.js/React/Tailwind/TypeScript stack; avoid installing packages without explicit approval.
- **Reason:** Reduces supply-chain and maintenance risk and keeps the static build simple.
- **Status:** Only the original scaffold dependencies plus `@tailwindcss/turbopack` for Tailwind v4 under Turbopack.

### D-10 — Schema stability ✅ Implemented
- **Decision:** Reuse `schemaVersion: 1` types; extend `lib/content/types.ts` only when genuinely necessary and never break existing JSON documents.
- **Phase 2 note:** No schema changes were needed. Fixes were content/registry-level: `"step-trace"` → `"trace"` (3 blocks), `"type": "quiz"` added to 7 document-level quiz items, and `KNOWN_BLOCK_TYPES` guard added to `assertContentIntegrity()`.

### D-11 — Local-first progress foundation ✅ Implemented (expanded)
- **Decision:** Store learner state locally (no backend/auth/cloud sync) using `useSyncExternalStore`-based versioned stores, validated and hydration-safe.
- **Reason:** Works without accounts or backend infrastructure; keeps architecture simple.
- **Current status:** Implemented local stores include lesson completion (`learnpython:progress:v1`), quiz progress (`learnpython:quiz-progress:v1`), notes (`learnpython:notes:v1`), snippets (`learnpython:snippets:v1`), and activity (`learnpython:activity:v1`); export/import v2 (accepts v1) is implemented. Streaks/badges are derived from local state. Runtime execution/auto-grading remains deferred (Phase 4).

### D-12 — Strict phase gating ✅ Permanent rule (`AGENTS.md`)
- **Decision:** Nine phases (0–8), with a mandatory STOP at every boundary pending explicit project-owner approval.
- **Reason:** Prevents uncontrolled scope creep and ensures each phase is inspected, verified and accepted before the next begins.
- **Current boundary (latest):** Chapters 1–11, Phase 5 learner-facing local-first scope, and the final guided capstone project content are complete/published/checkpointed. Next work requires explicit approval (Phase 4 runtime/auto-grading, Phase 7 QA, Phase 8 production hardening, or other approved scope). No normal Chapter 12 lesson chapter is planned.

---

## Implementation status summary

| Area | Actual state |
|---|---|
| Source analysis | ✅ Complete (1044-page PDF, 15 chapters mapped; `docs/source-analysis.md`) |
| Content schema & manifest | ✅ Implemented (`schemaVersion: 1`, 9 block types) |
| Registry & integrity guard | ✅ Implemented (`assertContentIntegrity()`, static imports) |
| Generic routes | ✅ Implemented (home, curriculum, learn 3 levels, projects 2 levels, progress, 404) |
| Reusable components | ✅ Implemented (content, layout, progress) |
| Theme, Bengali typography, responsive shell | ✅ Implemented (Noto Serif Bengali for normal text, Geist Mono for code; no real-browser audit yet) |
| Local progress / learner state | ✅ Implemented local-first (completion, quiz persistence, notes, snippets, activity/streaks, derived badges, export/import v2 accepts v1) |
| Chapters 1–11 | ✅ Published (51 lessons, 11 modules/chapters) |
| Final capstone project | ✅ Published guided project content (`student-management-system`, 7 milestones) |
| Global search / practice catalog | ✅ Implemented (`/search`, `/practice`, registry-derived) |
| Interactive Python runner / auto-grading | ⛔ Not implemented (`CodeBlock.runnerSlot` reserved) |

---

## Inconsistencies & cleanup candidates (not fixed in this documentation-only task)

1. `package.json` version is `0.1.0` while `content/curriculum.json` version is `0.2.0`.
2. `README.md` was create-next-app boilerplate historically; it has since been updated to describe the project (keep in sync at meaningful milestones).
3. Module 2's chapter title restarts at `অধ্যায় ১ · ভ্যারিয়েবল` (no global chapter numbering yet).
4. Unused default `public/*.svg` assets from the Next.js scaffold remain.
5. `/progress` and `ProgressSummary` previously contained placeholder messaging for Phase 5 features (historical Phase 1/2 note); current implementation now includes the local-first dashboard features. Any remaining placeholder wording should be treated as stale and audited.

These are tracked in `TASKS.md` for cleanup in an approved later phase (Phase 7/8), and no application code was modified to "fix" them during this documentation task.
