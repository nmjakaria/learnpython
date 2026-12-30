# ROADMAP — বাংলায় Python Programming শিখি

> **Current phase (authoritative):** Phase 0–2 completed. **Phase 3 curriculum content is implemented through Chapter 11** (51 published lessons). **Phase 5 learner-facing local-first scope is implemented** (dashboard, quiz persistence, notes, snippets, export/import, search, practice catalog, responsive/mobile polish, streaks, badges). **Phase 6 capstone content is implemented/published.** **Phase 4 runtime/auto-grading remains not started.** Phases 7–8 remain not started.
>
> **STOP RULE:** The agent MUST stop at every phase boundary and wait for explicit approval from the project owner before beginning the next phase. Do not infer approval from a general request to "continue". See `AGENTS.md`.

---

## Completed / current phases

### Phase 0 — Source Analysis ✅

**Goal:** Understand the pedagogical structure of `source/বাংলায়_C_Programming_শিখি_by_Md_Shahriar_Alam.pdf` and decide what to keep, redesign, replace, or remove for a Python-first Bengali course.

**Acceptance criteria met:**
- Source PDF analyzed (1044 pages, front matter + 15 chapters; Chapter 1 Foundation sections ১.১ Programming কী/কেন, ১.২ Setup, ১.৩ Hello World Program).
- 14-point pedagogical analysis delivered.
- Decisions recorded in `docs/source-analysis.md`, `docs/curriculum.md`, and `docs/decisions.md`.

### Phase 1 — Foundation Architecture ✅

**Goal:** Build the reusable platform foundation so future chapters are data-only additions.

**Acceptance criteria met:**
- Typed content schema (`lib/content/types.ts`), manifest (`content/curriculum.json`), static registry + integrity guard (`lib/content/index.ts`).
- Generic data-driven routes for home, curriculum, modules, chapters, lessons, projects, progress, 404.
- Reusable content, layout and progress components; Bengali typography, light/dark theme, responsive shell.
- Local progress foundation (`learnpython:progress:v1`).
- `npm run lint`, `npx tsc --noEmit`, `npm run build` pass.

### Phase 2 — First Complete Chapter ✅

**Goal:** Author one complete, real chapter as the reference implementation for all future chapters.

**Acceptance criteria met:**
- `foundation/getting-started` has 3 published lessons: `welcome`, `first-program`, `hello-python`.
- 6 exercises (including 1 challenge), 12 quizzes with answer explanations, 11 verified Python blocks, chapter summary, task checklists, and prev/next navigation.
- No placeholder wording inside the completed chapter.
- No schema changes required in Phase 2; `CodeBlock.runnerSlot` reserved for the deferred runtime.
- `npm run lint`, `npx tsc --noEmit`, `npm run build` pass; `assertContentIntegrity()` and prerendered HTML verified.

### Phase 3 — Curriculum Expansion ✅ (content through Chapter 11)

**Goal:** Author additional chapters one at a time using the Phase 2 reference implementation and `docs/chapter-template.md`.

**Completed scope:**
- Chapters 1–11 published (51 lessons total) across one-module-per-chapter manifest structure.
- Chapter 10 (Files & Data Persistence) and Chapter 11 (Errors & Debugging) completed and verified.
- Curriculum hierarchy restructured into separate modules per chapter; backward-compatible redirects preserved for old deep links.
- No normal Chapter 12 lesson chapter is planned. Further curriculum expansion requires explicit approval.

**Acceptance criteria met (for completed chapters):**
- Followed `docs/chapter-template.md` and pedagogical rules in `AGENTS.md`.
- Bengali explanations with standard English programming terminology; no mechanical C-to-Python translation.
- Python snippets verified (syntax/expected output as applicable), exercises/hints/challenges/quizzes present.
- Registered in manifest/registry; integrity guard passes.
- `npm run lint`, `npx tsc --noEmit`, `npm run build` pass; no regressions in previously completed chapters.

### Phase 5 — Practice / Quiz / Progress ✅ (learner-facing local-first scope; runtime deferred)

**Goal (current implemented scope):** Provide local-first learner progress and practice/support features without a backend or Python runtime.

**Completed scope:**
- Local lesson progress dashboard (`/progress`): overall/module/chapter breakdown, resume/continue, reset.
- Quiz progress persistence (`learnpython:quiz-progress:v1`): per-question attempts, latest/best scores, timestamps, chapter summaries.
- Notes (`learnpython:notes:v1`) and saved snippets (`learnpython:snippets:v1`), local-first.
- Progress export/import (JSON, v2; accepts v1) with validation/sanitization before replace.
- Global search (`/search`) and practice catalog (`/practice`) derived from existing registry/content.
- Responsive/mobile navigation and key UI polish.
- Learning streaks (`learnpython:activity:v1`) and deterministic badges (derived).

**Still deferred (Phase 4 dependency / future):**
- Auto-grading for exercises and challenge evaluation using Phase 4 runtime.
- Runtime-backed code execution/stdin/result checking.

**Acceptance criteria met (current scope):**
- Progress state remains local-first, validated, and hydration-safe.
- `/progress` shows implemented dashboard sections (no placeholder notice).
- Existing chapters remain intact; lint/typecheck/build pass.

### Phase 6 — Projects ✅ (capstone content)

**Goal:** Provide guided real projects culminating in the Student Management System.

**Completed scope:**
- `content/projects/student-management.json` published (`student-management-system`, 7 milestones).
- Capstone covers data model, CRUD, validation, search/sort, JSON file persistence (`with open()` + `json`), function decomposition, and polish/testing checklist.
- Capstone is a project (not a lesson chapter) and uses Chapters 1–11 concepts.

**Deferred:** runtime execution/auto-evaluation of project code (Phase 4 dependency).

---

## Remaining phases

### Phase 4 — Interactive Python Runtime ⛔ NOT STARTED

**Goal:** Let learners run Python code safely in the browser.

**Scope:**
- Safe client-side Python execution (sandboxed/WASM interpreter), no arbitrary server-side execution and no host filesystem/network access.
- Wire execution into the existing `CodeBlock.runnerSlot` prop; show stdout, runtime/syntax errors, and optional `stdin`/`input()` support.
- Add Run/Reset controls and output comparison with `expectedOutput`.

**Acceptance criteria:**
- Works offline in the browser without new server endpoints that execute user code.
- Existing code blocks (including `language: "text"` terminal examples) are unaffected.
- All existing chapters still build and render; lint/typecheck/build pass.
- No dependencies added without explicit approval.

### Phase 7 — QA / Content Review ⛔ NOT STARTED

**Goal:** Full audit of pedagogy, correctness, accessibility and responsiveness.

**Scope:**
- Curriculum-wide audit: terminology consistency, progression, no premature concepts, no C-only constructs, valid Python and outputs, exercise solvability.
- Accessibility audit: keyboard-only navigation, semantic HTML, contrast, ARIA labels, Bengali readability.
- Responsive audit on real viewports (mobile, tablet, desktop), light/dark themes.
- Cleanup of leftover inconsistencies (see `docs/decisions.md`).

**Acceptance criteria:**
- Zero placeholder wording in published content.
- Verified Python corpus and integrity check pass.
- Documented accessibility/responsive issues fixed; lint/typecheck/build pass.

### Phase 8 — Production Readiness ⛔ NOT STARTED

**Goal:** Final SEO, metadata, performance and deployment polish.

**Scope:**
- SEO metadata/Open Graph, sitemap/robots, canonical URLs.
- Deployment verification (`next build` / `next start`), performance check of prerendered pages, final documentation and README update.

**Acceptance criteria:**
- Clean production build and start; no console/hydration errors.
- All public routes reachable and correctly titled.
- Documentation accurate for the final state; lint/typecheck/build pass.

---

## Phase-gate workflow

For every approved phase:

1. Inspect `AGENTS.md`, `PROJECT_REQUIREMENTS.md`, `ROADMAP.md`, `TASKS.md`, relevant `docs/`, and actual source files.
2. Implement **only** the approved phase scope.
3. Run the full verification checklist (`npm run lint`, `npx tsc --noEmit`, `npm run build`, plus content/Python checks).
4. Report what changed, then **STOP and wait** for explicit approval of the next phase.
