# docs/content-architecture.md — Actual content schema & registry rules

> **CURRENT STATE:** This documents the schema implemented in `lib/content/types.ts` (`schemaVersion: 1`), the manifest `content/curriculum.json`, and the static registry `lib/content/index.ts`. Schema remains `schemaVersion: 1`; no schema change was required for Chapters 1–11 or the capstone content.

---

## 1. Directory & file conventions

```text
content/
├── curriculum.json                                   # CurriculumManifest
├── lessons/
│   ├── <moduleSlug>/<chapterSlug>/<lessonSlug>.json   # LessonDocument
│   └── ...
└── projects/<projectSlug>.json                        # ProjectDocument
```

- File path encodes hierarchy: `content/lessons/foundation/getting-started/welcome.json` ↔ route `/learn/foundation/getting-started/welcome`.
- All content is **JSON data**, imported statically at build time in `lib/content/index.ts` so routes remain statically prerendered under Next.js 16 Cache Components.
- Adding a lesson requires: (1) create the JSON file, (2) import + register it in `LESSONS` in `lib/content/index.ts`, (3) add a `LessonRef` in `content/curriculum.json`.
- `status: "published"` is used **only** for complete chapters/lessons. Unfinished material uses `"placeholder"` (or `"draft"`) and must never contain placeholder wording inside a published lesson.

---

## 2. Manifest — `CurriculumManifest` (`content/curriculum.json`)

```ts
export interface CurriculumManifest {
  schemaVersion: 1;
  version: string;             // currently "0.2.0"
  title: string;               // "বাংলায় Python Programming শিখি"
  tagline?: string;
  modules: ModuleMeta[];
  projects: ProjectRef[];
}

export interface ModuleMeta {
  slug: string;
  title: string;
  titleEn?: string;
  description?: string;
  order: number;
  chapters: ChapterMeta[];
}

export interface ChapterMeta {
  slug: string;
  title: string;
  description?: string;
  order: number;
  lessons: LessonRef[];
}

export interface LessonRef {
  slug: string;
  title: string;
  order: number;
  estimatedMinutes?: number;
  status?: ContentStatus;      // "placeholder" | "draft" | "published"
}

export interface ProjectRef {
  slug: string;
  title: string;
  description?: string;
  level?: string;
  status?: ContentStatus;
}

export type ContentStatus = "placeholder" | "draft" | "published";
```

**Current manifest contents (source of truth):** 11 modules, 11 chapters, 51 lessons (all `published`, Chapters 1–11), and 1 project (`student-management-system`, `published`, guided capstone). Chapter/module route slugs are manifest-defined (e.g. `operators/operators`), while some lesson JSON files remain in historical physical folders under `content/lessons/variables-and-data/<chapter>/...` and are mapped by `lib/content/index.ts`.

---

## 3. Lesson document — `LessonDocument`

```ts
export interface LessonDocument {
  schemaVersion: 1;
  slug: string;                // must match LessonRef.slug in manifest
  title: string;
  subtitle?: string;
  estimatedMinutes?: number;
  prerequisites: string[];     // rendered as "আগে যা শিখে এসেছেন" chips
  intro: ContentBlock[];       // opening paragraphs/callouts
  sections: LessonSection[];   // ordered teaching sections
  summary: string[];           // rendered by SummaryCard
  tasks: string[];             // rendered as a task checklist Exercise
  quiz: QuizData[];            // end-of-lesson quizzes (each requires type: "quiz")
  status: ContentStatus;
}

export interface LessonSection {
  id: string;                  // stable section key
  title: string;               // rendered as <h2>
  blocks: ContentBlock[];
}
```

**Reference implementation:** `content/lessons/foundation/getting-started/{welcome,first-program,hello-python}.json`.

---

## 4. Content blocks — `ContentBlock` union (9 types)

| `type` | Interface | Fields | Renderer |
|---|---|---|---|
| `paragraph` | `ParagraphBlock` | `text` | `<p dir="auto">` |
| `heading` | `HeadingBlock` | `level: 2 \| 3`, `text` | `<h2>` / `<h3>` |
| `list` | `ListBlock` | `ordered?: boolean`, `items: string[]` | `<ol>` / `<ul>` |
| `callout` | `CalloutBlock` | `variant: CalloutVariant`, `title?`, `text` | `Callout` |
| `code` | `CodeBlockData` | `language: "python" \| "text"`, `code`, `filename?`, `expectedOutput?`, `editable?` | `CodeBlock` |
| `exercise` | `ExerciseData` | `title`, `description?`, `difficulty?`, `starterCode?`, `hints?`, `checklist?` | `Exercise` |
| `quiz` | `QuizData` | `type: "quiz"`, `question`, `options`, `correctIndex`, `explanation?` | `Quiz` |
| `trace` | `StepTraceData` | `title?`, `columns: string[]`, `rows: string[][]` | `StepTrace` |
| `diagram` | `DiagramData` | `caption?`, `content` | `<figure><pre dir="ltr">` |

Supporting enums/unions:

```ts
export type CalloutVariant = "tip" | "warning" | "key-point" | "deep-dive" | "note";
export type Difficulty = "basic" | "intermediate" | "advanced";
```

**Important schema detail:** `QuizData` has a required discriminant `type: "quiz"`. This applies both to inline `quiz` blocks inside `intro`/`sections` and to `document.quiz` arrays (there is no separate quiz-item type). Use `type: "trace"` (not `"step-trace"`) for trace tables.

---

## 5. Exercises, quizzes, summaries and tasks

- **Inline exercises** appear as `exercise` blocks inside a lesson section: title, optional difficulty badge (`basic`/`intermediate`/`advanced`), editable `starterCode`, progressive `hints` (revealed one at a time), and a `checklist` of self-check items. Auto-grading/runtime execution is **not implemented** (Phase 4 dependency); the UI keeps self-check/hints only.
- **Document tasks** (`document.tasks: string[]`) are rendered at the end of the lesson as a task checklist (`Exercise title="তোমার জন্য Task 📋"`).
- **Quizzes** exist in two places: inline `quiz` blocks within sections (checked mid-lesson) and `document.quiz` (end-of-lesson). Both use the same `Quiz` component with instant feedback, `explanation`, and retry on wrong answers. Quiz progress is persisted locally (`learnpython:quiz-progress:v1`) as per-question attempts/latest/best/timestamps (no backend, no runtime auto-grading).
- **Chapter-level content** is represented through the manifest chapter metadata plus its ordered lessons; the last lesson of `foundation/getting-started` (`hello-python.json`) contains the chapter closing section and challenge exercise.

---

## 6. Project document — `ProjectDocument`

```ts
export interface ProjectMilestone {
  id: string;
  title: string;
  description?: string;
  checklist: string[];
  starterCode?: string;
}

export interface ProjectDocument {
  schemaVersion: 1;
  slug: string;              // must match ProjectRef.slug in manifest
  title: string;
  summary: string;
  objectives: string[];
  prerequisites: string[];
  milestones: ProjectMilestone[];
  status: ContentStatus;
}
```

Current `content/projects/student-management.json` is `status: "published"` and contains the guided Student Management System capstone (7 milestones, checklist-driven, starter scaffolds). It remains a project document (not a lesson chapter).

---

## 7. Registry & integrity rules (`lib/content/index.ts`)

- `LESSONS` maps `"<moduleSlug>/<chapterSlug>/<lessonSlug>"` → `LessonDocument`.
- `PROJECTS` maps `<projectSlug>` → `ProjectDocument`.
- `KNOWN_BLOCK_TYPES = new Set(["paragraph", "heading", "list", "callout", "code", "exercise", "quiz", "trace", "diagram"])`.
- `assertContentIntegrity()` runs immediately on import and throws if:
  1. any manifest lesson has no entry in `LESSONS`;
  2. `document.slug` does not equal `LessonRef.slug`;
  3. any block in `document.intro` or any `section.blocks` has an unknown `type`;
  4. any manifest project has no entry in `PROJECTS`.
- Navigation helpers use `getAllLessonLocations()` to flatten `getModules()` → `getChapters()` → ordered lessons, giving deterministic `previous` and `next` links across chapter/module boundaries.

---

## 8. Learner state (separate from static content)

Learner state is **not** stored in `content/` JSON documents. Local browser stores (versioned) are used:
- `learnpython:progress:v1` (lesson completion)
- `learnpython:quiz-progress:v1` (quiz attempts)
- `learnpython:notes:v1` (notes)
- `learnpython:snippets:v1` (saved snippets)
- `learnpython:activity:v1` (lesson-completion activity for streaks)

Export/import (`lib/progress/transfer.ts`) backs up/restores these learner-state stores (v2 current, accepts v1).

## 9. Content authoring rules

1. Keep all educational prose in JSON, not in React/TSX.
2. Write natural Bengali prose; keep standard English programming terms in English.
3. Every Python `code` and `starterCode` must be syntactically valid and match `expectedOutput` when present.
4. `language: "text"` is for terminal commands and error-message examples (non-Python).
5. Every exercise must be solvable using concepts already taught in earlier lessons/chapters; include `hints` for selected exercises and at least one challenge per chapter.
6. Do not place placeholder text in `status: "published"` lessons; keep unfinished items at `status: "placeholder"`.
7. Follow `docs/chapter-template.md` for every new chapter.
8. Only extend `lib/content/types.ts` when genuinely necessary; keep `schemaVersion: 1` and backwards compatibility with all existing JSON documents.
