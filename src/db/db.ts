import { requestPersistentStorage } from "./persistence";

void requestPersistentStorage();

import { migrateLegacyLessonProgress } from "./migrateLegacyLessonProgress";
import { migrateCurriculumV5 } from "./migrateCurriculumV5";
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
// M1 and M2, numbers modules N1 and N2, informal words moved to M19. Lesson
// progress in the changed modules is recomputed from known words; words,
// review cards, drill history, XP and module tests are untouched.
db.version(5).stores({}).upgrade(async tx => {
  await migrateCurriculumV5(tx);
});
