import "fake-indexeddb/auto";
import { expect, it } from "vitest";
import { allSentences, moduleById, wordById } from "../src/content";
import { db } from "../src/db/db";
import v7Legacy from "../src/db/curriculumV7Legacy.json";
import { buildLessonSteps, splitLessons } from "../src/lib/lessons";
import type { KnownWord, LessonProgress, LessonRun } from "../src/types";

// Test of record for M31 listing 마다 (BAD-863): a v6 profile that finished
// M31 lessons 1–3 and has lesson 2 open again in another run. Lesson 2 gains
// 마다, so it reopens and meets only 마다; lessons 1 and 3 keep their stars.

const T0 = Date.UTC(2026, 11, 14);
const oldM31 = (v7Legacy as Record<string, string[][]>).m31!;
const knownIds = oldM31.slice(0, 3).flat();
const knownWords: KnownWord[] = knownIds.map((wordId, i) => ({ wordId, learnedAt: T0 + i * 1000 }));
const progress: LessonProgress[] = [0, 1, 2].map(i =>
  ({ lessonId: `m31:lesson:${i + 1}`, moduleId: "m31", stars: 3 - i, attempts: 1 + i, at: T0 + i * 1000 }));
const openOld: LessonRun = { id: "open-m31", lessonId: "m31:lesson:2", moduleId: "m31", wordIds: oldM31[1]!,
  steps: [{ id: "m31:lesson:2:0", phase: "Meet", kind: "meet", itemId: oldM31[1]![0]!, optionIds: [] }],
  cursor: 0, answers: [], xp: 0, startedAt: T0 + 5000 };

it("adds 마다 to M31 lesson 2 without losing a v6 learner's progress", async () => {
  const { default: Dexie } = await import("dexie");
  await db.delete();
  const old = new Dexie("daneo");
  old.version(6).stores({ knownWords: "wordId, learnedAt", drillResults: "++id, kind, itemId, at, [kind+itemId], [kind+at]",
    srsCards: "[kind+itemId], due, kind", savedTranslations: "++id, savedAt", moduleTests: "moduleId, at",
    lessonRuns: "id, lessonId, startedAt", lessonProgress: "lessonId, moduleId, at", xpEvents: "id, at" });
  await old.table("knownWords").bulkPut(knownWords);
  await old.table("lessonProgress").bulkPut(progress);
  await old.table("lessonRuns").bulkPut([openOld]);
  old.close();

  await db.open();
  expect(db.verno).toBe(7);
  expect(await db.knownWords.count()).toBe(knownWords.length);

  const rows = new Map((await db.lessonProgress.toArray()).map(p => [p.lessonId, p]));
  expect([...rows.keys()].sort()).toEqual(["m31:lesson:1", "m31:lesson:3"]);
  expect(rows.get("m31:lesson:1")).toMatchObject({ stars: 3, attempts: 1 });
  expect(rows.get("m31:lesson:3")).toMatchObject({ stars: 1, attempts: 3 });
  // The open run taught the old lesson 2, so it is closed, not graded.
  expect(await db.lessonRuns.get("open-m31")).toEqual({ ...openOld, finishedAt: openOld.startedAt, closed: "curriculum" });

  const m31 = moduleById.get("m31")!;
  const lesson2 = splitLessons(m31)[1]!;
  expect(lesson2.wordIds).toEqual([...oldM31[1]!, "w_p_mada"]);
  const meets = buildLessonSteps(lesson2, m31, wordById, allSentences, new Set(knownIds), [], T0 + 86_400_000)
    .filter(s => s.kind === "meet").map(s => wordById.get(s.itemId)!.ko);
  expect(meets).toEqual(["마다"]);
});
