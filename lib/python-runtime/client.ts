import type { PythonWorkerEvent } from "./protocol";

export type PythonRunStatus =
  | "idle"
  | "loading"
  | "ready"
  | "running"
  | "waiting-input"
  | "completed"
  | "error"
  | "timeout"
  | "terminated";

export type PythonRuntimeCallbacks = {
  onStatus: (status: PythonRunStatus) => void;
  onStdout: (text: string) => void;
  onStderr: (text: string) => void;
  onInputRequest: (prompt: string, respond: (value: string) => void) => void;
  onError: (message: string, traceback?: string) => void;
  onDone: () => void;
};

const DEFAULT_TIMEOUT_MS = 8000;
const MAX_RUNS_BEFORE_RECYCLE = 20;

export class PythonRuntimeClient {
  private worker: Worker | null = null;
  private runId = 0;
  private activeId: string | null = null;
  private timeoutHandle: number | null = null;
  private runCount = 0;
  private ready = false;
  private readyPromise: Promise<void> | null = null;
  private readyReject: ((err: Error) => void) | null = null;
  private stdinBuffer: SharedArrayBuffer | null = null;
  private stdinCtrl: Int32Array | null = null;
  private stdinBytes: Uint8Array | null = null;

  constructor(private callbacks: PythonRuntimeCallbacks) {}

  get isReady() {
    return this.ready;
  }

  async init(): Promise<void> {
    if (this.ready && this.worker) return;
    if (this.readyPromise) return this.readyPromise;
    this.callbacks.onStatus("loading");
    this.readyPromise = new Promise<void>((resolve, reject) => {
      this.readyReject = reject;
      try {
        this.worker = new Worker("/python-worker.js");
      } catch (err) {
        this.readyPromise = null;
        this.readyReject = null;
        reject(err);
        return;
      }
      const onMessage = (event: MessageEvent<PythonWorkerEvent>) => {
        const msg = event.data;
        if (!msg || typeof msg !== "object") return;
        if (msg.type === "ready") {
          this.ready = true;
          this.readyReject = null;
          this.callbacks.onStatus("ready");
          resolve();
          return;
        }
        if (msg.type === "runtime-error") {
          this.ready = false;
          this.readyPromise = null;
          this.readyReject = null;
          this.callbacks.onStatus("error");
          this.callbacks.onError(msg.message);
          reject(new Error(msg.message));
          return;
        }
        this.handleWorkerEvent(msg);
      };
      const onError = () => {
        const message = "Python worker crashed.";
        this.ready = false;
        this.readyPromise = null;
        const rej = this.readyReject;
        this.readyReject = null;
        this.callbacks.onStatus("error");
        this.callbacks.onError(message);
        rej?.(new Error(message));
      };
      this.worker.addEventListener("message", onMessage);
      this.worker.addEventListener("error", onError);
    });
    return this.readyPromise;
  }

  private handleWorkerEvent(msg: PythonWorkerEvent) {
    if (msg.type === "ready" || msg.type === "runtime-error") return;
    if (!("id" in msg) || msg.id !== this.activeId) return;

    switch (msg.type) {
      case "stdout":
        this.callbacks.onStdout(msg.text);
        break;
      case "stderr":
        this.callbacks.onStderr(msg.text);
        break;
      case "input-request":
        this.callbacks.onStatus("waiting-input");
        this.callbacks.onInputRequest(msg.prompt, (value: string) => {
          this.provideInput(value);
        });
        break;
      case "result":
        this.clearTimeout();
        this.activeId = null;
        this.callbacks.onStatus("completed");
        this.callbacks.onDone();
        break;
      case "error":
        this.clearTimeout();
        this.activeId = null;
        this.callbacks.onStatus("error");
        this.callbacks.onError(msg.message, msg.traceback);
        this.callbacks.onDone();
        break;
      case "timeout":
        this.clearTimeout();
        this.activeId = null;
        this.callbacks.onStatus("timeout");
        this.callbacks.onError("Execution timed out.");
        this.callbacks.onDone();
        break;
      case "terminated":
        this.clearTimeout();
        this.activeId = null;
        this.callbacks.onStatus("terminated");
        this.callbacks.onDone();
        break;
    }
  }

  private ensureStdinBuffer() {
    if (typeof SharedArrayBuffer === "undefined") return null;
    if (!this.stdinBuffer) {
      this.stdinBuffer = new SharedArrayBuffer(8 + 65536);
      this.stdinCtrl = new Int32Array(this.stdinBuffer, 0, 2);
      this.stdinBytes = new Uint8Array(this.stdinBuffer, 8);
    }
    return this.stdinBuffer;
  }

  private provideInput(value: string) {
    if (!this.stdinCtrl || !this.stdinBytes) return;
    const normalized = value.replace(/\r\n/g, "\n");
    const withNewline = normalized.endsWith("\n") ? normalized : normalized + "\n";
    const encoded = new TextEncoder().encode(withNewline);
    const len = Math.min(encoded.length, this.stdinBytes.length);
    this.stdinBytes.set(encoded.slice(0, len));
    Atomics.store(this.stdinCtrl, 1, len);
    Atomics.store(this.stdinCtrl, 0, 1); // ready
    Atomics.notify(this.stdinCtrl, 0, 1);
    this.callbacks.onStatus("running");
  }

  cancelInput() {
    if (!this.stdinCtrl) return;
    Atomics.store(this.stdinCtrl, 0, 2); // cancelled
    Atomics.notify(this.stdinCtrl, 0, 1);
  }

  async run(code: string, timeoutMs = DEFAULT_TIMEOUT_MS): Promise<void> {
    await this.init();
    if (!this.worker) throw new Error("Python worker unavailable");

    // Recycle worker occasionally to avoid memory growth / stuck state.
    if (this.runCount >= MAX_RUNS_BEFORE_RECYCLE) {
      this.recycleWorker();
      await this.init();
      if (!this.worker) throw new Error("Python worker unavailable");
    }

    const id = String(++this.runId);
    this.activeId = id;
    this.runCount += 1;
    this.clearTimeout();
    this.callbacks.onStatus("running");

    const stdinBuffer = this.ensureStdinBuffer();
    if (stdinBuffer && this.stdinCtrl) {
      Atomics.store(this.stdinCtrl, 0, 0);
      Atomics.store(this.stdinCtrl, 1, 0);
    }

    this.timeoutHandle = window.setTimeout(() => {
      if (this.activeId === id) {
        this.terminate("timeout");
      }
    }, timeoutMs);

    this.worker.postMessage({ type: "run", id, code, stdinBuffer: stdinBuffer ?? undefined });
  }

  terminate(reason: "timeout" | "terminated" = "terminated") {
    this.clearTimeout();
    this.cancelInput();
    const id = this.activeId;
    this.activeId = null;
    const rej = this.readyReject;
    this.readyReject = null;
    this.readyPromise = null;
    this.ready = false;
    if (this.worker) {
      try {
        this.worker.postMessage({ type: "terminate", id });
      } catch {}
      this.worker.terminate();
      this.worker = null;
    }
    if (rej) rej(new Error("Runtime terminated."));
    if (id) {
      this.callbacks.onStatus(reason === "timeout" ? "timeout" : "terminated");
      if (reason === "timeout") {
        this.callbacks.onError("Execution timed out (সময়সীমা অতিক্রম করেছে)। সম্ভবত infinite loop বা খুব দীর্ঘ কাজ চলছে।");
      }
      this.callbacks.onDone();
    }
  }

  private recycleWorker() {
    if (this.worker) {
      try { this.worker.terminate(); } catch {}
    }
    this.worker = null;
    this.ready = false;
    this.readyPromise = null;
    this.runCount = 0;
  }

  private clearTimeout() {
    if (this.timeoutHandle !== null) {
      window.clearTimeout(this.timeoutHandle);
      this.timeoutHandle = null;
    }
  }

  dispose() {
    this.clearTimeout();
    this.cancelInput();
    this.activeId = null;
    const rej = this.readyReject;
    this.readyReject = null;
    this.readyPromise = null;
    this.ready = false;
    if (this.worker) {
      try { this.worker.terminate(); } catch {}
      this.worker = null;
    }
    rej?.(new Error("Runtime disposed."));
  }
}
