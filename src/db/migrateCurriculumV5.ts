import type { Transaction } from "dexie";
import modulesJson from "../content/modules.json";
import legacyJson from "./curriculumV5Legacy.json";
import { isTogetherLesson, splitLessons } from "../lib/lessons";
import type { LessonProgress, LessonRun, Module } from "../types";

// The reordered opening (CURRICULUM.md §2a, BAD-845). Lesson completion is
// keyed by `moduleId:lesson:N`, and in these modules N now points at other
// words, so their lesson progress is recomputed from what the learner knows.
// Everything keyed by word — knownWords, srsCards, drillResults — and XP and
// module tests are never read for writing, let alone changed.

/** The lesson layout this build writes into backups. */
export const CURRICULUM_VERSION = 5;

/** Modules whose lessons changed: new or regrouped, or lost/gained words. */
export const CURRICULUM_V5_MODULES = ["m1", "n1", "n2", "m2", "m4", "m5", "m9", "m19"];

/** Each changed module's lessons as they were before (positional slices). */
const legacy = legacyJson as Record<string, string[][]>;

/**
 * Recomputes lessonProgress for the changed modules, inside the caller's
 * transaction:
 * - a word lesson is complete when every one of its words is known;
 * - a "Put it together" lesson is complete when the word lessons of its unit
 *   (those since the previous "Put it together") are;
 * - stars are the best stars of the old lessons that held those words, at
 *   least one; attempts and time carry over from those lessons too.
 * Unfinished lesson runs whose lesson no longer teaches the same words are
 * closed without granting or removing anything.
 */
export async function migrateCurriculumV5(tx: Transaction, now = Date.now()) {
  const changed = new Set(CURRICULUM_V5_MODULES);
  const known = new Set<string>((await tx.table("knownWords").toArray()).map(row => row.wordId));
  const progressTable = tx.table<LessonProgress, string>("lessonProgress");
  const old = (await progressTable.toArray()).filter(p => changed.has(p.moduleId));

  // The old progress row behind each word, best stars first.
  const byWord = new Map<string, LessonProgress>();
  for (const row of old) {
    const n = Number(row.lessonId.split(":lesson:")[1]);
    for (const wordId of legacy[row.moduleId]?.[n - 1] ?? []) {
      const prior = byWord.get(wordId);
      if (!prior || row.stars > prior.stars) byWord.set(wordId, row);
    }
  }
  const carried = (wordIds: string[], moduleId: string, lessonId: string): LessonProgress => {
    const rows = wordIds.flatMap(id => byWord.get(id) ?? []);
    return { lessonId, moduleId,
      stars: Math.max(1, ...rows.map(r => r.stars)),
      attempts: Math.max(0, ...rows.map(r => r.attempts)),
      at: rows.length ? Math.max(...rows.map(r => r.at)) : now };
  };

  await progressTable.bulkDelete(old.map(p => p.lessonId));
  const lessons = (modulesJson as Module[]).filter(m => changed.has(m.id)).flatMap(splitLessons);
  for (const module of (modulesJson as Module[]).filter(m => changed.has(m.id))) {
    let unit: { words: string[]; complete: boolean[] } = { words: [], complete: [] };
    for (const lesson of splitLessons(module)) {
      if (isTogetherLesson(lesson)) {
        if (unit.complete.length && unit.complete.every(Boolean))
          await progressTable.put(carried(unit.words, module.id, lesson.id));
        unit = { words: [], complete: [] };
        continue;
      }
      const complete = lesson.wordIds.length > 0 && lesson.wordIds.every(id => known.has(id));
      unit.words.push(...lesson.wordIds);
      unit.complete.push(complete);
      if (complete) await progressTable.put(carried(lesson.wordIds, module.id, lesson.id));
    }
  }

  const runs = tx.table<LessonRun, string>("lessonRuns");
  const lessonById = new Map(lessons.map(l => [l.id, l]));
  for (const run of await runs.toArray()) {
    if (run.finishedAt !== undefined || !changed.has(run.moduleId)) continue;
    const lesson = lessonById.get(run.lessonId);
    const same = lesson && !isTogetherLesson(lesson) && lesson.wordIds.length === run.wordIds.length
      && lesson.wordIds.every((id, i) => run.wordIds[i] === id);
    // Finished at its own start: no study day is invented, nothing is graded.
    if (!same) await runs.put({ ...run, finishedAt: run.startedAt, closed: "curriculum" });
  }
}
