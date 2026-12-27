# docs/source-analysis.md — Source PDF pedagogical analysis

> **Phase 0 — Completed.** This document records the actual analysis of the source PDF and how it informs the Python-first curriculum. The source book is a **pedagogical reference**, not a text to translate.

---

## 1. Source document

| Field | Value |
|---|---|
| File | `source/বাংলায়_C_Programming_শিখি_by_Md_Shahriar_Alam.pdf` |
| Title | বাংলায় C Programming শিখি — একটি Complete C Programming গাইড |
| Author / Publisher | Md Shahriar Alam · CPS Academy, Chittagong, Bangladesh |
| Edition | প্রথম সংস্করণ — ২০২৬ |
| Length | 1044 PDF pages (front matter + 15 chapters) |
| Language | Bengali explanations with English programming terminology |

### Front matter (PDF pages 1–13)

- Cover (p2), copyright (p3), dedication (p4), preface (p5–6), acknowledgments (p7–8), **How to Use This Book** (p9), **Table of Contents** (p10–13).
- "How to Use This Book" recommends: sequential reading (Chapter 1 → 15), typing and running every example, solving end-of-chapter practice problems, and revisiting earlier chapters when stuck.
- Pedagogical symbols used throughout the book: `★ Tip / Idea`, `▲ Warning`, `✎ Exercise`, `▶ Example / Code`, `◆ Deep Dive`, `● Key Point`. These directly inspired the `CalloutVariant` set (`tip`, `warning`, `key-point`, `deep-dive`, `note`) and the `Exercise` component in the current platform.

---

## 2. Actual chapter structure of the source PDF

Printed book page numbers are from the TOC (PDF page ≈ printed page + 13–14).

| # | Chapter (printed p.) | Sections (printed p.) |
|---|---|---|
| ₀₁ | Foundation (1) | ১.১ Programming কী, কন (2); ২ Setup — Computer প্রস্তুত কর (10); ৩ Hello World Program (18) |
| ₀₂ | Variables & Data Types (28) | Variable & Data Types (29); Variable Deep Dive (42); scanf — User Input (55); Type Casting (68) |
| ₀₃ | Operators (81) | Arithmetic (82); Assignment (106); Relational (130); Logical (154); Bitwise (178); Bit Shifting (202) |
| ₀₄ | Conditions (226) | Conditional Statements / if-else (227); Practice Problems (249); switch-case (271) |
| ₀₅ | Loops (293) | while (294); for (318); do-while (342); Loop Practice Problems (366) |
| ₀₆ | Arrays (391) | Deep Dive in Data Types (392); Arrays — Introduction (414); Array Practice Problems (436); Multi-Dimensional Arrays (458); 2D Array Practice (480) |
| ₀₇ | Strings (506) | Strings — Introduction (507); Multi-Dimensional Strings (526); 2D String Practice (545); String Practice Problems (564) |
| ₀₈ | Functions (584) | Functions — Introduction (585); Function Practice Problems (603); Stack Memory (621) |
| ₀₉ | Recursion & DP (640) | Recursion — Introduction (641); Tail vs Head Recursion (648); Recursive Thinking (655); Backtracking (662); Recursive Decomposition: Factorial (669); Fibonacci (676); Fibonacci — Repetition Problem (683); Memoization & DP (690) |
| ₁₀ | Pointers (701) | Pointer Basics (702); Pointer & Functions (717); Memory Management (732); Advanced Pointers (747); Pointer Practice (762) |
| ₁₁ | Structures, typedef, enum, union (777) | struct — Introduction (778); struct — Advanced (789); struct & Pointer (800); typedef (811); enum (822); union (833) |
| ₁₂ | File I/O (847) | File I/O — Basics (848); File I/O — Practice (861) |
| ₁₃ | Preprocessor (874) | Preprocessor Directives (875) |
| ₁₄ | Debugging & Common Pitfalls (889) | Debugging Techniques & Pitfalls (890) |
| ₁₅ | Final Project (903) | Project Design & Architecture (904); CRUD Operations (918); File I/O Integration (932); Polish & Complete (946) |

---

## 3. Detailed look at Chapter 1 (Foundation)

The first chapter (PDF pp. 14–41) is the basis for the completed platform chapter `foundation/getting-started`:

- **শুরুর কথা:** opens with everyday examples (Facebook Like counter, ATM PIN, Google search) to answer "why programming?" — reused directly in `welcome.json` with the same familiar framing.
- **১.১ Programming কী, কন:** "কম্পিউটার আসলে কতটা বোকা" (computer understands only 0 and 1 / Binary), programming language as translator, compiler analogy, kitchen-tools analogy for why many languages exist, history of C (1972, Dennis Ritchie, Bell Labs), and motivation for starting with C.
- **১.২ Setup — Computer প্রস্তুত কর:** editor/compiler/terminal setup (Dev C++, VS Code + GCC / Xcode Command Line Tools), PATH, step-by-step installation and first compile/run.
- **১.৩ Hello World Program:** `#include <stdio.h>`, `main()`, `printf()`, semicolons, `\n`, `\t`, `return 0;`, reading compiler errors, common mistakes, summary, and "তোমার জন্য Task 📋" homework.

**Python-first transformation applied in Phase 2:** the three pedagogical moments are preserved (what/why programming → environment setup → first program), while every C-only detail is removed and replaced with Python equivalents: Compiler → **Interpreter**, `#include`/`main()`/`printf();`/`return 0;` → `print()`, GCC/MinGW setup → `python --version`, `Add Python to PATH`, `.py` files, `python hello.py`, and REPL note; `\n` escape → multiple `print()` calls and `sep`/`end` concepts when taught; comments → `#`.

---

## 4. Pedagogical strengths of the source to retain

1. **Bengali-first explanation with English technical terms.** The book explains concepts in natural Bengali while keeping terms such as `Compiler`, `Binary`, `Syntax`, `Function`, `Array` in English — exactly the language policy of this platform.
2. **Story-based openings.** Everyday analogies (Facebook Like, kitchen tools, bicycle → motorcycle) lower the entry barrier.
3. **Sequential dependency.** Each chapter builds explicitly on the previous one; no skipped prerequisites.
4. **Small-to-large examples.** One-line programs grow into complete examples with line-by-line explanation.
5. **Error literacy.** The book treats compiler error messages as learning material, not failure — retained as "সাধারণ ভুল ও সমাধান" sections and `callout` warnings.
6. **Explicit practice and tasks.** Every unit ends with exercises/homework and a summary — retained as `exercise` blocks, `document.tasks`, `document.summary`, and `document.quiz`.
7. **Visual/callout hierarchy.** Tip, Warning, Key Point, Deep Dive, Exercise markers map cleanly to structured `callout` variants.

---

## 5. What must NOT be copied into a Python course

| Source element | Reason to exclude / redesign |
|---|---|
| `#include <stdio.h>`, preprocessor directives | No equivalent needed in Python; `print()`/`input()` are built-ins |
| `int main()`, `return 0;`, curly-brace program skeleton | Python executes top-level statements; no mandatory entry function |
| Semicolons, format specifiers (`%d`, `%lf`, `%lld`) | Not Python syntax; use `input()`, f-strings/`,` in `print()` when taught |
| `printf`, `scanf`, `getchar` | Replaced by `print()` and `input()` |
| Pointers, address-of/dereference, manual memory management | Not part of beginner Python; Python manages memory and uses references |
| `sizeof`, `malloc`/`free`, stack memory internals | Python abstraction hides these; teach lists/dicts and mutability where relevant |
| `typedef`, `enum`, `union`, `struct` | Replaced by Python classes/dicts/dataclass-like idioms later, or omitted |
| Array size declarations and fixed-size buffers | Replaced by dynamic `list` |
| Character arrays / null terminators | Replaced by `str` |
| C-style `switch-case` fallthrough | Replaced by `if/elif/else` and dict dispatch where idiomatic |
| Bitwise/bit-shifting deep dive | Deferred or optional; not needed for beginner progression |
| `for (int i = 0; i < n; i++)` | Replaced by `for ... in range()` and iteration over sequences |
| Compile-then-run workflow | Replaced by Interpreter / `.py` execution and (planned) in-browser runner |

---

## 6. How the analysis drives the current implementation

- **Phase 0** produced the 14-point pedagogical analysis and decided Python-first teaching, Bengali explanations, and structured JSON content.
- **Phase 1** encoded the book's hierarchy as `ModuleMeta → ChapterMeta → LessonRef → LessonDocument → sections/blocks`, with callout variants matching the book's symbols, plus `exercise`, `quiz`, `trace`, `diagram` and `code` blocks.
- **Phase 2** implemented Chapter 1's three pedagogical beats in `content/lessons/foundation/getting-started/{welcome,first-program,hello-python}.json` as the reference chapter, verified with real Python output.
- **Phase 3 onward** (not started) follows `docs/curriculum.md`, which maps each major C concept to a retain / redesign / replace / remove decision.
