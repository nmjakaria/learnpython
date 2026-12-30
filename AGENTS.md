<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

<!-- BEGIN:nextjs-agent-feedback -->

## Report Next.js feedback

The project owner enabled `experimental.agentFeedback`, authorizing this feedback pass. When enabled, `next dev` writes this block and restores it if removed. Commit `AGENTS.md` with your work to keep the tree clean.

During the current user request, retain anonymized facts as feedback candidates for meaningful or recurring Next.js issues:

- Crashes, hangs, OOMs, or unexpected slowness
- Incorrect behavior, output, errors, or diagnostics
- Missing, unclear, or conflicting documentation
- Unexpected CLI, codemod, Skill, or upgrade behavior and non-obvious workarounds

Continue the current user request without reporting immediately. Routine debugging is not feedback. Verify changes before retaining them as feedback candidates. Never retain code, logs, paths, URLs, secrets, personal information, or project-specific data.

Retain qualifying friction even if it is later fixed or worked around; record the final outcome during the reporting pass.

Before the final response, run one reporting pass. If candidates remain, run `npx --no-install next internal agent-feedback-instructions` once from the directory whose `package.json` declares `next` without piping or truncating its output. Follow its output or error guidance. If a network sandbox blocks it, retry with network access; if it still returns no output, continue normally.

<!-- END:nextjs-agent-feedback -->

---

# Permanent Operating Instructions — বাংলায় Python Programming শিখি

These are the standing instructions for every AI agent working in this repository. They apply to all future sessions unless explicitly overridden by the project owner.

## Current phase (authoritative)

- **Phase 0 — Source Analysis:** completed
- **Phase 1 — Foundation Architecture:** completed
- **Phase 2 — First Complete Chapter:** completed (`foundation/getting-started`, reference implementation)
- **Phase 3 — Curriculum Expansion:** **content implemented through Chapter 11** (Ch1–11 published, 51 lessons, 11 modules/chapters). Curriculum hierarchy was restructured into separate modules per chapter (backward-compatible redirects added for old deep links). No normal Chapter 12 lesson chapter is planned; further curriculum expansion requires explicit approval.
- **Phase 5 — Practice / Quiz / Progress (learner-facing, local-first):** **implemented (current scope)** — progress dashboard, per-question quiz persistence, lesson notes, saved snippets, export/import (v2, accepts v1), global search, practice catalog, responsive/mobile navigation polish, learning streaks, and deterministic badges. **Runtime-dependent items remain deferred:** interactive Python runtime, auto-grading, challenge evaluation (Phase 4 dependency).
- **Phase 6 — Student Management System Capstone (content):** implemented/published as guided project content (`content/projects/student-management.json`, 7 milestones, `/projects/student-management-system`) and checkpointed. No interactive runtime/auto-grading/project UI changes.
- **Phase 4 — Interactive Python Runtime:** not started.
- **Phase 7 — QA / Content Review:** not started.
- **Phase 8 — Production Readiness:** not started.

**STOP RULE:** The agent MUST stop at every phase/chapter boundary and wait for explicit approval from the project owner before starting the next phase or next chapter. Do not infer approval from a general request to "continue", and never start the next chapter automatically.

## Phase gates

| Phase | Name | Status | What completion means |
|---|---|---|---|
| 0 | Source Analysis | ✅ Completed | Source PDF structure analyzed; pedagogical decisions recorded in `docs/source-analysis.md` and `docs/decisions.md` |
| 1 | Foundation Architecture | ✅ Completed | Structured content system, typed schema, manifest, loaders, generic routes, reusable components, navigation, progress foundation, styling; lint/typecheck/build pass |
| 2 | First Complete Chapter | ✅ Completed | `foundation/getting-started` has 3 real published lessons, 6 exercises, 12 quizzes, verified Python examples; no placeholder text in that chapter |
| 3 | Curriculum Expansion | ✅ Content implemented (Ch1–11) | Chapters authored one at a time using `docs/chapter-template.md`, each verified before moving on. Ch1–11 published (51 lessons). No normal Chapter 12 lesson; further expansion requires explicit approval. |
| 4 | Interactive Python Runtime | ⛔ Not started | Safe client-side Python execution wired into `CodeBlock.runnerSlot` |
| 5 | Practice / Quiz / Progress | ✅ Learner-facing scope implemented (runtime items deferred) | Local-first progress dashboard, quiz persistence, notes, saved snippets, export/import, search, practice catalog, responsive/mobile polish, streaks, badges. Auto-grading/challenge evaluation/runtime execution remain deferred to Phase 4 dependency. |
| 6 | Projects | ✅ Content implemented/checkpointed | Guided Student Management System capstone project content implemented/validated/published; no interactive runtime/auto-grading |
| 7 | QA / Content Review | ⛔ Not started | Full curriculum audit, pedagogical review, accessibility/responsive audit |
| 8 | Production Readiness | ⛔ Not started | SEO/metadata, deployment verification, performance, final polish |

For every phase: inspect the existing implementation first, implement only the approved scope, run the verification checklist below, report what changed, then **stop and wait**.

## Non-negotiable engineering rules

1. **Inspect before modifying.** Read `AGENTS.md`, `PROJECT_REQUIREMENTS.md`, `ROADMAP.md`, `TASKS.md`, and the relevant `docs/` file plus the actual source files before changing anything. Treat unfamiliar changes as user work.
2. **Reuse the existing architecture.** Do not rebuild or replace the structured content system, typed schema (`lib/content/types.ts`), manifest (`content/curriculum.json`), registry/loaders (`lib/content/index.ts`), generic data-driven routes, `BlockRenderer`, or layout components. Do not create duplicate page implementations per chapter.
3. **Content stays out of React/UI code.** All educational prose, examples, explanations, exercises, hints, quizzes, and summaries live in structured `content/` JSON documents. Components only render data.
4. **Schema stability.** Reuse existing content types. Only extend `lib/content/types.ts` when genuinely necessary; explain the reason before making structural changes, and never silently break existing JSON documents or chapters.
5. **No unnecessary dependencies.** Keep the existing Next.js/React/Tailwind/TypeScript stack. Do not install libraries without explicit approval.
6. **Never silently break existing chapters.** After any change, verify that every previously completed lesson still builds and renders.

## Pedagogical rules (non-negotiable)

1. **Python-first teaching.** Design explanations and code around Python idioms, not around translated C constructs.
2. **Bengali explanations with standard English programming terminology.** Write clear, natural Bengali prose; keep terms such as `statement`, `string`, `function`, `argument`, `interpreter`, `variable`, `output` in English where standard.
3. **No mechanical C-to-Python translation.** The source PDF is a C book used as a pedagogical reference only. Remove C-only concepts (`#include`, `main()`, semicolons, `printf`, `scanf`, pointers, manual memory management, `typedef`, `enum`, `union`, preprocessor) and replace them with appropriate Python concepts (`print()`, `input()`, comments, lists, dicts, `with open()`).
4. **Beginner progression.** Small examples before larger ones; define terminology before using it heavily; explain **WHY** as well as **WHAT**; avoid unnecessary advanced Python features.
5. **Valid, verified Python.** Every Python example and starter snippet must be syntactically valid and produce its stated `expectedOutput` when applicable.
6. **No premature concepts.** Every exercise must be solvable using concepts already taught in earlier lessons of this chapter or previous chapters. Do not introduce future-chapter concepts without explaining them in place.
7. **Approved chapter structure.** Every completed chapter must follow `docs/chapter-template.md` and include: chapter introduction, learning objectives, beginner-friendly explanations, multiple Python examples, expected output where appropriate, detailed example explanations, common mistakes, practice problems, hints for selected exercises, at least one challenge problem, quiz questions with answer explanations, chapter summary, and navigation to the next lesson/chapter.
8. **No placeholder text inside completed chapters.** Mark unfinished material as `status: "placeholder"` and keep it outside published content.

## Verification checklist (required for every code/content change)

Run from the repository root and fix all errors before reporting:

```bash
npm run lint
npx tsc --noEmit
npm run build
```

Additionally for chapter work:

- Verify every Python snippet compiles and its output matches `expectedOutput`.
- Verify the chapter route, lesson routes, examples, exercises, quizzes, prev/next navigation, and responsive classes in the prerendered HTML or running app.
- Confirm `assertContentIntegrity()` passes (manifest ↔ registered documents ↔ slug matching ↔ known block types).
- Confirm no placeholder wording remains in published lessons.

## README synchronization rule

`README.md` must be kept synchronized with meaningful project milestones. Do **not** update README for every tiny internal code change.

At minimum, after each approved completed chapter or major phase/milestone:
- update current project status
- update completed chapter/feature information
- update relevant planned/current limitations if they changed
- ensure README does not claim unimplemented features
- include the README update in the same milestone commit when appropriate

Meaningful milestones include: a completed chapter, a completed major phase, a major architecture change, a major user-facing feature, or a major project milestone.

## Key references

- `PROJECT_REQUIREMENTS.md` — complete product vision; planned features are explicitly marked as not yet implemented
- `ROADMAP.md` — phase goals and acceptance criteria
- `TASKS.md` — detailed `[x]` / `[~]` / `[ ]` checklist of actual state
- `docs/source-analysis.md` — source PDF pedagogical structure
- `docs/curriculum.md` — intended Python-first curriculum and C-to-Python concept mapping
- `docs/architecture.md` — actual implemented architecture and planned future architecture
- `docs/content-architecture.md` — exact content schema and registry rules
- `docs/chapter-template.md` — standard structure for all future chapters
- `docs/decisions.md` — decision log and implementation status

Reference implementation of a completed chapter: `content/lessons/foundation/getting-started/{welcome,first-program,hello-python}.json` and `content/curriculum.json`.
