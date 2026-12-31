export type PythonRunRequest = {
  type: "run";
  id: string;
  code: string;
  /** SharedArrayBuffer for synchronous stdin (Int32 control + Uint8 data). */
  stdinBuffer?: SharedArrayBuffer;
};

export type PythonInputResponse = {
  type: "input-response";
  id: string;
  value: string;
};

export type PythonTerminateRequest = {
  type: "terminate";
  id: string;
};

export type PythonWorkerCommand =
  | PythonRunRequest
  | PythonInputResponse
  | PythonTerminateRequest;

export type PythonWorkerEvent =
  | { type: "ready" }
  | { type: "stdout"; id: string; text: string }
  | { type: "stderr"; id: string; text: string }
  | { type: "input-request"; id: string; prompt: string }
  | { type: "result"; id: string; durationMs: number }
  | { type: "error"; id: string; message: string; traceback?: string }
  | { type: "timeout"; id: string }
  | { type: "terminated"; id: string }
  | { type: "runtime-error"; message: string };
