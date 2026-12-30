import {
  getAllLessonLocations,
  getLessonDocument,
  getLessonId,
  getProjects,
  lessonHref,
  projectHref,
} from "./index";
import type { ContentBlock, LessonDocument } from "./types";

export interface SearchResult {
  kind: "lesson" | "project";
  href: string;
  title: string;
  context: string;
  snippet: string;
  score: number;
}

export interface PracticeItem {
  key: string;
  title: string;
  description?: string;
  difficulty?: "basic" | "intermediate" | "advanced";
  lessonId: string;
  lessonTitle: string;
  href: string;
  moduleTitle: string;
  chapterTitle: string;
  moduleSlug: string;
  chapterSlug: string;
}

function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

function pushText(parts: string[], value: unknown) {
  if (typeof value === "string") {
    const v = value.trim();
    if (v) parts.push(v);
  }
}

function blockText(block: ContentBlock): string[] {
  const parts: string[] = [];
  switch (block.type) {
    case "paragraph":
      pushText(parts, block.text);
      break;
    case "heading":
      pushText(parts, block.text);
      break;
    case "list":
      for (const item of block.items) pushText(parts, item);
      break;
    case "callout":
      pushText(parts, block.title);
      pushText(parts, block.text);
      break;
    case "code":
      // Skip code content from learner text search (not meaningful prose); keep filename.
      pushText(parts, block.filename);
      break;
    case "exercise":
      pushText(parts, block.title);
      pushText(parts, block.description);
      for (const h of block.hints ?? []) pushText(parts, h);
      for (const c of block.checklist ?? []) pushText(parts, c);
      break;
    case "quiz":
      pushText(parts, block.question);
      for (const o of block.options) pushText(parts, o);
      pushText(parts, block.explanation);
      break;
    case "trace":
      pushText(parts, block.title);
      for (const c of block.columns) pushText(parts, c);
      for (const row of block.rows) for (const cell of row) pushText(parts, cell);
      break;
    case "diagram":
      pushText(parts, block.caption);
      // diagram content is ASCII/structural; skip to avoid noise
      break;
  }
  return parts;
}

function lessonSearchText(doc: LessonDocument): string {
  const parts: string[] = [];
  pushText(parts, doc.title);
  pushText(parts, doc.subtitle);
  for (const p of doc.prerequisites) pushText(parts, p);
  for (const b of doc.intro) parts.push(...blockText(b));
  for (const section of doc.sections) {
    pushText(parts, section.title);
    for (const b of section.blocks) parts.push(...blockText(b));
  }
  for (const s of doc.summary) pushText(parts, s);
  for (const t of doc.tasks) pushText(parts, t);
  for (const q of doc.quiz) {
    pushText(parts, q.question);
    for (const o of q.options) pushText(parts, o);
    pushText(parts, q.explanation);
  }
  return parts.join(" \n ");
}

interface SearchEntry {
  result: Omit<SearchResult, "snippet" | "score">;
  haystack: string;
  haystackLower: string;
}

let cachedEntries: SearchEntry[] | null = null;

function getEntries(): SearchEntry[] {
  if (cachedEntries) return cachedEntries;
  const entries: SearchEntry[] = [];

  for (const loc of getAllLessonLocations()) {
    const doc = getLessonDocument(loc.module.slug, loc.chapter.slug, loc.lesson.slug);
    if (!doc) continue;
    const haystack = lessonSearchText(doc);
    entries.push({
      result: {
        kind: "lesson",
        href: lessonHref(loc.module.slug, loc.chapter.slug, loc.lesson.slug),
        title: doc.title,
        context: `${loc.module.title} · ${loc.chapter.title}`,
      },
      haystack,
      haystackLower: normalize(haystack),
    });
  }

  for (const project of getProjects()) {
    const haystack = [
      project.title,
      project.description ?? "",
      project.level ?? "",
    ].join(" \n ");
    entries.push({
      result: {
        kind: "project",
        href: projectHref(project.slug),
        title: project.title,
        context: "প্রজেক্ট",
      },
      haystack,
      haystackLower: normalize(haystack),
    });
  }

  cachedEntries = entries;
  return entries;
}

function makeSnippet(haystack: string, haystackLower: string, needle: string): string {
  const idx = haystackLower.indexOf(needle);
  if (idx < 0) return haystack.slice(0, 140).trim();
  const start = Math.max(0, idx - 45);
  const end = Math.min(haystack.length, idx + needle.length + 95);
  let snippet = haystack.slice(start, end).replace(/\s+/g, " ").trim();
  if (start > 0) snippet = "…" + snippet;
  if (end < haystack.length) snippet = snippet + "…";
  return snippet;
}

export function searchContent(query: string, limit = 30): SearchResult[] {
  const q = normalize(query);
  if (!q) return [];
  const terms = q.split(" ").filter(Boolean);
  if (terms.length === 0) return [];

  const results: SearchResult[] = [];
  for (const entry of getEntries()) {
    let score = 0;
    let allMatch = true;
    for (const term of terms) {
      if (!entry.haystackLower.includes(term)) {
        allMatch = false;
        break;
      }
    }
    if (!allMatch) continue;

    const titleLower = normalize(entry.result.title);
    for (const term of terms) {
      if (titleLower.includes(term)) score += 10;
      // count occurrences roughly (capped)
      let pos = 0;
      let hits = 0;
      while (hits < 8) {
        const found = entry.haystackLower.indexOf(term, pos);
        if (found < 0) break;
        hits += 1;
        score += 1;
        pos = found + term.length;
      }
    }

    results.push({
      ...entry.result,
      score,
      snippet: makeSnippet(entry.haystack, entry.haystackLower, terms[0]),
    });
  }

  results.sort((a, b) => b.score - a.score || a.title.localeCompare(b.title, "bn"));
  return results.slice(0, limit);
}

export function getPracticeCatalog(): PracticeItem[] {
  const items: PracticeItem[] = [];
  for (const loc of getAllLessonLocations()) {
    const doc = getLessonDocument(loc.module.slug, loc.chapter.slug, loc.lesson.slug);
    if (!doc) continue;
    const lessonId = getLessonId(loc.module.slug, loc.chapter.slug, loc.lesson.slug);
    const href = lessonHref(loc.module.slug, loc.chapter.slug, loc.lesson.slug);

    const collect = (blocks: ContentBlock[], prefix: string) => {
      blocks.forEach((block, index) => {
        if (block.type !== "exercise") return;
        items.push({
          key: `${lessonId}::${prefix}::${index}`,
          title: block.title,
          description: block.description,
          difficulty: block.difficulty,
          lessonId,
          lessonTitle: doc.title,
          href,
          moduleTitle: loc.module.title,
          chapterTitle: loc.chapter.title,
          moduleSlug: loc.module.slug,
          chapterSlug: loc.chapter.slug,
        });
      });
    };

    collect(doc.intro, "intro");
    doc.sections.forEach((section) => collect(section.blocks, `section-${section.id}`));
  }
  return items;
}

