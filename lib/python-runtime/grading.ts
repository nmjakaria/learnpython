export type ChallengeTestCase = {
  label?: string;
  input?: string[];
  expectedOutput: string;
};

export type ExerciseGradingMetadata = {
  expectedOutput?: string;
  /** Optional predefined stdin lines/values for deterministic input exercises. */
  expectedInputs?: string[];
  /** Optional visible deterministic challenge cases (Phase 4C). */
  testCases?: ChallengeTestCase[];
};

export type ExecutionSnapshot = {
  status: "completed" | "error" | "timeout" | "terminated";
  stdout: string;
  stderr: string;
  errorMessage?: string;
};

export type GradingResult =
  | { status: "passed"; message: string; actualOutput: string; expectedOutput: string }
  | { status: "failed"; message: string; actualOutput: string; expectedOutput: string }
  | { status: "runtime-error"; message: string; actualOutput: string; expectedOutput?: string; errorMessage?: string }
  | { status: "timeout"; message: string; actualOutput: string; expectedOutput?: string }
  | { status: "unsupported"; message: string };

export type ChallengeCaseResult = {
  label: string;
  passed: boolean;
  status: "passed" | "failed" | "runtime-error" | "timeout" | "terminated";
  expectedOutput: string;
  actualOutput: string;
  input?: string[];
  errorMessage?: string;
};

export type ChallengeResult = {
  status: "passed" | "failed" | "runtime-error" | "timeout" | "unsupported";
  message: string;
  passedCount: number;
  totalCount: number;
  cases: ChallengeCaseResult[];
};

export function isAutoGradable(meta: ExerciseGradingMetadata | undefined): boolean {
  return typeof meta?.expectedOutput === "string" && meta.expectedOutput.length > 0;
}

export function hasChallengeTests(meta: ExerciseGradingMetadata | undefined): boolean {
  return Array.isArray(meta?.testCases) && meta.testCases.length > 0 && meta.testCases.every((c) => typeof c.expectedOutput === "string");
}

export function normalizeOutput(text: string): string {
  return text
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n")
    .split("\n")
    .map((line) => line.replace(/[ \t]+$/g, ""))
    .join("\n")
    .replace(/^\n+/, "")
    .replace(/\n+$/, "");
}

export function gradeExercise(
  meta: ExerciseGradingMetadata | undefined,
  execution: ExecutionSnapshot,
): GradingResult {
  if (!isAutoGradable(meta)) {
    return {
      status: "unsupported",
      message: "এই অনুশীলনের জন্য স্বয়ংক্রিয় যাচাই কনফিগার করা নেই। Run করে নিজের চেকলিস্ট মিলিয়ে দেখুন।",
    };
  }

  const expectedOutput = meta?.expectedOutput ?? "";
  const actualOutput = execution.stdout;

  if (execution.status === "timeout") {
    return {
      status: "timeout",
      message: "কোড চালানো সময়সীমা অতিক্রম করেছে, তাই যাচাই করা যায়নি।",
      actualOutput,
      expectedOutput,
    };
  }

  if (execution.status === "error" || execution.status === "terminated") {
    return {
      status: "runtime-error",
      message:
        execution.status === "terminated"
          ? "কোড চালানো বন্ধ হয়ে গেছে, তাই যাচাই করা যায়নি।"
          : "কোড চালাতে runtime error হয়েছে, তাই যাচাই করা যায়নি।",
      actualOutput,
      expectedOutput,
      errorMessage: execution.errorMessage,
    };
  }

  const passed = normalizeOutput(actualOutput) === normalizeOutput(expectedOutput);
  if (passed) {
    return {
      status: "passed",
      message: "দারুণ! আপনার আউটপুট প্রত্যাশিত আউটপুটের সাথে মিলেছে।",
      actualOutput,
      expectedOutput,
    };
  }

  return {
    status: "failed",
    message: "আউটপুট এখনো মিলেনি। প্রত্যাশিত ও আপনার আউটপুট তুলনা করে আবার চেষ্টা করুন।",
    actualOutput,
    expectedOutput,
  };
}

export function evaluateChallengeCase(
  testCase: ChallengeTestCase,
  index: number,
  execution: ExecutionSnapshot,
): ChallengeCaseResult {
  const label = testCase.label?.trim() || `Test ${index + 1}`;
  const expectedOutput = testCase.expectedOutput ?? "";
  const actualOutput = execution.stdout;
  if (execution.status === "timeout") {
    return { label, passed: false, status: "timeout", expectedOutput, actualOutput, input: testCase.input, errorMessage: execution.errorMessage };
  }
  if (execution.status === "error" || execution.status === "terminated") {
    return { label, passed: false, status: execution.status === "terminated" ? "terminated" : "runtime-error", expectedOutput, actualOutput, input: testCase.input, errorMessage: execution.errorMessage };
  }
  const passed = normalizeOutput(actualOutput) === normalizeOutput(expectedOutput);
  return { label, passed, status: passed ? "passed" : "failed", expectedOutput, actualOutput, input: testCase.input };
}

export function aggregateChallengeResult(cases: ChallengeCaseResult[]): ChallengeResult {
  const totalCount = cases.length;
  const passedCount = cases.filter((c) => c.passed).length;
  if (totalCount === 0) {
    return { status: "unsupported", message: "এই চ্যালেঞ্জের জন্য কোনো deterministic test case নেই।", passedCount: 0, totalCount: 0, cases: [] };
  }
  const firstRuntime = cases.find((c) => c.status === "timeout" || c.status === "runtime-error" || c.status === "terminated");
  if (passedCount === totalCount) {
    return { status: "passed", message: `সব test case পাস করেছে (${passedCount}/${totalCount})।`, passedCount, totalCount, cases };
  }
  if (firstRuntime) {
    const status = firstRuntime.status === "timeout" ? "timeout" : "runtime-error";
    return { status, message: `চ্যালেঞ্জ পাস করেনি (${passedCount}/${totalCount})। একটি test case রান করতে সমস্যা হয়েছে।`, passedCount, totalCount, cases };
  }
  return { status: "failed", message: `চ্যালেঞ্জ পাস করেনি (${passedCount}/${totalCount})।`, passedCount, totalCount, cases };
}
