"use client";

import { useSyncExternalStore } from "react";

const THEME_EVENT = "learnpython-theme-change";

function subscribe(onChange: () => void): () => void {
  window.addEventListener(THEME_EVENT, onChange);
  return () => window.removeEventListener(THEME_EVENT, onChange);
}

function getSnapshot(): boolean {
  return document.documentElement.classList.contains("dark");
}

function getServerSnapshot(): boolean {
  return false;
}

export function ThemeToggle() {
  const dark = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  function toggle() {
    const next = !dark;
    document.documentElement.classList.toggle("dark", next);
    try {
      window.localStorage.setItem("learnpython-theme", next ? "dark" : "light");
    } catch {
      // Ignore storage failures.
    }
    window.dispatchEvent(new Event(THEME_EVENT));
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={dark ? "লাইট থিম চালু করুন" : "ডার্ক থিম চালু করুন"}
      title={dark ? "লাইট থিম" : "ডার্ক থিম"}
      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-surface-elevated text-base transition-colors hover:border-accent"
    >
      <span aria-hidden="true">{dark ? "☀" : "☾"}</span>
    </button>
  );
}
