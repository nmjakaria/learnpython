"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { PythonRuntimeClient, type PythonRunStatus } from "@/lib/python-runtime/client";
import { gradeExercise, isAutoGradable, hasChallengeTests, evaluateChallengeCase, aggregateChallengeResult, type ExerciseGradingMetadata, type GradingResult, type ChallengeResult, type ChallengeTestCase } from "@/lib/python-runtime/grading";

type RunnerProps = {
  getCode: () => string;
  onResetCode?: () => void;
  grading?: ExerciseGradingMetadata;
};

type OutputLine = { kind: "stdout" | "stderr"; text: string };

const STATUS_LABEL: Record<PythonRunStatus, string> = {
  idle: "প্রস্তুত",
  loading: "Python runtime লোড হচ্ছে…",
  ready: "প্রস্তুত",
  running: "চলছে…",
  "waiting-input": "ইনপুট অপেক্ষমান",
  completed: "শেষ হয়েছে",
  error: "ত্রুটি",
  timeout: "সময়সীমা শেষ",
  terminated: "বন্ধ করা হয়েছে",
};

export function PythonRunner({ getCode, onResetCode, grading }: RunnerProps) {
  const [status, setStatus] = useState<PythonRunStatus>("idle");
  const sabAvailable = useSyncExternalStore(
    () => () => {},
    () => typeof SharedArrayBuffer !== "undefined",
    () => null,
  );
  const [output, setOutput] = useState<OutputLine[]>([]);
  const [errorText, setErrorText] = useState<string | null>(null);
  const [inputPrompt, setInputPrompt] = useState<string | null>(null);
  const [inputValue, setInputValue] = useState("");
  const [gradingResult, setGradingResult] = useState<GradingResult | null>(null);
  const [challengeResult, setChallengeResult] = useState<ChallengeResult | null>(null);
  const [challengeProgress, setChallengeProgress] = useState<{current:number; total:number} | null>(null);
  const clientRef = useRef<PythonRuntimeClient | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const outputRef = useRef<HTMLDivElement | null>(null);
  const mountedRef = useRef(true);
  const responderRef = useRef<((value: string) => void) | null>(null);
  const modeRef = useRef<"run" | "check" | "challenge">("run");
  const stdoutRef = useRef("");
  const gradingRef = useRef(grading);
  const lastErrorRef = useRef<string | undefined>(undefined);
  const terminalResolveRef = useRef<((v: { status: "completed" | "error" | "timeout" | "terminated"; errorMessage?: string }) => void) | null>(null);
  const inputIndexRef = useRef(0);
  const activeCaseInputsRef = useRef<string[] | null>(null);
  const [activeMode, setActiveMode] = useState<"run" | "check" | "challenge">("run");
  useEffect(() => { gradingRef.current = grading; }, [grading]);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      clientRef.current?.dispose();
      clientRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (status === "waiting-input") inputRef.current?.focus();
  }, [status, inputPrompt]);

  useEffect(() => {
    outputRef.current?.scrollTo?.({ top: outputRef.current.scrollHeight });
  }, [output, errorText, gradingResult]);

  function finishGrade(snapshot: { status: "completed" | "error" | "timeout" | "terminated"; errorMessage?: string }) {
    if (modeRef.current !== "check") return;
    const meta = gradingRef.current;
    if (!isAutoGradable(meta)) return;
    setGradingResult(
      gradeExercise(meta, {
        status: snapshot.status,
        stdout: stdoutRef.current,
        stderr: "",
        errorMessage: snapshot.errorMessage,
      }),
    );
  }

  function ensureClient() {
    if (clientRef.current) return clientRef.current;
    clientRef.current = new PythonRuntimeClient({
      onStatus: (s) => {
        if (!mountedRef.current) return;
        setStatus(s);
        if (s !== "waiting-input") setInputPrompt(null);
        if (s === "completed" || s === "error" || s === "timeout" || s === "terminated") {
          const resolve = terminalResolveRef.current;
          if (resolve) {
            const mapped = s === "completed" ? "completed" : s === "timeout" ? "timeout" : s === "terminated" ? "terminated" : "error";
            resolve({ status: mapped, errorMessage: lastErrorRef.current });
            terminalResolveRef.current = null;
          }
        }
      },
      onStdout: (text) => {
        if (!mountedRef.current) return;
        stdoutRef.current += text;
        setOutput((prev) => appendOutput(prev, "stdout", text));
      },
      onStderr: (text) => {
        if (!mountedRef.current) return;
        setOutput((prev) => appendOutput(prev, "stderr", text));
      },
      onInputRequest: (prompt, respond) => {
        if (!mountedRef.current) return;
        const meta = gradingRef.current;
        // Auto-feed predefined inputs for deterministic check mode when metadata provides them.
        if (modeRef.current === "check" && Array.isArray(meta?.expectedInputs) && meta.expectedInputs.length > 0) {
          const idx = inputIndexRef.current++;
          const value = meta.expectedInputs[idx] ?? "";
          setOutput((prev) => appendOutput(prev, "stdout", value + "\n"));
          respond(value);
          return;
        }
                // Challenge mode: feed declared case inputs in order (visible deterministic tests only).
        if (modeRef.current === "challenge") {
          const inputs = activeCaseInputsRef.current ?? [];
          const idx = inputIndexRef.current++;
          const value = inputs[idx] ?? "";
          // Do not echo auto-fed test input; expectedOutput should match program output.
          respond(value);
          return;
        }
setInputPrompt(prompt);
        setInputValue("");
        responderRef.current = respond;
      },
      onError: (message, traceback) => {
        if (!mountedRef.current) return;
        const parts = [message, traceback].filter(Boolean).join("\n");
        lastErrorRef.current = parts || message;
        setErrorText(parts || "অজানা ত্রুটি।");
      },
      onDone: () => {
        if (!mountedRef.current) return;
        responderRef.current = null;
      },
    });
    return clientRef.current;
  }

  async function runCode(mode: "run" | "check") {
    if (status === "running" || status === "waiting-input" || status === "loading") return;
    modeRef.current = mode;
    setActiveMode(mode);
    inputIndexRef.current = 0;
    stdoutRef.current = "";
    lastErrorRef.current = undefined;
    setOutput([]);
    setErrorText(null);
    setInputPrompt(null);
    setInputValue("");
    setGradingResult(null);
    setChallengeResult(null);
    setChallengeProgress(null);
    activeCaseInputsRef.current = null;
    responderRef.current = null;
    const client = ensureClient();
    const terminal = new Promise<{ status: "completed" | "error" | "timeout" | "terminated"; errorMessage?: string }>((resolve) => {
      terminalResolveRef.current = resolve;
    });
    try {
      await client.run(getCode());
    } catch (err) {
      terminalResolveRef.current = null;
      if (!mountedRef.current) return;
      const message = err instanceof Error ? err.message : String(err);
      if (message === "Runtime terminated." || message === "Runtime disposed.") return;
      setStatus("error");
      setErrorText(message);
      if (mode === "check") finishGrade({ status: "error", errorMessage: message });
      return;
    }
    const result = await terminal;
    if (!mountedRef.current) return;
    if (mode === "check") finishGrade(result);
  }

  async function runChallenge() {
    if (status === "running" || status === "waiting-input" || status === "loading") return;
    const meta = gradingRef.current;
    const tests = Array.isArray(meta?.testCases) ? meta!.testCases! : [];
    if (tests.length === 0) return;
    modeRef.current = "challenge";
    setActiveMode("challenge");
    setGradingResult(null);
    setChallengeResult(null);
    setErrorText(null);
    setInputPrompt(null);
    setInputValue("");
    responderRef.current = null;
    const caseResults = [] as ReturnType<typeof evaluateChallengeCase>[];
    for (let i = 0; i < tests.length; i++) {
      if (!mountedRef.current) return;
      const testCase = tests[i] as ChallengeTestCase;
      setChallengeProgress({ current: i + 1, total: tests.length });
      // Fresh worker per case for isolation.
      try { clientRef.current?.dispose(); } catch {}
      clientRef.current = null;
      stdoutRef.current = "";
      lastErrorRef.current = undefined;
      inputIndexRef.current = 0;
      activeCaseInputsRef.current = Array.isArray(testCase.input) ? testCase.input : [];
      setOutput([]);
      setErrorText(null);
      const client = ensureClient();
      const terminal = new Promise<{ status: "completed" | "error" | "timeout" | "terminated"; errorMessage?: string }>((resolve) => {
        terminalResolveRef.current = resolve;
      });
      try {
        await client.run(getCode());
        const result = await terminal;
        if (!mountedRef.current || modeRef.current !== "challenge") return;
        caseResults.push(evaluateChallengeCase(testCase, i, { status: result.status, stdout: stdoutRef.current, stderr: "", errorMessage: result.errorMessage }));
        if (result.status === "terminated") break;
      } catch (err) {
        terminalResolveRef.current = null;
        const message = err instanceof Error ? err.message : String(err);
        if (message === "Runtime terminated." || message === "Runtime disposed.") {
          setChallengeProgress(null);
          return;
        }
        caseResults.push(evaluateChallengeCase(testCase, i, { status: "error", stdout: stdoutRef.current, stderr: "", errorMessage: message }));
      }
    }
    if (!mountedRef.current) return;
    setChallengeProgress(null);
    setChallengeResult(aggregateChallengeResult(caseResults));
    setStatus("completed");
  }

  function handleRun() { void runCode("run"); }
  function handleCheck() { void runCode("check"); }
  function handleCheckChallenge() { void runChallenge(); }

  function handleReset() {
    terminalResolveRef.current?.({ status: "terminated" });
    terminalResolveRef.current = null;
    clientRef.current?.terminate("terminated");
    clientRef.current?.dispose();
    clientRef.current = null;
    responderRef.current = null;
    modeRef.current = "run";
    setActiveMode("run");
    inputIndexRef.current = 0;
    stdoutRef.current = "";
    lastErrorRef.current = undefined;
    setStatus("idle");
    setOutput([]);
    setErrorText(null);
    setInputPrompt(null);
    setInputValue("");
    setGradingResult(null);
    setChallengeResult(null);
    setChallengeProgress(null);
    activeCaseInputsRef.current = null;
    onResetCode?.();
  }

  function submitInput() {
    const responder = responderRef.current;
    if (!responder) return;
    const value = inputValue;
    setOutput((prev) => appendOutput(prev, "stdout", value + "\n"));
    setInputPrompt(null);
    setInputValue("");
    responderRef.current = null;
    responder(value);
  }

  const isBusy = status === "running" || status === "waiting-input" || status === "loading";
  const canRun = !isBusy;
  const canCheck = !isBusy && isAutoGradable(grading);

  return (
    <div className="border-t border-white/10 bg-[#0b1220] px-4 py-3">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={handleRun}
          disabled={!canRun}
          className="inline-flex items-center rounded-md bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-50"
        >
          ▶ Run
        </button>
        {isAutoGradable(grading) && !hasChallengeTests(grading) && (
          <button
            type="button"
            onClick={handleCheck}
            disabled={!canCheck}
            className="inline-flex items-center rounded-md bg-sky-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-sky-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            ✓ Check Answer
          </button>
        )}
        {hasChallengeTests(grading) && (
          <button
            type="button"
            onClick={handleCheckChallenge}
            disabled={isBusy}
            className="inline-flex items-center rounded-md bg-violet-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            ✓ Check Challenge
          </button>
        )}
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center rounded-md border border-white/15 px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:bg-white/10"
        >
          Reset
        </button>
        <span className="text-xs text-slate-400" aria-live="polite">
          {activeMode === "challenge" && challengeProgress ? `Test ${challengeProgress.current} of ${challengeProgress.total} চলছে…` : activeMode === "check" && status === "running" ? "যাচাই চলছে…" : STATUS_LABEL[status]}
        </span>
        {typeof sabAvailable === "boolean" && sabAvailable === false && (
          <span className="text-xs text-amber-300">input() এর জন্য cross-origin isolation দরকার।</span>
        )}
      </div>

      <div className="mt-3 rounded-lg border border-white/10 bg-black/25">
        <div className="flex items-center justify-between border-b border-white/10 px-3 py-1.5">
          <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">Output</span>
          {output.length > 0 || errorText ? (
            <span className="text-[11px] text-slate-500">
              {output.length > 0 ? "stdout" : ""}
              {output.length > 0 && errorText ? " / " : ""}
              {errorText ? "error" : ""}
            </span>
          ) : null}
        </div>
        <div ref={outputRef} className="max-h-64 min-h-[72px] overflow-auto p-3 font-mono text-sm" dir="ltr">
          {output.length === 0 && !errorText && status !== "running" && status !== "loading" && status !== "waiting-input" && (
            <p className="text-slate-500">কোড চালাতে Run চাপুন।{hasChallengeTests(grading) ? " চ্যালেঞ্জ যাচাই করতে Check Challenge চাপুন।" : isAutoGradable(grading) ? " উত্তর যাচাই করতে Check Answer চাপুন।" : ""}</p>
          )}
          {output.length === 0 && (status === "running" || status === "loading") && !errorText && (
            <p className="text-slate-400">{activeMode === "check" ? "যাচাই চলছে…" : "চলছে…"}</p>
          )}
          {output.map((line, i) => (
            <pre
              key={i}
              className={"whitespace-pre-wrap break-words " + (line.kind === "stderr" ? "text-red-300" : "text-slate-100")}
            >
              {line.text}
            </pre>
          ))}
          {errorText && (
            <pre className="mt-2 whitespace-pre-wrap break-words rounded-md border border-red-500/30 bg-red-950/30 p-2 text-red-200">
              {errorText}
            </pre>
          )}
        </div>

        {status === "waiting-input" && (
          <div className="border-t border-white/10 bg-white/[0.03] p-3">
            <label className="block">
              <span className="mb-1 block text-xs font-medium text-slate-300">
                {inputPrompt ? `ইনপুট দিন: ${inputPrompt}` : "ইনপুট দিন:"}
              </span>
              <div className="flex gap-2">
                <input
                  ref={inputRef}
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      submitInput();
                    }
                  }}
                  dir="ltr"
                  className="min-w-0 flex-1 rounded-md border border-white/15 bg-black/30 px-3 py-2 font-mono text-sm text-slate-100 outline-none focus:border-emerald-400"
                  placeholder="value লিখে Enter চাপুন"
                  aria-label="Python input"
                />
                <button
                  type="button"
                  onClick={submitInput}
                  className="rounded-md bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-500"
                >
                  Send
                </button>
              </div>
            </label>
          </div>
        )}
      </div>

      {challengeResult && (
        <div className={"mt-3 rounded-lg border p-3 text-sm " + gradingStyles(challengeResult.status)} role="status" aria-live="polite">
          <p className="font-semibold">{gradingTitle(challengeResult.status)} — Challenge</p>
          <p className="mt-1 text-sm opacity-95">{challengeResult.message}</p>
          <p className="mt-1 text-xs opacity-80">Passed: {challengeResult.passedCount}/{challengeResult.totalCount}</p>
          <div className="mt-3 space-y-2">
            {challengeResult.cases.map((c, i) => (
              <details key={i} className="rounded-md border border-white/10 bg-black/20 p-2">
                <summary className="cursor-pointer text-xs font-medium">
                  {c.passed ? "✅" : "❌"} {c.label} <span className="opacity-70">({c.status})</span>
                </summary>
                <div className="mt-2 grid gap-2 sm:grid-cols-2">
                  <div>
                    <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide opacity-80">Expected</p>
                    <pre dir="ltr" className="overflow-auto whitespace-pre-wrap rounded bg-black/20 p-2 font-mono text-xs">{c.expectedOutput || "(খালি)"}</pre>
                  </div>
                  <div>
                    <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide opacity-80">Actual</p>
                    <pre dir="ltr" className="overflow-auto whitespace-pre-wrap rounded bg-black/20 p-2 font-mono text-xs">{c.actualOutput || "(খালি)"}</pre>
                  </div>
                </div>
                {c.input && c.input.length > 0 && <p className="mt-2 text-[11px] opacity-80">Input: <span className="font-mono">{c.input.join(", ")}</span></p>}
                {c.errorMessage && <p className="mt-2 text-[11px] whitespace-pre-wrap text-red-200">{c.errorMessage}</p>}
              </details>
            ))}
          </div>
          <p className="mt-2 text-[11px] opacity-70">Visible deterministic tests only (client-side). No hidden tests are claimed.</p>
        </div>
      )}
      {gradingResult && gradingResult.status !== "unsupported" && (
        <div
          className={"mt-3 rounded-lg border p-3 text-sm " + gradingStyles(gradingResult.status)}
          role="status"
          aria-live="polite"
        >
          <p className="font-semibold">{gradingTitle(gradingResult.status)}</p>
          <p className="mt-1 text-sm opacity-95">{gradingResult.message}</p>
          {gradingResult.status === "failed" && (
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <div>
                <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide opacity-80">Expected output</p>
                <pre dir="ltr" className="overflow-auto whitespace-pre-wrap rounded-md bg-black/20 p-2 font-mono text-xs">{gradingResult.expectedOutput || "(খালি)"}</pre>
              </div>
              <div>
                <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide opacity-80">Your output</p>
                <pre dir="ltr" className="overflow-auto whitespace-pre-wrap rounded-md bg-black/20 p-2 font-mono text-xs">{gradingResult.actualOutput || "(খালি)"}</pre>
              </div>
            </div>
          )}
          {gradingResult.status === "passed" && (
            <p className="mt-2 text-xs opacity-80">আপনি চাইলে কোড পরিবর্তন করে আবার Run/Check করতে পারেন।</p>
          )}
        </div>
      )}
    </div>
  );
}

function gradingStyles(status: GradingResult["status"]): string {
  switch (status) {
    case "passed":
      return "border-emerald-500/40 bg-emerald-950/30 text-emerald-100";
    case "failed":
      return "border-amber-500/40 bg-amber-950/30 text-amber-100";
    case "runtime-error":
    case "timeout":
      return "border-red-500/40 bg-red-950/30 text-red-100";
    default:
      return "border-white/10 bg-white/5 text-slate-100";
  }
}

function gradingTitle(status: GradingResult["status"]): string {
  switch (status) {
    case "passed":
      return "✅ Passed";
    case "failed":
      return "❌ Failed (output mismatch)";
    case "runtime-error":
      return "⚠️ Runtime error (not graded as pass)";
    case "timeout":
      return "⚠️ Timeout (not graded as pass)";
    default:
      return "ℹ️ Not auto-graded";
  }
}

function appendOutput(prev: OutputLine[], kind: OutputLine["kind"], text: string): OutputLine[] {
  if (!text) return prev;
  const next = [...prev];
  const last = next[next.length - 1];
  if (last && last.kind === kind) {
    next[next.length - 1] = { kind, text: last.text + text };
  } else {
    next.push({ kind, text });
  }
  let total = 0;
  for (const item of next) total += item.text.length;
  if (total > 30000) {
    const trimmed = next.slice(-20);
    trimmed.unshift({ kind: "stderr", text: "...(আগের আউটপুট ছোট করা হয়েছে)\n" });
    return trimmed;
  }
  return next;
}
