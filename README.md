# বাংলায় Python Programming শিখি (Learn Python)

A Bengali-language, beginner-friendly Python learning platform built with Next.js. The project teaches Python progressively through clear explanations, runnable code examples, practice exercises, quizzes, and chapter-by-chapter navigation.

> **Source note:** The curriculum is inspired by the pedagogical progression of the Bengali C programming book `source/বাংলায়_C_Programming_শিখি_by_Md_Shahriar_Alam.pdf` (Md. Shahriar Alam, CPS Academy, 2026). The book is used as a **pedagogical reference only** — this project does **not** mechanically translate C lessons into Python. Concepts are redesigned around Python idioms and beginner-friendly Python-first teaching.

## Current status

| Milestone | Status |
|---|---|
| Phase 0 — Source Analysis | ✅ Completed |
| Phase 1 — Foundation Architecture | ✅ Completed |
| Phase 2 — First Complete Chapter | ✅ Completed |
| Phase 3 — Curriculum Expansion | 🚧 In progress |
| Chapter 1 — শুরুর পথ (`foundation/getting-started`) | ✅ Complete |
| Chapter 2 — ভ্যারিয়েবল ও ডেটা (`variables-and-data/variables`) | ✅ Complete |
| Chapter 3 — অপারেটর (`operators/operators`) | ✅ Complete |
| Chapter 4 — শর্ত (Conditions) (`conditions/conditions`) | ✅ Complete |
| Chapter 5 — লুপ (Loops) (`loops/loops`) | ✅ Complete |
| Chapter 6 — কালেকশন (Collections) (`collections/collections`) | ✅ Complete |
| Chapter 7 — স্ট্রিং (Strings) (`strings/strings`) | ✅ Complete |
| Chapter 8 — ফাংশন (Functions) (`functions/functions`) | ✅ Complete |
| Chapter 9 — রিকার্সন ও সমস্যা সমাধান (Recursion & Problem Solving) (`recursion/recursion`) | ✅ Complete |
| Chapter 10 — ফাইল ও ডেটা সংরক্ষণ (Files & Data Persistence) (`files/files`) | ✅ Complete |
| Chapter 11 — ত্রুটি ও ডিবাগিং (Errors & Debugging) (`debugging/debugging`) | ✅ Complete |
| Final capstone project — Student Management System (`/projects/student-management-system`) | ✅ Guided project content complete (7 milestones) |

**Current learning content:** 11 completed chapters, 51 published lessons, 186 exercises (including challenges), 203 quizzes with explanations, and 285 Python code blocks (249 runnable examples verified by output + 36 static error/behavior demonstrations, plus verified starter snippets). The final guided capstone project (Student Management System) is implemented as project content with 7 milestones and validated starter scaffolds. Chapter 1 is the golden/reference chapter for future content quality and structure. Curriculum hierarchy has been corrected so Chapters 2–11 are separate pedagogical modules (one module per chapter) while preserving Chapter 1–10 lesson content and backward-compatible old deep-link redirects.

**Current platform state (implemented):** local-first progress dashboard (lesson completion, module/chapter breakdown, resume/continue), quiz progress persistence, lesson notes, saved code snippets, progress export/import (JSON backup/restore, v2 with v1 import compatibility), global search, practice/exercise catalog, learning streaks and deterministic badges, responsive/mobile navigation polish, and Bengali punctuation cleanup in affected Chapter 10 content.

**Not implemented yet (runtime-dependent/future):** interactive browser Python execution, stdin/runtime evaluation, auto-grading/challenge evaluation, and any Phase 4+ runtime features. Additional curriculum beyond the current Chapter 1–11 + capstone scope requires explicit approval.

## Implemented chapters

| Chapter | Module | Lessons | What it covers | Status |
|---|---|---:|---|---|
| অধ্যায় ১ · শুরুর পথ | মডিউল ১ · ভিত্তি (Foundation) | 3 | Programming কী/কেন, Python কেন, setup/`python --version`/`.py` run, `print()`, string, comment, common beginner mistakes | ✅ Published |
| অধ্যায় ২ · ভ্যারিয়েবল ও ডেটা | মডিউল ২ · ভ্যারিয়েবল ও ডেটা (Variables & Data) | 5 | Variable, assignment, naming rules, `int`/`float`/`str`/`bool`, `type()`, `input()`, type conversion, basic arithmetic, common mistakes, integrated practice | ✅ Published |
| অধ্যায় ৩ · অপারেটর | মডিউল ৩ · অপারেটর (Operators) | 4 | Arithmetic (`//`, `%`, `**`), comparison (`==`, `!=`, `>`, `<`, `>=`, `<=`), logical (`and`, `or`, `not`), assignment (`+=` etc.), precedence, expression reading | ✅ Published |
| অধ্যায় ৪ · শর্ত (Conditions) | মডিউল ৪ · শর্ত (Conditions) | 4 | `if`, `else`, `elif`, indentation/code blocks, condition tracing, `and`/`or`/`not` in decisions, simple nested conditions, common mistakes | ✅ Published |
| অধ্যায় ৫ · লুপ (Loops) | মডিউল ৫ · লুপ (Loops) | 5 | `while`, `for`, `range()`, loop tracing, `break`, `continue`, simple nested loops, counting/accumulator patterns, common loop mistakes | ✅ Published |
| অধ্যায় ৬ · কালেকশন (Collections) | মডিউল ৬ · কালেকশন (Collections) | 5 | List indexing/slicing, list mutation methods (`append`, `insert`, `remove`, `pop`), tuples & sets, dictionaries (`key: value`, `in`, `items()`), choosing the right collection, integrated practice | ✅ Published |
| অধ্যায় ৭ · স্ট্রিং (Strings) | মডিউল ৭ · স্ট্রিং (Strings) | 5 | String creation, indexing/negative indexing, slicing, concatenation/repetition, f-strings and `input()`, string methods (`lower`, `upper`, `strip`, `replace`, `split`, `join`, `startswith`, `endswith`), searching/checking/parsing, immutability, common mistakes, integrated practice | ✅ Published |
| অধ্যায় ৮ · ফাংশন (Functions) | মডিউল ৮ · ফাংশন (Functions) | 5 | Function definition vs call, parameters & arguments, positional and default parameters, `return` vs `print()`, early return, local scope, avoiding global reliance and clean function design, integrated practice | ✅ Published |
| অধ্যায় ৯ · রিকার্সন ও সমস্যা সমাধান (Recursion & Problem Solving) | মডিউল ৯ · রিকার্সন ও সমস্যা সমাধান (Recursion & Problem Solving) | 5 | Recursion basics (base case & recursive case), call stack & recursion tracing, recursive thinking, common recursion mistakes, recursion vs iteration and gentle memoization, integrated practice with nested folder-tree report | ✅ Published |
| অধ্যায় ১০ · ফাইল ও ডেটা সংরক্ষণ (Files & Data Persistence) | মডিউল ১০ · ফাইল ও এরর (Files & Errors) | 5 | `with open()`, read/write/append, line processing, CSV-like parsing, JSON save/load (`json.dump`/`json.load`), missing file handling with `FileNotFoundError` default, integrated Student Records persistence challenge | ✅ Published |
| অধ্যায় ১১ · ত্রুটি ও ডিবাগিং (Errors & Debugging) | মডিউল ১১ · ত্রুটি ও ডিবাগিং (Errors & Debugging) | 5 | Traceback পড়া, common runtime errors (`NameError`, `TypeError`, `ValueError`, `IndexError`, `KeyError`, `FileNotFoundError`, `ZeroDivisionError`), `try/except`, নিরাপদ input validation, debugging অভ্যাস, নিরাপদ Student Records challenge | ✅ Published |

## What the platform includes today

- **Structured curriculum UI:** home, curriculum, module/chapter/lesson routes, project page, progress page, global search (`/search`), and practice/exercise catalog (`/practice`).
- **Data-driven lesson rendering:** lesson content lives in JSON and renders through reusable components (no per-chapter React page).
- **Learning blocks:** paragraphs, headings, lists, callouts, code blocks, step traces, diagrams, exercises, quizzes, summaries, and task checklists.
- **Code presentation:** syntax-friendly code blocks with copy, line numbers, expected output, editable/reset UI, and saved-snippet support. (A real Python runtime is not wired yet; `runnerSlot` is reserved for a later phase.)
- **Local-first learner progress:** lesson completion, module/chapter progress breakdown, resume/continue, per-question quiz progress persistence, lesson notes, saved snippets, learning streaks, deterministic badges, and JSON export/import (backup/restore, v1 import compatibility) — all stored locally in the browser.
- **Search and practice:** registry-derived global content search and a practice catalog derived from existing exercise blocks (no duplicate content source).
- **Responsive Bengali-first UX:** Bengali explanations with standard English programming terminology (`variable`, `string`, `function`, `input`, `output`, etc.), Noto Serif Bengali for normal text, Geist Mono for code, and mobile/desktop navigation support.

## Technology stack

Based on the current implementation (`package.json` / app code):

- **Next.js** 16.5.3 (App Router)
- **React** 19.3.1 / React DOM 19.3.1
- **TypeScript** 5 (strict)
- **Tailwind CSS** 4.3.3 (via `@tailwindcss/turbopack`)
- **ESLint** 10 + `eslint-config-next` 16.5.3
- **Content system:** structured JSON (`content/curriculum.json` + lesson/project JSON documents) with a typed schema and static registry

## Project structure

```text
app/                    # Next.js App Router pages/routes
components/             # Reusable UI, layout, content, and progress components
content/                # Curriculum manifest and lesson/project JSON content
  curriculum.json       # Module/chapter/lesson manifest
  lessons/              # Lesson JSON documents by module/chapter
  projects/             # Project JSON documents
docs/                   # Project documentation and decisions
lib/                    # Content loaders/types, progress store, utilities
public/                 # Static assets
source/                 # Source reference PDF (pedagogical reference)
```

Key content/rendering pieces:

- `lib/content/types.ts` — content schema/types
- `lib/content/index.ts` — content registry/loaders and integrity checks
- `components/content/block-renderer.tsx` — renders structured lesson blocks
- `docs/chapter-template.md` — standard template for future chapters

## Running locally

### Prerequisites

- Node.js (a recent LTS version recommended)
- npm

### Install

```bash
npm install
```

### Start development server

```bash
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000).

### Lint

```bash
npm run lint
```

### Type check

```bash
npx tsc --noEmit
```

### Production build

```bash
npm run build
```

### Start production server

```bash
npm run start
```

## Documentation

- [AGENTS.md](./AGENTS.md) — permanent operating instructions for agents/contributors
- [PROJECT_REQUIREMENTS.md](./PROJECT_REQUIREMENTS.md) — product vision and requirements
- [ROADMAP.md](./ROADMAP.md) — phase roadmap and acceptance criteria
- [TASKS.md](./TASKS.md) — detailed task/status checklist
- [docs/source-analysis.md](./docs/source-analysis.md) — source PDF analysis
- [docs/curriculum.md](./docs/curriculum.md) — intended Python-first curriculum
- [docs/architecture.md](./docs/architecture.md) — architecture (current + planned)
- [docs/content-architecture.md](./docs/content-architecture.md) — content schema and registry rules
- [docs/chapter-template.md](./docs/chapter-template.md) — chapter authoring template
- [docs/decisions.md](./docs/decisions.md) — decision log

## Planned / not yet implemented

These are planned directions, not current features:

- Interactive browser Python execution (safe sandbox/WASM) and stdin support
- Auto-grading for exercises/challenges and runtime-based challenge evaluation
- Cloud sync/authentication/multi-device account features (current learner state is local-first only)
- Additional curriculum/advanced content beyond the current Chapter 1–11 + capstone scope (only with explicit approval)
- Full QA/content audit and production-readiness hardening

## Development philosophy

- **Python-first:** teach Python idioms, not C syntax translated line-by-line.
- **Bengali + standard terminology:** natural Bengali explanations with standard English programming terms.
- **Progressive learning:** small concepts first, with clear prerequisites and no premature advanced topics.
- **Practice-oriented:** every chapter includes examples, exercises, quizzes, and a challenge.
- **Content separated from UI:** educational content lives in structured JSON; UI components render data.
- **Verify before moving on:** chapters are added incrementally and verified (lint, typecheck, build, Python output checks).

## License / source

No project license file is currently defined in this repository. The referenced Bengali C book is an external source used for pedagogical inspiration only; this repository does not claim ownership of that book.
