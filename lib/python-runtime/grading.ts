export type ExerciseGradingMetadata = {
  expectedOutput?: string;
  /** Optional predefined stdin lines/values for deterministic input exercises. */
  expectedInputs?: string[];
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

export function isAutoGradable(meta: ExerciseGradingMetadata | undefined): boolean {
  return typeof meta?.expectedOutput === "string" && meta.expectedOutput.length > 0;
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
