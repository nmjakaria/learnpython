/* Python execution worker (Phase 4A).
 * Runs Pyodide (WASM) in an isolated Web Worker.
 * No filesystem/network/browser/Node APIs are exposed to learner code.
 * Communication: postMessage with typed {type,...} objects only.
 */
let pyodide = null;
let readyPromise = null;
let currentId = null;
let cancelled = false;

const PYODIDE_VERSION = "0.27.7";
const PYODIDE_BASE = `https://cdn.jsdelivr.net/pyodide/v${PYODIDE_VERSION}/full/`;
const MAX_OUTPUT_CHARS = 20000;

function post(msg) {
  self.postMessage(msg);
}

function safeText(value) {
  if (typeof value !== "string") return String(value ?? "");
  if (value.length > MAX_OUTPUT_CHARS) {
    return value.slice(0, MAX_OUTPUT_CHARS) + "\n...[output truncated]";
  }
  return value;
}

async function loadRuntime() {
  if (readyPromise) return readyPromise;
  readyPromise = (async () => {
    importScripts(`${PYODIDE_BASE}pyodide.js`);
    pyodide = await loadPyodide({ indexURL: PYODIDE_BASE });
    // Minimal Python-side helpers: capture stdout/stderr, provide input hook,
    // and block obvious host escape modules. Worker has no DOM/cookies/localStorage;
    // blocking js/pyodide/network modules reduces escape surface further.
    await pyodide.runPythonAsync(`
import sys, builtins, js as _jsbridge

class _LPStream:
    def __init__(self, kind):
        self.kind = kind
        self._buf = ""
    def write(self, s):
        if s is None:
            return 0
        s = str(s)
        if not s:
            return 0
        self._buf += s
        if "\n" in self._buf or len(self._buf) >= 1024:
            self.flush()
        return len(s)
    def flush(self):
        if self._buf:
            _jsbridge.__lp_emit(self.kind, self._buf)
            self._buf = ""
    def isatty(self):
        return False

sys.stdout = _LPStream("stdout")
sys.stderr = _LPStream("stderr")

def _lp_input(prompt=""):
    prompt = "" if prompt is None else str(prompt)
    if prompt:
        _jsbridge.__lp_emit("stdout", prompt)
    return _jsbridge.__lp_input(prompt)

builtins.input = _lp_input

_blocked = {
    'js','pyodide','pyodide_js','_pyodide','micropip','pyodide.ffi','ffi',
    'socket','urllib','http','ftplib','smtplib','xmlrpc','webbrowser','ctypes',
    'subprocess','multiprocessing','ssl','requests'
}
_real_import = builtins.__import__
def _safe_import(name, globals=None, locals=None, fromlist=(), level=0):
    root = (name or '').split('.')[0]
    if root in _blocked or name in _blocked:
        raise ImportError(f"'{name}' module এই learning runtime-এ উপলব্ধ নয়")
    return _real_import(name, globals, locals, fromlist, level)
builtins.__import__ = _safe_import
for _m in list(sys.modules.keys()):
    _root = _m.split('.')[0]
    if _root in _blocked or _m in _blocked:
        try:
            del sys.modules[_m]
        except Exception:
            pass
`);
    post({ type: "ready" });
  })().catch((err) => {
    const message = err && err.message ? err.message : String(err);
    post({ type: "runtime-error", message: "Python runtime লোড করা যায়নি। " + message });
    throw err;
  });
  return readyPromise;
}

function installBridges(id, stdinBuffer) {
  let totalOut = 0;
  self.__lp_emit = (kind, text) => {
    if (currentId !== id || cancelled) return;
    totalOut += text.length;
    const payload = totalOut > MAX_OUTPUT_CHARS
      ? (text.slice(0, Math.max(0, MAX_OUTPUT_CHARS - (totalOut - text.length))) + "\n...[output truncated]")
      : text;
    post({ type: kind, id, text: payload });
    if (totalOut > MAX_OUTPUT_CHARS) {
      throw new Error("__LP_OUTPUT_LIMIT__");
    }
  };

  self.__lp_input = (prompt) => {
    if (currentId !== id || cancelled) {
      throw new Error("__LP_CANCELLED__");
    }
    // SAB path (synchronous blocking in worker).
    if (stdinBuffer && typeof SharedArrayBuffer !== "undefined" && stdinBuffer instanceof SharedArrayBuffer) {
      const ctrl = new Int32Array(stdinBuffer, 0, 2); // [status, byteLength]
      Atomics.store(ctrl, 0, 0); // waiting
      Atomics.store(ctrl, 1, 0);
      post({ type: "input-request", id, prompt: String(prompt || "") });
      // Wait until main thread provides input (status becomes 1) or cancels (2).
      while (Atomics.load(ctrl, 0) === 0) {
        Atomics.wait(ctrl, 0, 0, 100); // poll-ish wait so we can notice cancellation
        if (currentId !== id || cancelled) {
          Atomics.store(ctrl, 0, 2);
          throw new Error("__LP_CANCELLED__");
        }
      }
      const status = Atomics.load(ctrl, 0);
      if (status === 2) {
        throw new Error("__LP_CANCELLED__");
      }
      const len = Atomics.load(ctrl, 1);
      const bytes = new Uint8Array(stdinBuffer, 8, Math.max(0, len));
      return new TextDecoder().decode(bytes.slice(0, len));
    }
    // No SAB available.
    throw new Error("__LP_INPUT_UNAVAILABLE__");
  };
}

async function runCode(msg) {
  const { id, code, stdinBuffer } = msg;
  currentId = id;
  cancelled = false;
  await loadRuntime();
  installBridges(id, stdinBuffer);

  // Expose bridges for this run.
  self.__lp_emit_bridge = self.__lp_emit;
  self.__lp_input_bridge = self.__lp_input;

  // Reset user-visible globals while keeping runtime hooks.
  try {
    await pyodide.runPythonAsync(`
# clear user-defined names but keep internals
_keep = {'__name__','__doc__','__package__','__loader__','__spec__','__builtins__','sys','builtins','_jsbridge'}
for _k in list(globals().keys()):
    if _k not in _keep and not _k.startswith('_LP') and not _k.startswith('_lp_') and not _k.startswith('_safe_') and _k != '_blocked' and _k != '_real_import' and _k != '_jsbridge':
        try:
            del globals()[_k]
        except Exception:
            pass
`);
  } catch {
    // ignore reset issues
  }

  // Hooks are installed through the _jsbridge module; no globals exposed.
  await pyodide.runPythonAsync(`
import sys, builtins, js as _jsbridge
class _LPStream:
    def __init__(self, kind):
        self.kind = kind
        self._buf = ""
    def write(self, s):
        if s is None:
            return 0
        s = str(s)
        if not s:
            return 0
        self._buf += s
        if "\n" in self._buf or len(self._buf) >= 1024:
            self.flush()
        return len(s)
    def flush(self):
        if self._buf:
            _jsbridge.__lp_emit(self.kind, self._buf)
            self._buf = ""
    def isatty(self):
        return False
sys.stdout = _LPStream("stdout")
sys.stderr = _LPStream("stderr")
def _lp_input(prompt=""):
    prompt = "" if prompt is None else str(prompt)
    if prompt:
        _jsbridge.__lp_emit("stdout", prompt)
    return _jsbridge.__lp_input(prompt)
builtins.input = _lp_input
`);

  try {
    await pyodide.runPythonAsync(code);
    try { await pyodide.runPythonAsync("sys.stdout.flush(); sys.stderr.flush()"); } catch {}
    if (currentId === id && !cancelled) {
      post({ type: "result", id, durationMs: 0 });
    }
  } catch (err) {
    try { await pyodide.runPythonAsync("sys.stdout.flush(); sys.stderr.flush()"); } catch {}
    if (currentId !== id || cancelled) return;
    const msgText = err && err.message ? err.message : String(err);
    if (msgText.includes("__LP_CANCELLED__")) {
      post({ type: "terminated", id });
      return;
    }
    if (msgText.includes("__LP_INPUT_UNAVAILABLE__")) {
      post({ type: "error", id, message: "এই ব্রাউজার/পরিবেশে input() সমর্থিত নয় (SharedArrayBuffer unavailable)। Cross-origin isolation (COOP/COEP) প্রয়োজন।", traceback: "" });
      return;
    }
    if (msgText.includes("__LP_OUTPUT_LIMIT__")) {
      post({ type: "error", id, message: "আউটপুট সীমা অতিক্রম করেছে (execution stopped)।", traceback: "" });
      return;
    }
    post({ type: "error", id, message: "Python error", traceback: safeText(msgText) });
  } finally {
    if (currentId === id) currentId = null;
  }
}

self.onmessage = async (event) => {
  const msg = event.data || {};
  try {
    if (msg.type === "terminate") {
      cancelled = true;
      currentId = null;
      // Worker will be terminated by main thread; nothing else safe to do.
      return;
    }
    if (msg.type === "run") {
      await runCode(msg);
      return;
    }
    // input-response is handled via SAB by main thread; no message needed.
  } catch (err) {
    const message = err && err.message ? err.message : String(err);
    if (msg && msg.id) post({ type: "error", id: msg.id, message, traceback: "" });
    else post({ type: "runtime-error", message });
  }
};

// Start loading immediately so first run is faster.
loadRuntime().catch(() => {});
