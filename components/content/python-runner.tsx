"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { PythonRuntimeClient, type PythonRunStatus } from "@/lib/python-runtime/client";

type RunnerProps = {
  getCode: () => string;
  onResetCode?: () => void;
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

export function PythonRunner({ getCode, onResetCode }: RunnerProps) {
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
  const clientRef = useRef<PythonRuntimeClient | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const outputRef = useRef<HTMLDivElement | null>(null);
  const mountedRef = useRef(true);
  const responderRef = useRef<((value: string) => void) | null>(null);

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
  }, [output, errorText]);

  function ensureClient() {
    if (clientRef.current) return clientRef.current;
    clientRef.current = new PythonRuntimeClient({
      onStatus: (s) => {
        if (!mountedRef.current) return;
        setStatus(s);
        if (s !== "waiting-input") setInputPrompt(null);
      },
      onStdout: (text) => {
        if (!mountedRef.current) return;
        setOutput((prev) => appendOutput(prev, "stdout", text));
      },
      onStderr: (text) => {
        if (!mountedRef.current) return;
        setOutput((prev) => appendOutput(prev, "stderr", text));
      },
      onInputRequest: (prompt, respond) => {
        if (!mountedRef.current) return;
        setInputPrompt(prompt);
        setInputValue("");
        responderRef.current = respond;
      },
      onError: (message, traceback) => {
        if (!mountedRef.current) return;
        const parts = [message, traceback].filter(Boolean).join("\n");
        setErrorText(parts || "অজানা ত্রুটি।");
      },
      onDone: () => {
        if (!mountedRef.current) return;
        responderRef.current = null;
      },
    });
    return clientRef.current;
  }

  async function handleRun() {
    if (status === "running" || status === "waiting-input" || status === "loading") return;
    setOutput([]);
    setErrorText(null);
    setInputPrompt(null);
    setInputValue("");
    responderRef.current = null;
    const client = ensureClient();
    try {
      await client.run(getCode());
    } catch (err) {
      if (!mountedRef.current) return;
      const message = err instanceof Error ? err.message : String(err);
      // Ignore expected termination/dispose races (e.g. Reset during load).
      if (message === "Runtime terminated." || message === "Runtime disposed.") return;
      setStatus("error");
      setErrorText(message);
    }
  }

  function handleReset() {
    clientRef.current?.terminate("terminated");
    clientRef.current?.dispose();
    clientRef.current = null;
    responderRef.current = null;
    setStatus("idle");
    setOutput([]);
    setErrorText(null);
    setInputPrompt(null);
    setInputValue("");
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
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center rounded-md border border-white/15 px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:bg-white/10"
        >
          Reset
        </button>
        <span className="text-xs text-slate-400" aria-live="polite">
          {STATUS_LABEL[status]}
        </span>
        {sabAvailable === false && (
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
            <p className="text-slate-500">কোড চালাতে Run চাপুন।</p>
          )}
          {output.length === 0 && (status === "running" || status === "loading") && !errorText && (
            <p className="text-slate-400">চলছে…</p>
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
    </div>
  );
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
