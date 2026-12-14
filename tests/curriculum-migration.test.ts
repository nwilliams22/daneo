import "fake-indexeddb/auto";
import { expect, it } from "vitest";
import { allSentences, moduleById, modulesOrdered, wordById } from "../src/content";
import { db } from "../src/db/db";
import legacy from "../src/db/curriculumV5Legacy.json";
import { buildLessonSteps, splitLessons } from "../src/lib/lessons";
import type { DrillResult, KnownWord, LessonProgress, LessonRun, ModuleTestResult, SrsCard, XpEvent } from "../src/types";

// Test of record for the reordered opening's migration (CURRICULUM.md §2a,
// BAD-845): a profile one week in, like the owner's, opens the new build.
//
// Old M2 lesson 1 was the positional slice 일 이 삼 사 오 육 칠 (seven words;
// §2a's "일–육" undercounts it by one), so after migration N1.2 has 육 and 칠
// known and 팔 구 십 new.

const DAY = 86_400_000;
const T0 = Date.UTC(2026, 11, 7);
const oldM1 = (legacy as Record<string, string[][]>).m1!;
const oldM2Lesson1 = (legacy as Record<string, string[][]>).m2![0]!;
const knownIds = [...oldM1.flat(), ...oldM2Lesson1];

const knownWords: KnownWord[] = knownIds.map((wordId, i) => ({ wordId, learnedAt: T0 + i * 1000 }));
// Every known word has a card; every third is due now, the rest are spread
// over the coming weeks. A role card and a typing card ride along.
const srsCards: SrsCard[] = [
  ...knownIds.map((itemId, i): SrsCard => ({ kind: "word", itemId, interval: 1 + (i % 9), ease: 5.1 + i / 100,
    due: i % 3 === 0 ? T0 + 2 * DAY : T0 + (10 + i) * DAY, lapses: i % 2, stability: 2.5 + i, elapsedDays: i % 4,
    reps: 1 + (i % 5), learningSteps: 0, state: 2, lastReview: T0 + DAY })),
  { kind: "role", itemId: "s_water", interval: 3, ease: 4.9, due: T0 + 3 * DAY, lapses: 0, state: 2, lastReview: T0 },
  { kind: "typing", itemId: "w_mul", interval: 2, ease: 5.3, due: T0 + 4 * DAY, lapses: 1, state: 2, lastReview: T0 },
];
const drillResults: DrillResult[] = knownIds.map((itemId, i) => ({ id: i + 1, kind: "word", itemId, correct: i % 4 !== 0, at: T0 + i * 60_000 }));
const xpEvents: XpEvent[] = [{ id: "earned-1", amount: 480, at: T0 + DAY }, { id: "earned-2", amount: 130, at: T0 + 5 * DAY }];
const moduleTests: ModuleTestResult[] = [{ moduleId: "m1", bestPct: 92, lastPct: 88, attempts: 2, at: T0 + 3 * DAY }];
// Old M1 lesson 1 earned three stars, the rest two; old M2 lesson 1 two.
const lessonProgress: LessonProgress[] = [
  ...oldM1.map((_, i) => ({ lessonId: `m1:lesson:${i + 1}`, moduleId: "m1", stars: i === 0 ? 3 : 2, attempts: i === 0 ? 3 : 1, at: T0 + i * DAY })),
  { lessonId: "m2:lesson:1", moduleId: "m2", stars: 2, attempts: 1, at: T0 + 6 * DAY },
];
const run = (id: string, lessonId: string, moduleId: string, wordIds: string[]): LessonRun => ({
  id, lessonId, moduleId, wordIds, steps: [{ id: `${lessonId}:0`, phase: "Meet", kind: "meet", itemId: wordIds[0]!, optionIds: [] }],
  cursor: 0, answers: [], xp: 0, startedAt: T0 + 6 * DAY,
});
// Half-way through old M2 lesson 2 when the update arrives; Ring 2's S1 lesson 1 did not change.
const openOld = run("open-m2", "m2:lesson:2", "m2", (legacy as Record<string, string[][]>).m2![1]!);
const openKept = run("open-s1", "s1:lesson:1", "s1", splitLessons(moduleById.get("s1")!)[0]!.wordIds);

const byKey = <T,>(key: (x: T) => string) => (a: T, b: T) => key(a).localeCompare(key(b));

it("migrates an owner-like profile: M1 complete, N1.1 complete, N1.2 next, every review card byte-identical", async () => {
  const { default: Dexie } = await import("dexie");
  await db.delete();
  const old = new Dexie("daneo");
  old.version(4).stores({ knownWords: "wordId, learnedAt", drillResults: "++id, kind, itemId, at, [kind+itemId], [kind+at]",
    srsCards: "[kind+itemId], due, kind", savedTranslations: "++id, savedAt", moduleTests: "moduleId, at",
    lessonRuns: "id, lessonId, startedAt", lessonProgress: "lessonId, moduleId, at", xpEvents: "id, at" });
  await old.table("knownWords").bulkPut(knownWords);
  await old.table("srsCards").bulkPut(srsCards);
  await old.table("drillResults").bulkPut(drillResults);
  await old.table("xpEvents").bulkPut(xpEvents);
  await old.table("moduleTests").bulkPut(moduleTests);
  await old.table("lessonProgress").bulkPut(lessonProgress);
  await old.table("lessonRuns").bulkPut([openOld, openKept]);
  const cardsBefore = JSON.stringify((await old.table("srsCards").toArray()));
  old.close();

  await db.open();
  expect(db.verno).toBe(7);

  // Nothing keyed by word, and no XP or test result, moved by a byte.
  expect(JSON.stringify(await db.srsCards.toArray())).toBe(cardsBefore);
  expect(await db.knownWords.toArray()).toEqual([...knownWords].sort(byKey(k => k.wordId)));
  expect(await db.drillResults.toArray()).toEqual(drillResults);
  expect(await db.xpEvents.toArray()).toEqual(xpEvents);
  expect(await db.moduleTests.toArray()).toEqual(moduleTests);

  const progress = new Map((await db.lessonProgress.toArray()).map(p => [p.lessonId, p]));
  // All nine M1 lessons, both "Put it together" lessons included.
  const m1 = splitLessons(moduleById.get("m1")!);
  expect(m1).toHaveLength(9);
  for (const l of m1) expect(progress.has(l.id), l.id).toBe(true);
  // Stars carry from the old lessons that held the words: Who's who holds
  // 저/친구/사람/이름 from old lesson 1 (three stars); Hello came from old lesson 6.
  expect(progress.get("m1:lesson:2")!.stars).toBe(3);
  expect(progress.get("m1:lesson:1")!.stars).toBe(2);
  expect(progress.get("m1:lesson:5")!.stars).toBe(3);
  // N1.1 (일–오) complete; N1.2 is not.
  expect(progress.get("n1:lesson:1")).toMatchObject({ moduleId: "n1", stars: 2 });
  expect(progress.has("n1:lesson:2")).toBe(false);
  // Old M2 lesson 1's row does not survive as the new M2 lesson 1 ("When").
  expect([...progress.keys()].filter(id => !id.startsWith("m1:") && !id.startsWith("n1:"))).toEqual([]);

  // The path's next lesson is N1.2, and it introduces only what is new.
  const nextLesson = modulesOrdered.flatMap(splitLessons).find(l => !progress.has(l.id))!;
  expect(nextLesson.id).toBe("n1:lesson:2");
  const known = new Set(knownIds);
  const meets = buildLessonSteps(nextLesson, moduleById.get("n1")!, wordById, allSentences, known, srsCards, T0 + 3 * DAY)
    .filter(s => s.kind === "meet").map(s => wordById.get(s.itemId)!.ko);
  expect(meets).toEqual(["팔", "구", "십"]);

  // 나 and 고마워요 moved to M19 and stay known with their cards.
  expect(known.has("w_na") && known.has("w_gomawoyo")).toBe(true);
  expect(wordById.get("w_na")!.moduleId).toBe("m19");

  // The open run on a changed lesson is closed, granting nothing; the other is untouched.
  expect(await db.lessonRuns.get("open-m2")).toEqual({ ...openOld, finishedAt: openOld.startedAt, closed: "curriculum" });
  expect(await db.lessonRuns.get("open-s1")).toEqual(openKept);
});
