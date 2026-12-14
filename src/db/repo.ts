import { PASS_PCT } from "../lib/moduleTest";
import { db } from "./db";
import { CURRICULUM_VERSION, migrateCurriculum } from "./migrateCurriculum";
import { migrateLegacyLessonProgress } from "./migrateLegacyLessonProgress";
import { applyAnswer } from "../lib/srs";
import { dedupeMisses, withoutMiss } from "../lib/testMisses";
import type {
  DrillKind,
  DrillResult,
  ExportSnapshot,
  FontFace,
  MasteryFormat,
  PersistedSettings,
  ProgressCounts,
  TestMiss,
  TranslationResult,
} from "../types";

// All writes to learner state go through here. Writes happen only from
// explicit user events (never render effects) — StrictMode-safe.

/** Idempotent: re-checking a known word just refreshes learnedAt. */
export function markWordKnown(wordId: string) {
  return db.knownWords.put({ wordId, learnedAt: Date.now() });
}

export function unmarkWordKnown(wordId: string) {
  return db.knownWords.delete(wordId);
}

/** Bulk pre-marking (placement quiz) — idempotent like markWordKnown. */
export function markWordsKnown(wordIds: string[]) {
  const at = Date.now();
  return db.knownWords.bulkPut(
    wordIds.map((wordId) => ({ wordId, learnedAt: at })),
  );
}

/** The one grading funnel: records the result row AND moves the item's
 *  SRS card (creating it on first sight), atomically. Every drill and the
 *  Review session answer through here, so everything drilled is scheduled. */
export function logDrillResult(opts: {
  kind: DrillKind;
  itemId: string;
  correct: boolean;
  face?: FontFace;
  /** The exercise type, for mastery (BAD-854). */
  format?: MasteryFormat;
  /** See applyAnswer: lessons schedule a new item's first review in days. */
  firstReviewLater?: boolean;
}) {
  const { firstReviewLater, ...result } = opts;
  const row: DrillResult = { ...result, at: Date.now() };
  return db.transaction(
    "rw",
    [db.drillResults, db.srsCards, db.moduleTests],
    async () => {
      await db.drillResults.add(row);
      const existing = await db.srsCards.get([opts.kind, opts.itemId]);
      await db.srsCards.put(
        applyAnswer(existing, opts.kind, opts.itemId, opts.correct, new Date(), { firstReviewLater }),
      );
      // Getting it right anywhere — review, a drill, the practice session —
      // takes it off the module's "missed on your last test" list.
      if (opts.correct) await clearTestMiss(opts.kind, opts.itemId);
    },
  );
}

/** Caller must hold a rw transaction over moduleTests. One row per module,
 *  so the scan is bounded by the course's module count. */
async function clearTestMiss(kind: DrillKind, itemId: string) {
  for (const result of await db.moduleTests.toArray()) {
    if (!result.misses?.length) continue;
    const misses = withoutMiss(result.misses, kind, itemId);
    if (misses.length !== result.misses.length)
      await db.moduleTests.put({ ...result, misses });
  }
}

/** Records a finished module test: last score always updates, best sticks,
 *  and the attempt's misses replace whatever the previous attempt left. */
export function recordModuleTest(
  moduleId: string,
  pct: number,
  misses: TestMiss[] = [],
) {
  return db.transaction("rw", [db.moduleTests, db.xpEvents], async () => {
    const prior = await db.moduleTests.get(moduleId);
    if (pct >= PASS_PCT) await db.xpEvents.add({
      id: `module-test:${moduleId}:${(prior?.attempts ?? 0) + 1}`, amount: 50, at: Date.now(),
    });
    await db.moduleTests.put({
      moduleId,
      bestPct: Math.max(pct, prior?.bestPct ?? 0),
      lastPct: pct,
      attempts: (prior?.attempts ?? 0) + 1,
      at: Date.now(),
      misses: dedupeMisses(misses),
    });
  });
}

export function saveTranslation(result: TranslationResult) {
  return db.savedTranslations.add({ savedAt: Date.now(), result });
}

export function deleteTranslation(id: number) {
  return db.savedTranslations.delete(id);
}

/** What a reset would throw away, in the learner's terms. Read on demand —
 *  the confirm step names real numbers, not a generic warning. */
export async function progressCounts(): Promise<ProgressCounts> {
  const [knownWords, drillResults, srsCards, moduleTests, savedTranslations] =
    await Promise.all([
      db.knownWords.count(),
      db.drillResults.count(),
      db.srsCards.count(),
      db.moduleTests.count(),
      db.savedTranslations.count(),
    ]);
  return { knownWords, drillResults, srsCards, moduleTests, savedTranslations };
}

/** Empties every learner table in one transaction.
 *
 *  Iterates `db.tables` instead of a hand-written list, so a table added to
 *  the schema later is cleared too — tests/reset-progress.test.tsx seeds
 *  whatever `db.tables` holds and proves it. Clearing beats `db.delete()`:
 *  a deleted database that anything reopens by name comes back as an empty
 *  v1 schema, which is the trap scripts/visual-pass.mjs works around.
 *
 *  Profile-ready seam: when accounts land this gains a profile id and filters
 *  by it; callers keep calling resetAllProgress(). */
export function clearAllProgress() {
  return db.transaction("rw", db.tables, async () => {
    await Promise.all(db.tables.map((t) => t.clear()));
  });
}

export async function snapshot(
  settings: PersistedSettings,
): Promise<ExportSnapshot> {
  const [knownWords, drillResults, srsCards, savedTranslations, moduleTests, lessonRuns, lessonProgress, xpEvents] =
    await Promise.all([
      db.knownWords.toArray(),
      db.drillResults.toArray(),
      db.srsCards.toArray(),
      db.savedTranslations.toArray(),
      db.moduleTests.toArray(),
      db.lessonRuns.toArray(), db.lessonProgress.toArray(), db.xpEvents.toArray(),
    ]);
  return {
    version: 1,
    exportedAt: Date.now(),
    curriculum: CURRICULUM_VERSION,
    settings,
    tables: { knownWords, drillResults, srsCards, savedTranslations, moduleTests, lessonRuns, lessonProgress, xpEvents },
  };
}

/** Replaces ALL learner state with the snapshot's tables, atomically.
 *  Settings restoration is the caller's job (it lives outside Dexie). */
export async function restore(snap: ExportSnapshot) {
  await db.transaction(
    "rw",
    [
      db.knownWords,
      db.drillResults,
      db.srsCards,
      db.savedTranslations,
      db.moduleTests, db.lessonRuns, db.lessonProgress, db.xpEvents,
    ],
    async (tx) => {
      await Promise.all([
        db.knownWords.clear(),
        db.drillResults.clear(),
        db.srsCards.clear(),
        db.savedTranslations.clear(),
        db.moduleTests.clear(),
        db.lessonRuns.clear(), db.lessonProgress.clear(), db.xpEvents.clear(),
      ]);
      await Promise.all([
        db.knownWords.bulkAdd(snap.tables.knownWords),
        db.drillResults.bulkAdd(snap.tables.drillResults),
        db.srsCards.bulkAdd(snap.tables.srsCards),
        db.savedTranslations.bulkAdd(snap.tables.savedTranslations),
        db.moduleTests.bulkAdd(snap.tables.moduleTests ?? []),
        db.lessonRuns.bulkAdd(snap.tables.lessonRuns ?? []),
        db.lessonProgress.bulkAdd(snap.tables.lessonProgress ?? []),
        db.xpEvents.bulkAdd(snap.tables.xpEvents ?? []),
      ]);
      await migrateLegacyLessonProgress(tx);
      // A backup from an older lesson layout keys lessons the old way; one
      // without a layout predates the reordered opening (v5).
      if ((snap.curriculum ?? 4) < CURRICULUM_VERSION) await migrateCurriculum(tx, snap.curriculum ?? 4);
    },
  );
}
