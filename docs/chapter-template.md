# docs/chapter-template.md — Standard structure for completed chapters

> **Status:** Derived from the verified reference implementation `content/lessons/foundation/getting-started/` (Phase 2). Every future chapter in Phase 3+ must follow this template. Do not add a new page component per chapter — all chapters render through the existing generic routes and `BlockRenderer`.

---

## 1. Required chapter ingredients

Every completed chapter must include:

1. **Chapter introduction** — in the first lesson's `intro`, with a familiar everyday hook and a clear statement of what the chapter covers and where it leads.
2. **Learning objectives** — an early numbered `list` of concrete "এই অধ্যায় শেষে আপনি …" outcomes, plus a `callout` (`tip`) on how to study.
3. **Beginner-friendly explanations** — ordered `sections`, small concepts before larger ones, terminology defined before heavy use, **WHY** explained alongside **WHAT**.
4. **Multiple Python examples** — small runnable `code` blocks with `filename`, `language: "python"`, and `expectedOutput` where appropriate; verified by actually running them.
5. **Detailed example explanations** — prose after each example plus `trace` blocks (columns + rows) for line-by-line or step-by-step walkthroughs, and `diagram` blocks where a visual flow helps.
6. **Common mistakes** — a dedicated section of typical beginner errors, how to read error messages, and concrete fixes; reinforce with `callout` (`warning` / `note`) blocks.
7. **Practice problems** — `exercise` blocks with `title`, `description`, `difficulty`, `starterCode`, `hints` (for selected exercises) and `checklist`; exercises must only use concepts already taught.
8. **At least one challenge problem** — an `intermediate` (or appropriately harder) `exercise` that combines the chapter's concepts without introducing untaught ones.
9. **Quiz questions with answer explanations** — inline `quiz` blocks for quick checks plus end-of-lesson `document.quiz` items; every item must include `explanation`.
10. **Chapter summary** — `document.summary` bullets recapping the essential takeaways.
11. **Task checklist** — `document.tasks` for hands-on homework.
12. **Navigation to the next lesson/chapter** — handled automatically by `LessonNav` via the manifest order; the final lesson should include a short "এরপর কী" section pointing to the next topic (authored as content, not a hardcoded link).

---

## 2. File layout & registration

```text
content/lessons/<moduleSlug>/<chapterSlug>/<lessonSlug>.json
```

For each lesson document:

- `schemaVersion: 1`, `slug` matching the file name and `LessonRef.slug` in `content/curriculum.json`.
- `status: "published"` only when every required ingredient is complete and verified.
- Register via a static import and `LESSONS` entry in `lib/content/index.ts`; add `LessonRef` entries in order to `content/curriculum.json`.

---

## 3. Standard lesson JSON skeleton

```json
{
  "schemaVersion": 1,
  "slug": "lesson-slug",
  "title": "পাঠ N · …",
  "subtitle": "…",
  "estimatedMinutes": 20,
  "prerequisites": ["পাঠ ১ · …"],
  "intro": [
    { "type": "paragraph", "text": "…" },
    { "type": "callout", "variant": "key-point", "title": "…", "text": "…" }
  ],
  "sections": [
    {
      "id": "learning-objectives",
      "title": "এই অধ্যায়ে যা শিখবেন",
      "blocks": [
        { "type": "list", "ordered": true, "items": ["…"] }
      ]
    },
    {
      "id": "concept-one",
      "title": "…",
      "blocks": [
        { "type": "paragraph", "text": "…" },
        {
          "type": "code",
          "language": "python",
          "filename": "example.py",
          "code": "print(\"…\")",
          "expectedOutput": "…"
        },
        { "type": "paragraph", "text": "ধাপে ধাপে ব্যাখ্যা …" },
        {
          "type": "trace",
          "title": "…",
          "columns": ["ধাপ", "কী ঘটবে"],
          "rows": [["১", "…"]]
        },
        { "type": "callout", "variant": "warning", "title": "সাধারণ ভুল", "text": "…" }
      ]
    },
    {
      "id": "practice",
      "title": "নিজে হাতে লিখুন: অনুশীলন",
      "blocks": [
        {
          "type": "exercise",
          "title": "অনুশীলন ১ · …",
          "description": "…",
          "difficulty": "basic",
          "starterCode": "# …",
          "hints": ["…"],
          "checklist": ["…"]
        },
        {
          "type": "exercise",
          "title": "চ্যালেঞ্জ · …",
          "description": "…",
          "difficulty": "intermediate",
          "starterCode": "# …",
          "hints": ["…"],
          "checklist": ["…"]
        }
      ]
    },
    {
      "id": "check-yourself",
      "title": "নিজেকে পরীক্ষা করুন",
      "blocks": [
        {
          "type": "quiz",
          "question": "…",
          "options": ["…"],
          "correctIndex": 0,
          "explanation": "…"
        }
      ]
    }
  ],
  "summary": ["…"],
  "tasks": ["…"],
  "quiz": [
    {
      "type": "quiz",
      "question": "…",
      "options": ["…"],
      "correctIndex": 0,
      "explanation": "…"
    }
  ],
  "status": "published"
}
```

> Refer to `docs/content-architecture.md` for the complete block type table and field rules. Use `"type": "trace"` (not `"step-trace"`); `QuizData` always requires `"type": "quiz"`.

---

## 4. Style rules for Bengali educational prose

- Natural, friendly Bengali; avoid literal word-for-word translation from C or English.
- Retain standard English programming terms (`statement`, `string`, `function`, `argument`, `interpreter`, `variable`, `output`, `list`, `dict`) instead of inventing awkward Bengali replacements.
- Define a new term before using it repeatedly; explain **WHY** a construct exists, not only its syntax.
- Use `callout` variants purposefully: `tip` (shortcut/advice), `warning` (common mistake), `key-point` (must-remember), `deep-dive` (extra depth), `note` (clarification).
- No C-only constructs (`#include`, `main()`, semicolons, `printf`, `scanf`, pointers, manual memory management, `typedef`, `enum`, `union`, preprocessor). Use Python idioms (`print()`, `input()`, comments, lists, dicts, `with open()`).
- Never hint at or require future-chapter concepts in an exercise.

---

## 5. Verification checklist per chapter

Before declaring a chapter complete:

1. Run from repository root: `npm run lint`, `npx tsc --noEmit`, `npm run build`.
2. Compile every Python snippet and confirm it produces its stated `expectedOutput`.
3. Confirm `assertContentIntegrity()` passes (manifest ↔ registry ↔ slug matching ↔ known block types).
4. Verify chapter route, all lesson routes, examples, exercises, hints, quizzes, traces/diagrams, prev/next navigation, and responsive classes in prerendered HTML or the running app.
5. Confirm no placeholder wording remains anywhere in the chapter's published lessons.
6. Confirm every previously completed chapter (starting with `foundation/getting-started`) still builds and renders.
7. Report what changed, then **stop at the phase/chapter boundary** and wait for explicit approval.
