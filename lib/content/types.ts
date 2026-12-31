export type ContentStatus = "placeholder" | "draft" | "published";

export type CalloutVariant =
  | "tip"
  | "warning"
  | "key-point"
  | "deep-dive"
  | "note";

export type Difficulty = "basic" | "intermediate" | "advanced";

export interface ParagraphBlock {
  type: "paragraph";
  text: string;
}

export interface HeadingBlock {
  type: "heading";
  level: 2 | 3;
  text: string;
}

export interface ListBlock {
  type: "list";
  ordered?: boolean;
  items: string[];
}

export interface CalloutBlock {
  type: "callout";
  variant: CalloutVariant;
  title?: string;
  text: string;
}

export interface CodeBlockData {
  type: "code";
  language: "python" | "text";
  code: string;
  filename?: string;
  expectedOutput?: string;
  editable?: boolean;
  /** When true, the Python runner UI is shown (Phase 4A). Defaults to false. */
  runnable?: boolean;
}

export interface ChallengeTestCase {
  label?: string;
  input?: string[];
  expectedOutput: string;
}

export interface ExerciseData {
  type: "exercise";
  title: string;
  description?: string;
  difficulty?: Difficulty;
  starterCode?: string;
  hints?: string[];
  checklist?: string[];
  /** Optional deterministic grading metadata (Phase 4B). */
  expectedOutput?: string;
  /** Optional predefined stdin values for deterministic input-based grading. */
  expectedInputs?: string[];
  /** Optional multi-case challenge metadata (Phase 4C). Visible deterministic cases only. */
  testCases?: ChallengeTestCase[];
}

export interface QuizData {
  type: "quiz";
  question: string;
  options: string[];
  correctIndex: number;
  explanation?: string;
}

export interface StepTraceData {
  type: "trace";
  title?: string;
  columns: string[];
  rows: string[][];
}

export interface DiagramData {
  type: "diagram";
  caption?: string;
  content: string;
}

export type ContentBlock =
  | ParagraphBlock
  | HeadingBlock
  | ListBlock
  | CalloutBlock
  | CodeBlockData
  | ExerciseData
  | QuizData
  | StepTraceData
  | DiagramData;

export interface LessonSection {
  id: string;
  title: string;
  blocks: ContentBlock[];
}

export interface LessonDocument {
  schemaVersion: 1;
  slug: string;
  title: string;
  subtitle?: string;
  estimatedMinutes?: number;
  prerequisites: string[];
  intro: ContentBlock[];
  sections: LessonSection[];
  summary: string[];
  tasks: string[];
  quiz: QuizData[];
  status: ContentStatus;
}

export interface LessonRef {
  slug: string;
  title: string;
  order: number;
  estimatedMinutes?: number;
  status?: ContentStatus;
}

export interface ChapterMeta {
  slug: string;
  title: string;
  description?: string;
  order: number;
  lessons: LessonRef[];
}

export interface ModuleMeta {
  slug: string;
  title: string;
  titleEn?: string;
  description?: string;
  order: number;
  chapters: ChapterMeta[];
}

export interface ProjectRef {
  slug: string;
  title: string;
  description?: string;
  level?: string;
  status?: ContentStatus;
}

export interface CurriculumManifest {
  schemaVersion: 1;
  version: string;
  title: string;
  tagline?: string;
  modules: ModuleMeta[];
  projects: ProjectRef[];
}

export interface ProjectMilestone {
  id: string;
  title: string;
  description?: string;
  checklist: string[];
  starterCode?: string;
}

export interface ProjectDocument {
  schemaVersion: 1;
  slug: string;
  title: string;
  summary: string;
  objectives: string[];
  prerequisites: string[];
  milestones: ProjectMilestone[];
  status: ContentStatus;
}

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export interface LessonLocation {
  module: ModuleMeta;
  chapter: ChapterMeta;
  lesson: LessonRef;
  lessonIndex: number;
  previous?: { href: string; title: string };
  next?: { href: string; title: string };
}
