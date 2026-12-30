"use client";

import { useMemo, useState } from "react";
import { useProgress } from "./progress-provider";

export function LessonNotes({
  lessonId,
  lessonTitle,
}: {
  lessonId: string;
  lessonTitle: string;
}) {
  const { notes, saveNote, removeNote } = useProgress();
  const [draft, setDraft] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState("");

  const lessonNotes = useMemo(() => {
    return Object.values(notes)
      .filter((note) => note.lessonId === lessonId)
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }, [notes, lessonId]);

  function addNote() {
    const text = draft.trim();
    if (!text) return;
    saveNote({ lessonId, text });
    setDraft("");
  }

  function startEdit(id: string, text: string) {
    setEditingId(id);
    setEditingText(text);
  }

  function saveEdit() {
    if (!editingId) return;
    const text = editingText.trim();
    if (!text) return;
    saveNote({ id: editingId, lessonId, text });
    setEditingId(null);
    setEditingText("");
  }

  return (
    <section className="mt-8 rounded-xl border border-border bg-surface-elevated p-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold">আমার নোট</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            এই lesson-এর জন্য আপনার ব্যক্তিগত নোট (এই ব্রাউজারে সংরক্ষিত)।
          </p>
        </div>
        <span className="text-xs text-muted-foreground">{lessonNotes.length} নোট</span>
      </div>

      <div className="mt-4">
        <label htmlFor={`note-${lessonId}`} className="sr-only">
          {lessonTitle} এর জন্য নোট
        </label>
        <textarea
          id={`note-${lessonId}`}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          rows={4}
          maxLength={5000}
          placeholder="এই lesson সম্পর্কে আপনার নোট লিখুন..."
          className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm outline-none transition-colors focus:border-accent"
        />
        <div className="mt-2 flex items-center justify-between gap-3">
          <p className="text-xs text-muted-foreground">সর্বোচ্চ ৫০০০ অক্ষর। খালি নোট সংরক্ষণ হবে না।</p>
          <button
            type="button"
            onClick={addNote}
            className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-accent-foreground transition-opacity hover:opacity-90"
          >
            নোট সংরক্ষণ করুন
          </button>
        </div>
      </div>

      <div className="mt-5 space-y-3">
        {lessonNotes.length === 0 ? (
          <p className="rounded-lg bg-surface p-3 text-sm text-muted-foreground">
            এখনো কোনো নোট নেই। উপরের বাক্সে লিখে সংরক্ষণ করুন।
          </p>
        ) : (
          lessonNotes.map((note) => (
            <div key={note.id} className="rounded-lg border border-border bg-surface p-3">
              {editingId === note.id ? (
                <div>
                  <textarea
                    value={editingText}
                    onChange={(e) => setEditingText(e.target.value)}
                    rows={4}
                    maxLength={5000}
                    className="w-full rounded-lg border border-border bg-surface-elevated px-3 py-2 text-sm outline-none transition-colors focus:border-accent"
                  />
                  <div className="mt-2 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={saveEdit}
                      className="rounded-lg bg-accent px-3 py-1.5 text-sm font-medium text-accent-foreground"
                    >
                      আপডেট করুন
                    </button>
                    <button
                      type="button"
                      onClick={() => { setEditingId(null); setEditingText(""); }}
                      className="rounded-lg border border-border px-3 py-1.5 text-sm font-medium"
                    >
                      বাতিল
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <p className="whitespace-pre-wrap text-sm text-foreground">{note.text}</p>
                  <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                    <span>আপডেট: {new Date(note.updatedAt).toLocaleString("bn-BD")}</span>
                    <button
                      type="button"
                      onClick={() => startEdit(note.id, note.text)}
                      className="font-medium text-accent hover:underline"
                    >
                      এডিট
                    </button>
                    <button
                      type="button"
                      onClick={() => removeNote(note.id)}
                      className="font-medium text-red-600 hover:underline dark:text-red-400"
                    >
                      মুছুন
                    </button>
                  </div>
                </>
              )}
            </div>
          ))
        )}
      </div>
    </section>
  );
}
