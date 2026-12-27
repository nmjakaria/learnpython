# ROADMAP — বাংলায় Python Programming শিখি

> **Current phase (authoritative):** Phase 0, 1 and 2 are **completed**. **Phase 3 has not started.**
>
> **STOP RULE:** The agent MUST stop at every phase boundary and wait for explicit approval from the project owner before beginning the next phase. Do not infer approval from a general request to "continue". See `AGENTS.md`.

---

## Completed phases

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
- `npm run lint`, `npx tsc --noEmit`, `npm run build` pass (26 prerendered pages at Phase 1 completion).

### Phase 2 — First Complete Chapter ✅

**Goal:** Author one complete, real chapter as the reference implementation for all future chapters.

**Acceptance criteria met:**
- `foundation/getting-started` has 3 published lessons: `welcome`, `first-program`, `hello-python`.
- 6 exercises (including 1 challenge), 12 quizzes with answer explanations, 11 verified Python blocks, chapter summary, task checklists, and prev/next navigation.
- No placeholder wording inside the completed chapter.
- No schema changes required in Phase 2; `CodeBlock.runnerSlot` reserved for the deferred runtime.
- `npm run lint`, `npx tsc --noEmit`, `npm run build` pass (27 prerendered pages); `assertContentIntegrity()` and prerendered HTML verified.

---

## Remaining phases

### Phase 3 — Curriculum Expansion ⛔ NOT STARTED

**Goal:** Author additional chapters one at a time using the Phase 2 reference implementation and `docs/chapter-template.md`.

**Scope:**
- Replace placeholder lesson `variables-and-data/variables/variables-intro.json` with real published content and expand the module/chapter structure per `docs/curriculum.md`.
- Continue chapter-by-chapter in beginner progression (variables & data → operators → conditions → loops → lists/tuples/dicts → strings → functions → recursion & algorithmic thinking → file I/O → debugging & error handling).
- Each chapter is approved, authored, verified, and reported **individually** before the next chapter begins.

**Acceptance criteria (per chapter):**
- Follows `docs/chapter-template.md` and the pedagogical rules in `AGENTS.md`.
- All prose in natural Bengali with standard English programming terminology; no mechanical C-to-Python translation or C-only constructs.
- All Python snippets compile and match their stated `expectedOutput`.
- Exercises use only previously taught concepts; at least one challenge problem; quizzes include answer explanations.
- Registered in `content/curriculum.json` and `lib/content/index.ts`; `assertContentIntegrity()` passes.
- `npm run lint`, `npx tsc --noEmit`, `npm run build` pass; chapter/lesson routes, examples, exercises, quizzes, prev/next navigation and responsive classes verified.
- No regressions in `foundation/getting-started` and all other previously completed lessons.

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

### Phase 5 — Practice / Quiz / Progress ⛔ NOT STARTED

**Goal:** Turn interactive practice into measurable learning.

**Scope:**
- Auto-grading for exercises and challenge evaluation using the Phase 4 runtime.
- Persist quiz attempts/scores; chapter-level completion rules.
- Full progress dashboard: per-module/chapter breakdown, streaks, badges, saved code snippets, personal notes, resume link, data reset/export.
- Practice catalog and search across lesson titles/content (the current sidebar filter is only a title substring filter).

**Acceptance criteria:**
- Grading is deterministic and clearly explains failures.
- Progress state remains local-first, validated against the manifest, and hydration-safe.
- `/progress` no longer shows the "অগ্রগতি UI — প্লেসহোল্ডার" block.
- Existing chapters remain intact; lint/typecheck/build pass.

### Phase 6 — Projects ⛔ NOT STARTED

**Goal:** Replace the placeholder project with guided real projects culminating in the Student Management System.

**Scope:**
- Implement the capstone `Student Management System` using the existing `ProjectDocument` / `ProjectMilestone` schema: data model, CRUD, validation, search/sort, persistence with `with open()`, tests/polish checklist.
- Ensure every project step uses concepts already taught in completed chapters.

**Acceptance criteria:**
- `content/projects/student-management.json` has `status: "published"` and no placeholder wording.
- All starter/snippet Python code is valid and verified.
- Project route renders milestones, checklists, and starter code correctly; lint/typecheck/build pass.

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
