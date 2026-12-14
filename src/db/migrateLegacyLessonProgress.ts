import type { Transaction } from "dexie";
import modulesJson from "../content/modules.json";
import { splitLessons } from "../lib/lessons";
import type { Module } from "../types";

/** Grants checklist-era completion within the caller's transaction.
 * Existing progress wins; words, review history and XP are never rewritten. */
export async function migrateLegacyLessonProgress(tx: Transaction) {
  const known = new Set<string>((await tx.table("knownWords").toArray()).map(row => row.wordId));
  for (const module of modulesJson as Module[]) {
    for (const lesson of splitLessons(module)) {
      // A "Put it together" lesson has no words; v5 grants it from its unit.
      if (lesson.wordIds.length && lesson.wordIds.every(id => known.has(id)) && !await tx.table("lessonProgress").get(lesson.id)) {
        await tx.table("lessonProgress").put({ lessonId: lesson.id, moduleId: module.id,
          stars: 1, attempts: 0, at: Date.now() });
      }
    }
  }
}
