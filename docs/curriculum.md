# docs/curriculum.md — Intended Python-first curriculum

> **Status:** Curriculum definition + current progress record. Chapters 1–11 are authored and published (Phase 3 content through Chapter 11 complete). The final guided capstone project (`student-management-system`) is implemented as a published project (Phase 6 content complete). No normal Chapter 12 lesson chapter exists.
>
> The source C book's chapter order is used only as a pedagogical compass — **the C chapter structure is not blindly copied**.

---

## 1. Curriculum design principles

1. **Python idioms first.** Teach `print()`, `input()`, `for ... in`, `list`, `dict`, `with open()`, functions, and exceptions as native Python concepts — not as C constructs rewritten line by line.
2. **Bengali explanations + standard English terms.** Natural Bengali prose; keep `variable`, `string`, `statement`, `function`, `argument`, `interpreter`, `output`, `list`, `dict` in English.
3. **Strict prerequisite order.** Every lesson and exercise uses only concepts already taught in this or earlier chapters. No premature advanced features (decorators, generators, metaclasses, concurrency, OOP internals) in foundational chapters.
4. **Concrete → abstract → practice.** Everyday analogy → minimal runnable example → expected output → line-by-line trace → common mistakes → exercises + at least one challenge → quiz with explanation.
5. **Capstone alignment.** Every chapter contributes a skill needed for the final console **Student Management System**.

---

## 2. Current curriculum map (manifest-aligned)

Legend: ✅ published · ⛔ not started

> **Manifest structure note:** The live manifest uses **one module per chapter** (Chapters 1–11) for clean hierarchy. This is the current source of truth for routing/registry. The older grouped-module draft above/below in project history was superseded by the approved restructure; backward-compatible redirects preserve old deep links.

| Module (manifest) | Chapter (manifest) | Lessons / topics | Status |
|---|---|---|---|
| `foundation` | `foundation/getting-started` (অধ্যায় ১) | Programming কী/কেন; Python কেন; setup; `print()`, strings, comments, errors | ✅ Published (3 lessons) |
| `variables-and-data` | `variables-and-data/variables` (অধ্যায় ২) | `variable`, assignment, `int`/`float`/`str`/`bool`, `type()`, `input()`, conversion, numbers, common mistakes | ✅ Published (5 lessons) |
| `operators` | `operators/operators` (অধ্যায় ৩) | Arithmetic, comparison, logical, assignment, precedence, practice | ✅ Published (4 lessons) |
| `conditions` | `conditions/conditions` (অধ্যায় ৪) | `if/else/elif`, indentation, logical/nested conditions, practice | ✅ Published (4 lessons) |
| `loops` | `loops/loops` (অধ্যায় ৫) | `while`, `for`/`range()`, `break`/`continue`, nested loops/tracing, practice | ✅ Published (5 lessons) |
| `collections` | `collections/collections` (অধ্যায় ৬) | Lists, mutation/methods, tuples/sets, dictionaries, practice | ✅ Published (5 lessons) |
| `strings` | `strings/strings` (অধ্যায় ৭) | String basics, formatting, methods, search/parse, practice | ✅ Published (5 lessons) |
| `functions` | `functions/functions` (অধ্যায় ৮) | `def`, parameters/arguments, return values, scope/design, practice | ✅ Published (5 lessons) |
| `recursion` | `recursion/recursion` (অধ্যায় ৯) | Recursion basics, tracing, recursive thinking, mistakes, practice | ✅ Published (5 lessons) |
| `files` | `files/files` (অধ্যায় ১০) | File basics, write/append, read/parse, JSON persistence, practice | ✅ Published (5 lessons) |
| `debugging` | `debugging/debugging` (অধ্যায় ১১) | Error basics, common runtime errors, `try/except`, defensive validation, debugging practice | ✅ Published (5 lessons) |
| Project (not lesson chapter) | `student-management-system` | Student Management System (CRUD, validation, search/sort, JSON file persistence, function decomposition, debugging) | ✅ Published project (7 milestones) |

> **Note:** There is no normal Chapter 12 lesson in the curriculum. The final capstone is represented by the project document/route (`/projects/student-management-system`). Any future curriculum expansion requires explicit approval.

---

## 3. Major C concept → Python curriculum decision matrix

Each major concept from `docs/source-analysis.md` is classified as **Retained**, **Redesigned for Python**, **Replaced with a Python concept**, or **Removed**.

| Source C concept | Decision | Python-first treatment |
|---|---|---|
| Programming fundamentals, Binary/Machine Language, why languages exist | **Retained** | Same beginner framing (`welcome.json`): instructions, interpreter, why Python |
| Compiler / GCC / MinGW setup | **Replaced** | Python Interpreter, `python --version`, `Add Python to PATH`, `.py` files, `python file.py`, REPL (`first-program.json`) |
| `#include <stdio.h>`, preprocessor directives | **Removed** | No imports needed for basic I/O; `print()`/`input()` are built-ins |
| `int main()`, `return 0;` | **Removed** | Top-level execution; no mandatory entry function or exit status for beginners |
| Semicolons, curly braces, format specifiers | **Removed** | Indentation-based blocks; `print()` arguments and (later) f-strings |
| `printf()` | **Replaced** | `print()` (`hello-python.json`) |
| `scanf()` / user input | **Replaced** | `input()`, with `int()`/`float()` conversion taught explicitly |
| `\n`, `\t`, escape sequences | **Redesigned** | Multiple `print()` calls, blank `print()`, then string escapes when strings are formally taught |
| Comments (`//`, `/* */`) | **Redesigned** | `#` comments and good-comment habits (`hello-python.json`) |
| Variables, `int`/`float`/`char` | **Redesigned** | Dynamic typing: `int`, `float`, `str`, `bool`; `type()`; no declaration or fixed memory size |
| Memory size, `sizeof`, overflow, format length modifiers | **Removed / Redesigned** | Python integers have arbitrary precision; mention big integers conceptually only if relevant; focus on value & type instead of bytes |
| Type casting | **Redesigned** | Explicit conversion functions `int()`, `float()`, `str()` and avoiding silent data loss |
| Arithmetic / assignment operators | **Redesigned** | Python `+ - * / // % **`, augmented assignment `+=` etc.; highlight `/` vs `//` (a common beginner surprise) |
| Relational & logical operators | **Retained / Redesigned** | `== != < > <= >=`, `and or not`; truthiness introduced gently with `if` |
| Bitwise operators & bit shifting | **Removed (deferred)** | Not needed for beginner Python or the capstone; can be an optional advanced appendix later |
| `if-else`, `switch-case` | **Redesigned** | `if / elif / else`; discuss dict-based dispatch only much later if useful; no `switch` in beginner Python |
| `while`, `for`, `do-while` | **Redesigned** | `while`, `for ... in range()`, iteration over sequences; no `do-while` (use `while True` + `break` when a menu is needed) |
| Arrays, fixed sizes, 2D arrays | **Replaced** | `list`, dynamic growth, slicing, nested lists for simple tables |
| Strings as char arrays, null terminators | **Replaced** | Immutable `str`, string methods (`strip`, `split`, `join`, `replace`) |
| Functions, stack memory | **Redesigned** | `def`, parameters, `return`, scope, passing mutable objects; no manual stack diagrams early |
| Recursion, Tail vs Head recursion, backtracking, DP | **Redesigned** | Keep recursion intuition and base case; factorial/Fibonacci as thought experiments; replace heavy DP/memoization with gentle "avoid repeated work" discussion (no LeetCode-style DP chapter) |
| Pointers, pointer arithmetic, memory management | **Removed** | No pointers in Python; replace with references/mutability where a real need arises (lists/dicts in functions) |
| `struct`, `typedef`, `enum`, `union` | **Replaced** | `dict` for records in the capstone; `class` only in an optional later extension, not required for Student Management System |
| File I/O (`fopen`, `fprintf`, `fscanf`) | **Replaced** | `with open(...)` context manager, `read`/`write`, `json` module for persistence |
| Preprocessor macros | **Removed** | Constants and functions in Python |
| Debugging & common pitfalls | **Retained** | Reading Python tracebacks, common `SyntaxError`/`NameError`/`ValueError`/`IndexError`/`KeyError`, validation habits |
| Final Project (Design → CRUD → File I/O → Polish) | **Retained & Redesigned** | Student Management System using dicts/lists, functions, `with open()`, JSON persistence, validation, and a polish checklist |

---

## 4. Capstone alignment — Student Management System

Target skills, all taught before Phase 6:

- Variables, types, `input()` conversion → reading student details.
- Conditions → validating menu choices and field values.
- Loops → main menu loop, iterating over records.
- Lists & dicts → collection of student records (`{"id": ..., "name": ...}`).
- Functions → modular add/view/edit/delete/search/save/load operations.
- File I/O (`with open()`, `json`) → persistent storage across runs.
- Debugging & error handling → graceful handling of invalid input and missing files.

Target features: add student, view all, search by ID/name, update, delete, save/load to file, input validation, clean modular code, final polish and test checklist. Current `content/projects/student-management.json` is implemented as a **published** guided capstone project (7 milestones) using concepts taught in Chapters 1–11.

---

## 5. Authoring sequence (Phase 3+)

Chapters are authored **one at a time**, each following `docs/chapter-template.md`, starting with `variables-and-data/variables`. For each completed chapter:

1. Create JSON documents under `content/lessons/<module>/<chapter>/`.
2. Register them in `lib/content/index.ts` and update `content/curriculum.json` (status `published` only when complete).
3. Verify all Python snippets compile and match `expectedOutput`.
4. Verify routes, exercises, quizzes, hints, challenge, prev/next navigation, integrity guard, and responsive classes.
5. Run `npm run lint`, `npx tsc --noEmit`, `npm run build`; confirm no regression in `foundation/getting-started`.
6. Report and **stop** until the next phase/chapter is explicitly approved.
