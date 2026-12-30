import curriculumJson from "@/content/curriculum.json";
import welcomeLesson from "@/content/lessons/foundation/getting-started/welcome.json";
import firstProgramLesson from "@/content/lessons/foundation/getting-started/first-program.json";
import helloPythonLesson from "@/content/lessons/foundation/getting-started/hello-python.json";
import variablesAndAssignmentLesson from "@/content/lessons/variables-and-data/variables/variables-and-assignment.json";
import basicDataTypesLesson from "@/content/lessons/variables-and-data/variables/basic-data-types.json";
import inputAndConversionLesson from "@/content/lessons/variables-and-data/variables/input-and-conversion.json";
import workingWithNumbersLesson from "@/content/lessons/variables-and-data/variables/working-with-numbers.json";
import commonMistakesAndPracticeLesson from "@/content/lessons/variables-and-data/variables/common-mistakes-and-practice.json";
import arithmeticOperatorsLesson from "@/content/lessons/variables-and-data/operators/arithmetic-operators.json";
import comparisonOperatorsLesson from "@/content/lessons/variables-and-data/operators/comparison-operators.json";
import logicalAndAssignmentLesson from "@/content/lessons/variables-and-data/operators/logical-and-assignment.json";
import precedenceAndPracticeLesson from "@/content/lessons/variables-and-data/operators/precedence-and-practice.json";
import ifAndIndentationLesson from "@/content/lessons/variables-and-data/conditions/if-and-indentation.json";
import elseAndElifLesson from "@/content/lessons/variables-and-data/conditions/else-and-elif.json";
import logicalAndNestedLesson from "@/content/lessons/variables-and-data/conditions/logical-and-nested.json";
import conditionsPracticeLesson from "@/content/lessons/variables-and-data/conditions/conditions-practice.json";
import whileLoopsLesson from "@/content/lessons/variables-and-data/loops/while-loops.json";
import forRangeLesson from "@/content/lessons/variables-and-data/loops/for-range.json";
import breakContinueLesson from "@/content/lessons/variables-and-data/loops/break-continue.json";
import nestedLoopsTracingLesson from "@/content/lessons/variables-and-data/loops/nested-loops-tracing.json";
import loopsPracticeLesson from "@/content/lessons/variables-and-data/loops/loops-practice.json";
import listsIndexingSlicingLesson from "@/content/lessons/variables-and-data/collections/lists-indexing-slicing.json";
import listMutationMethodsLesson from "@/content/lessons/variables-and-data/collections/list-mutation-methods.json";
import tuplesAndSetsLesson from "@/content/lessons/variables-and-data/collections/tuples-and-sets.json";
import dictionariesLesson from "@/content/lessons/variables-and-data/collections/dictionaries.json";
import collectionsPracticeLesson from "@/content/lessons/variables-and-data/collections/collections-practice.json";
import stringBasicsLesson from "@/content/lessons/variables-and-data/strings/string-basics.json";
import stringFormattingLesson from "@/content/lessons/variables-and-data/strings/string-formatting.json";
import stringMethodsLesson from "@/content/lessons/variables-and-data/strings/string-methods.json";
import stringSearchAndParseLesson from "@/content/lessons/variables-and-data/strings/string-search-and-parse.json";
import stringsPracticeLesson from "@/content/lessons/variables-and-data/strings/strings-practice.json";
import functionBasicsLesson from "@/content/lessons/variables-and-data/functions/function-basics.json";
import parametersAndArgumentsLesson from "@/content/lessons/variables-and-data/functions/parameters-and-arguments.json";
import returnValuesLesson from "@/content/lessons/variables-and-data/functions/return-values.json";
import scopeAndFunctionDesignLesson from "@/content/lessons/variables-and-data/functions/scope-and-function-design.json";
import functionsPracticeLesson from "@/content/lessons/variables-and-data/functions/functions-practice.json";
import recursionBasicsLesson from "@/content/lessons/variables-and-data/recursion/recursion-basics.json";
import recursionTracingLesson from "@/content/lessons/variables-and-data/recursion/recursion-tracing.json";
import recursiveThinkingLesson from "@/content/lessons/variables-and-data/recursion/recursive-thinking.json";
import recursionCommonMistakesLesson from "@/content/lessons/variables-and-data/recursion/recursion-common-mistakes.json";
import recursionPracticeLesson from "@/content/lessons/variables-and-data/recursion/recursion-practice.json";
import fileBasicsLesson from "@/content/lessons/variables-and-data/files/file-basics.json";
import writingAndAppendingLesson from "@/content/lessons/variables-and-data/files/writing-and-appending.json";
import readingAndParsingLesson from "@/content/lessons/variables-and-data/files/reading-and-parsing.json";
import jsonPersistenceLesson from "@/content/lessons/variables-and-data/files/json-persistence.json";
import filesPracticeLesson from "@/content/lessons/variables-and-data/files/files-practice.json";

import errorBasicsLesson from "@/content/lessons/variables-and-data/debugging/error-basics.json";
import commonRuntimeErrorsLesson from "@/content/lessons/variables-and-data/debugging/common-runtime-errors.json";
import tryExceptLesson from "@/content/lessons/variables-and-data/debugging/try-except.json";
import defensiveInputValidationLesson from "@/content/lessons/variables-and-data/debugging/defensive-input-validation.json";
import debuggingPracticeLesson from "@/content/lessons/variables-and-data/debugging/debugging-practice.json";
import studentManagementProject from "@/content/projects/student-management.json";

import type {
  BreadcrumbItem,
  ChapterMeta,
  ContentBlock,
  CurriculumManifest,
  LessonDocument,
  LessonLocation,
  LessonRef,
  ModuleMeta,
  ProjectDocument,
  ProjectRef,
} from "./types";

/**
 * Static content registry.
 *
 * Content lives in `content/` and is imported at build time so that every route
 * stays statically prerenderable under Next.js 16 Cache Components. To add a
 * lesson: add its JSON under `content/lessons/<module>/<chapter>/<lesson>.json`,
 * import it below, register it in `LESSONS`, and reference it in
 * `content/curriculum.json`.
 */
export const curriculum = curriculumJson as CurriculumManifest;

const LESSONS: Record<string, LessonDocument> = {
  "foundation/getting-started/welcome": welcomeLesson as LessonDocument,
  "foundation/getting-started/first-program":
    firstProgramLesson as LessonDocument,
  "foundation/getting-started/hello-python": helloPythonLesson as LessonDocument,
  "variables-and-data/variables/variables-and-assignment":
    variablesAndAssignmentLesson as LessonDocument,
  "variables-and-data/variables/basic-data-types":
    basicDataTypesLesson as LessonDocument,
  "variables-and-data/variables/input-and-conversion":
    inputAndConversionLesson as LessonDocument,
  "variables-and-data/variables/working-with-numbers":
    workingWithNumbersLesson as LessonDocument,
  "variables-and-data/variables/common-mistakes-and-practice":
    commonMistakesAndPracticeLesson as LessonDocument,
  "operators/operators/arithmetic-operators":
    arithmeticOperatorsLesson as LessonDocument,
  "operators/operators/comparison-operators":
    comparisonOperatorsLesson as LessonDocument,
  "operators/operators/logical-and-assignment":
    logicalAndAssignmentLesson as LessonDocument,
  "operators/operators/precedence-and-practice":
    precedenceAndPracticeLesson as LessonDocument,
  "conditions/conditions/if-and-indentation":
    ifAndIndentationLesson as LessonDocument,
  "conditions/conditions/else-and-elif":
    elseAndElifLesson as LessonDocument,
  "conditions/conditions/logical-and-nested":
    logicalAndNestedLesson as LessonDocument,
  "conditions/conditions/conditions-practice":
    conditionsPracticeLesson as LessonDocument,
  "loops/loops/while-loops":
    whileLoopsLesson as LessonDocument,
  "loops/loops/for-range":
    forRangeLesson as LessonDocument,
  "loops/loops/break-continue":
    breakContinueLesson as LessonDocument,
  "loops/loops/nested-loops-tracing":
    nestedLoopsTracingLesson as LessonDocument,
  "loops/loops/loops-practice":
    loopsPracticeLesson as LessonDocument,
  "collections/collections/lists-indexing-slicing":
    listsIndexingSlicingLesson as LessonDocument,
  "collections/collections/list-mutation-methods":
    listMutationMethodsLesson as LessonDocument,
  "collections/collections/tuples-and-sets":
    tuplesAndSetsLesson as LessonDocument,
  "collections/collections/dictionaries": dictionariesLesson as LessonDocument,
  "collections/collections/collections-practice":
    collectionsPracticeLesson as LessonDocument,
  "strings/strings/string-basics": stringBasicsLesson as LessonDocument,
  "strings/strings/string-formatting":
    stringFormattingLesson as LessonDocument,
  "strings/strings/string-methods": stringMethodsLesson as LessonDocument,
  "strings/strings/string-search-and-parse":
    stringSearchAndParseLesson as LessonDocument,
  "strings/strings/strings-practice":
    stringsPracticeLesson as LessonDocument,
  "functions/functions/function-basics":
    functionBasicsLesson as LessonDocument,
  "functions/functions/parameters-and-arguments":
    parametersAndArgumentsLesson as LessonDocument,
  "functions/functions/return-values":
    returnValuesLesson as LessonDocument,
  "functions/functions/scope-and-function-design":
    scopeAndFunctionDesignLesson as LessonDocument,
  "functions/functions/functions-practice":
    functionsPracticeLesson as LessonDocument,
  "recursion/recursion/recursion-basics":
    recursionBasicsLesson as LessonDocument,
  "recursion/recursion/recursion-tracing":
    recursionTracingLesson as LessonDocument,
  "recursion/recursion/recursive-thinking":
    recursiveThinkingLesson as LessonDocument,
  "recursion/recursion/recursion-common-mistakes":
    recursionCommonMistakesLesson as LessonDocument,
  "recursion/recursion/recursion-practice":
    recursionPracticeLesson as LessonDocument,
  "files/files/file-basics":
    fileBasicsLesson as LessonDocument,
  "files/files/writing-and-appending":
    writingAndAppendingLesson as LessonDocument,
  "files/files/reading-and-parsing":
    readingAndParsingLesson as LessonDocument,
  "files/files/json-persistence":
    jsonPersistenceLesson as LessonDocument,
  "files/files/files-practice":
    filesPracticeLesson as LessonDocument,
  "debugging/debugging/error-basics":
    errorBasicsLesson as LessonDocument,
  "debugging/debugging/common-runtime-errors":
    commonRuntimeErrorsLesson as LessonDocument,
  "debugging/debugging/try-except":
    tryExceptLesson as LessonDocument,
  "debugging/debugging/defensive-input-validation":
    defensiveInputValidationLesson as LessonDocument,
  "debugging/debugging/debugging-practice":
    debuggingPracticeLesson as LessonDocument,
};

const PROJECTS: Record<string, ProjectDocument> = {
  "student-management-system": studentManagementProject as ProjectDocument,
};

function lessonKey(moduleSlug: string, chapterSlug: string, lessonSlug: string) {
  return `${moduleSlug}/${chapterSlug}/${lessonSlug}`;
}

const KNOWN_BLOCK_TYPES = new Set<ContentBlock["type"]>([
  "paragraph",
  "heading",
  "list",
  "callout",
  "code",
  "exercise",
  "quiz",
  "trace",
  "diagram",
]);

function assertContentIntegrity(): void {
  for (const courseModule of curriculum.modules) {
    for (const chapter of courseModule.chapters) {
      for (const lesson of chapter.lessons) {
        const key = lessonKey(courseModule.slug, chapter.slug, lesson.slug);
        const document = LESSONS[key];
        if (!document) {
          throw new Error(`Missing lesson document for "${key}"`);
        }
        if (document.slug !== lesson.slug) {
          throw new Error(`Lesson slug mismatch for "${key}"`);
        }
        for (const block of [...document.intro, ...document.sections.flatMap((s) => s.blocks)]) {
          if (!KNOWN_BLOCK_TYPES.has(block.type)) {
            throw new Error(`Unknown content block type "${block.type}" in "${key}"`);
          }
        }
      }
    }
  }
  for (const project of curriculum.projects) {
    if (!PROJECTS[project.slug]) {
      throw new Error(`Missing project document for "${project.slug}"`);
    }
  }
}

assertContentIntegrity();

export function getCurriculum(): CurriculumManifest {
  return curriculum;
}

export function getModules(): ModuleMeta[] {
  return [...curriculum.modules].sort((a, b) => a.order - b.order);
}

export function getModule(slug: string): ModuleMeta | undefined {
  return curriculum.modules.find((item) => item.slug === slug);
}

export function getChapters(moduleSlug: string): ChapterMeta[] {
  const courseModule = getModule(moduleSlug);
  return courseModule
    ? [...courseModule.chapters].sort((a, b) => a.order - b.order)
    : [];
}

export function getChapter(
  moduleSlug: string,
  chapterSlug: string,
): { module: ModuleMeta; chapter: ChapterMeta } | undefined {
  const courseModule = getModule(moduleSlug);
  const chapter = courseModule?.chapters.find(
    (item) => item.slug === chapterSlug,
  );
  return courseModule && chapter ? { module: courseModule, chapter } : undefined;
}

export function getLessonLocation(
  moduleSlug: string,
  chapterSlug: string,
  lessonSlug: string,
): LessonLocation | undefined {
  const found = getChapter(moduleSlug, chapterSlug);
  if (!found) return undefined;

  const { module, chapter } = found;
  const lessons = [...chapter.lessons].sort((a, b) => a.order - b.order);
  const lessonIndex = lessons.findIndex((item) => item.slug === lessonSlug);
  if (lessonIndex === -1) return undefined;

  const allLocations = getAllLessonLocations();
  const flatIndex = allLocations.findIndex(
    (loc) =>
      loc.module.slug === moduleSlug &&
      loc.chapter.slug === chapterSlug &&
      loc.lesson.slug === lessonSlug,
  );
  const previous = flatIndex > 0 ? allLocations[flatIndex - 1] : undefined;
  const next =
    flatIndex >= 0 && flatIndex < allLocations.length - 1
      ? allLocations[flatIndex + 1]
      : undefined;

  return {
    module,
    chapter,
    lesson: lessons[lessonIndex],
    lessonIndex,
    previous: previous
      ? {
          href: lessonHref(
            previous.module.slug,
            previous.chapter.slug,
            previous.lesson.slug,
          ),
          title: previous.lesson.title,
        }
      : undefined,
    next: next
      ? {
          href: lessonHref(
            next.module.slug,
            next.chapter.slug,
            next.lesson.slug,
          ),
          title: next.lesson.title,
        }
      : undefined,
  };
}

export function getLessonDocument(
  moduleSlug: string,
  chapterSlug: string,
  lessonSlug: string,
): LessonDocument | undefined {
  return LESSONS[lessonKey(moduleSlug, chapterSlug, lessonSlug)];
}

export function getProjects(): ProjectRef[] {
  return curriculum.projects;
}

export function getProject(slug: string): ProjectDocument | undefined {
  return PROJECTS[slug];
}

export function getTotalLessonCount(): number {
  return curriculum.modules.reduce(
    (total, module) =>
      total +
      module.chapters.reduce((chapterTotal, chapter) => {
        return chapterTotal + chapter.lessons.length;
      }, 0),
    0,
  );
}

export function getAllLessonLocations(): LessonLocation[] {
  return getModules().flatMap((module) =>
    getChapters(module.slug).flatMap((chapter) => {
      const lessons = [...chapter.lessons].sort((a, b) => a.order - b.order);
      return lessons.map((lesson, lessonIndex) => ({
        module,
        chapter,
        lesson,
        lessonIndex,
      }));
    }),
  );
}

export function moduleHref(moduleSlug: string): string {
  return `/learn/${moduleSlug}`;
}

export function chapterHref(moduleSlug: string, chapterSlug: string): string {
  return `/learn/${moduleSlug}/${chapterSlug}`;
}

export function lessonHref(
  moduleSlug: string,
  chapterSlug: string,
  lessonSlug: string,
): string {
  return `/learn/${moduleSlug}/${chapterSlug}/${lessonSlug}`;
}

export function projectHref(projectSlug: string): string {
  return `/projects/${projectSlug}`;
}

export function getModuleParams(): { moduleSlug: string }[] {
  return getModules().map((module) => ({ moduleSlug: module.slug }));
}

export function getChapterParams(): { moduleSlug: string; chapterSlug: string }[] {
  return getModules().flatMap((module) =>
    getChapters(module.slug).map((chapter) => ({
      moduleSlug: module.slug,
      chapterSlug: chapter.slug,
    })),
  );
}

export function getLessonParams(): {
  moduleSlug: string;
  chapterSlug: string;
  lessonSlug: string;
}[] {
  return getAllLessonLocations().map(({ module, chapter, lesson }) => ({
    moduleSlug: module.slug,
    chapterSlug: chapter.slug,
    lessonSlug: lesson.slug,
  }));
}

export function getProjectParams(): { projectSlug: string }[] {
  return getProjects().map((project) => ({ projectSlug: project.slug }));
}

export function getLessonId(
  moduleSlug: string,
  chapterSlug: string,
  lessonSlug: string,
): string {
  return lessonKey(moduleSlug, chapterSlug, lessonSlug);
}

export function getLessonBreadcrumbs(location: LessonLocation) {
  return [
    { label: "কোর্স", href: "/" },
    { label: "পাঠক্রম", href: "/curriculum" },
    { label: location.module.title, href: moduleHref(location.module.slug) },
    {
      label: location.chapter.title,
      href: chapterHref(location.module.slug, location.chapter.slug),
    },
    { label: location.lesson.title },
  ];
}

export function getLessonQuizCount(
  moduleSlug: string,
  chapterSlug: string,
  lessonSlug: string,
): number {
  const doc = getLessonDocument(moduleSlug, chapterSlug, lessonSlug);
  if (!doc) return 0;
  let count = doc.quiz.length;
  for (const block of doc.intro) {
    if (block.type === "quiz") count += 1;
  }
  for (const section of doc.sections) {
    for (const block of section.blocks) {
      if (block.type === "quiz") count += 1;
    }
  }
  return count;
}

export function getTotalQuizCount(): number {
  return getAllLessonLocations().reduce((sum, loc) => {
    return sum + getLessonQuizCount(loc.module.slug, loc.chapter.slug, loc.lesson.slug);
  }, 0);
}

export type {
  BreadcrumbItem,
  ChapterMeta,
  ContentBlock,
  CurriculumManifest,
  LessonDocument,
  LessonLocation,
  LessonRef,
  ModuleMeta,
  ProjectDocument,
  ProjectRef,
};
