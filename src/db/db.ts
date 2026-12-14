import { requestPersistentStorage } from "./persistence";

void requestPersistentStorage();

import { migrateLegacyLessonProgress } from "./migrateLegacyLessonProgress";
import { migrateCurriculum } from "./migrateCurriculum";
import type { LessonRun, LessonProgress, XpEvent } from "../lib/lessons";
import Dexie, { type EntityTable, type Table } from "dexie";
import type {
  KnownWord,
  DrillResult,
  ModuleTestResult,
  SrsCard,
  SavedTranslation,
} from "../types";

// Learner state lives here (content ships as static JSON in /src/content).
// srsCards and savedTranslations are reserved for Phases A.2 / A.3 — the
// schema exists now so those features arrive without a migration.
export const db = new Dexie("daneo") as Dexie & {
  lessonRuns: EntityTable<LessonRun, "id">;
  lessonProgress: EntityTable<LessonProgress, "lessonId">;
  xpEvents: EntityTable<XpEvent, "id">;
  knownWords: EntityTable<KnownWord, "wordId">;
  drillResults: EntityTable<DrillResult, "id">;
  srsCards: Table<SrsCard, [string, string]>;
  savedTranslations: EntityTable<SavedTranslation, "id">;
  moduleTests: EntityTable<ModuleTestResult, "moduleId">;
};

db.version(1).stores({
  knownWords: "wordId, learnedAt",
  drillResults: "++id, kind, itemId, at, [kind+itemId], [kind+at]",
  srsCards: "[kind+itemId], due, kind",
  savedTranslations: "++id, savedAt",
});

// v2 — module-end tests (2026-08-10): one row per module, best score sticks.
db.version(2).stores({
  moduleTests: "moduleId, at",
});

// v3 — resumable lessons and an append-only XP ledger.
db.version(3).stores({
  lessonRuns: "id, lessonId, startedAt",
  lessonProgress: "lessonId, moduleId, at",
  xpEvents: "id, at",
});

// v4 — grant existing learners their finished lessons without touching words,
// review cards, test history or XP. Runs once when an older profile opens.
db.version(4).stores({}).upgrade(async tx => {
  await migrateLegacyLessonProgress(tx);
});

// v5 — the reordered opening (CURRICULUM.md §2a, BAD-845): authored lessons in
// M1 and M2, numbers modules N1 and N2, informal words moved to M19.
// v6 — Ring 1 regrouped into authored lessons (BAD-846): M3–M30.
// v7 — M31 lists its particle 마다 (BAD-863): lesson 2 gains it.
// Lesson progress in the changed modules is recomputed from known words;
// words, review cards, drill history, XP and module tests are untouched.
// A v4 profile runs both steps in one upgrade: v5 recomputes against the
// pre-v5 layout everything changed since, so v6 must not read it again as
// the v5 layout.
// The first step that runs recomputes everything changed since; the later
// steps of the same upgrade skip, and the last one clears the flag.
let recomputed = false;
db.version(5).stores({}).upgrade(async tx => {
  recomputed = true;
  await migrateCurriculum(tx, 4);
});
db.version(6).stores({}).upgrade(async tx => {
  if (recomputed) return;
  recomputed = true;
  await migrateCurriculum(tx, 5);
});
db.version(7).stores({}).upgrade(async tx => {
  if (recomputed) { recomputed = false; return; }
  await migrateCurriculum(tx, 6);
});
