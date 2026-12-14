import "fake-indexeddb/auto";
import { expect, it } from "vitest";
import { allSentences, moduleById, modulesOrdered, wordById } from "../src/content";
import { db } from "../src/db/db";
import v6Legacy from "../src/db/curriculumV6Legacy.json";
import { buildLessonSteps, splitLessons } from "../src/lib/lessons";
import type { KnownWord, LessonProgress, LessonRun, SrsCard, XpEvent } from "../src/types";

// Test of record for the Ring 1 regroup's migration (BAD-846): a v5 profile
// part-way through M3 opens the build where M3–M30 have authored lessons.
//
// Old M3 was six positional slices, nouns first: lessons 1–5 are done (점심 …
// 바나나, 채소 … 비빔밥, 치킨 … 소주, 주스 … 시장, 맵다 … 배부르다) and lesson
// 6 (싫다 요리하다 주문하다 만들다 싫어하다 시키다) is open half-way.

const DAY = 86_400_000;
const T0 = Date.UTC(2026, 11, 10);
const oldM3 = (v6Legacy as Record<string, string[][]>).m3!;
const opening = ["m1", "n1", "n2", "m2"].map(id => moduleById.get(id)!);
const knownIds = [...opening.flatMap(m => m.wordIds), ...oldM3.slice(0, 5).flat()];

const knownWords: KnownWord[] = knownIds.map((wordId, i) => ({ wordId, learnedAt: T0 + i * 1000 }));
const srsCards: SrsCard[] = knownIds.map((itemId, i): SrsCard => ({ kind: "word", itemId, interval: 1 + (i % 9),
  ease: 5.1 + i / 100, due: i % 3 === 0 ? T0 + 2 * DAY : T0 + (10 + i) * DAY, lapses: i % 2, stability: 2.5 + i,
  elapsedDays: i % 4, reps: 1 + (i % 5), learningSteps: 0, state: 2, lastReview: T0 + DAY }));
const xpEvents: XpEvent[] = [{ id: "earned-1", amount: 900, at: T0 + DAY }];
// The opening is finished in its v5 layout; old M3 lesson 1 earned three stars, 2–5 two.
const openingProgress: LessonProgress[] = opening.flatMap(m => splitLessons(m).map((l, i) =>
  ({ lessonId: l.id, moduleId: m.id, stars: 2, attempts: 1, at: T0 + i * 1000 })));
const m3Progress: LessonProgress[] = oldM3.slice(0, 5).map((_, i) =>
  ({ lessonId: `m3:lesson:${i + 1}`, moduleId: "m3", stars: i === 0 ? 3 : 2, attempts: i === 0 ? 4 : 1, at: T0 + (i + 1) * DAY }));
const openOld: LessonRun = { id: "open-m3", lessonId: "m3:lesson:6", moduleId: "m3", wordIds: oldM3[5]!,
  steps: [{ id: "m3:lesson:6:0", phase: "Meet", kind: "meet", itemId: oldM3[5]![0]!, optionIds: [] }],
  cursor: 0, answers: [], xp: 0, startedAt: T0 + 6 * DAY };

it("regroups a v5 profile part-way through M3: finished groups kept, next lesson teaches only what is new", async () => {
  const { default: Dexie } = await import("dexie");
  await db.delete();
  const old = new Dexie("daneo");
  old.version(5).stores({ knownWords: "wordId, learnedAt", drillResults: "++id, kind, itemId, at, [kind+itemId], [kind+at]",
    srsCards: "[kind+itemId], due, kind", savedTranslations: "++id, savedAt", moduleTests: "moduleId, at",
    lessonRuns: "id, lessonId, startedAt", lessonProgress: "lessonId, moduleId, at", xpEvents: "id, at" });
  await old.table("knownWords").bulkPut(knownWords);
  await old.table("srsCards").bulkPut(srsCards);
  await old.table("xpEvents").bulkPut(xpEvents);
  await old.table("lessonProgress").bulkPut([...openingProgress, ...m3Progress]);
  await old.table("lessonRuns").bulkPut([openOld]);
  const cardsBefore = JSON.stringify(await old.table("srsCards").toArray());
  old.close();

  await db.open();
  expect(db.verno).toBe(6);

  // Words, cards and XP are untouched; the opening's progress (not regrouped
  // in v6) is kept row for row — v5's recompute does not run again.
  expect(JSON.stringify(await db.srsCards.toArray())).toBe(cardsBefore);
  expect(await db.knownWords.count()).toBe(knownWords.length);
  expect(await db.xpEvents.toArray()).toEqual(xpEvents);
  const progress = new Map((await db.lessonProgress.toArray()).map(p => [p.lessonId, p]));
  for (const row of openingProgress) expect(progress.get(row.lessonId), row.lessonId).toEqual(row);

  // New M3: Hungry and full, Korean dishes, Put it together, Tastes are done
  // (every word known); Meat, fish, and fruit still needs 싫어하다.
  const m3 = splitLessons(moduleById.get("m3")!);
  expect(m3.slice(0, 5).map(l => l.title)).toEqual(["Hungry and full", "Korean dishes", "Put it together", "Tastes", "Meat, fish, and fruit"]);
  const m3Rows = [...progress.values()].filter(p => p.moduleId === "m3").map(p => p.lessonId).sort();
  expect(m3Rows).toEqual(["m3:lesson:1", "m3:lesson:2", "m3:lesson:3", "m3:lesson:4"]);
  // Stars carry from the old lesson that held the words: 점심 and 김치 were
  // in old lesson 1 (three stars); Tastes' words came from old lessons 2, 3 and 5.
  expect(progress.get("m3:lesson:1")).toMatchObject({ stars: 3, attempts: 4 });
  expect(progress.get("m3:lesson:3")).toMatchObject({ stars: 3 });
  expect(progress.get("m3:lesson:4")).toMatchObject({ stars: 2, attempts: 1 });

  // The path resumes at Meat, fish, and fruit and meets only 싫어하다.
  const next = modulesOrdered.flatMap(splitLessons).find(l => !progress.has(l.id))!;
  expect(next.id).toBe("m3:lesson:5");
  const meets = buildLessonSteps(next, moduleById.get("m3")!, wordById, allSentences, new Set(knownIds), srsCards, T0 + 7 * DAY)
    .filter(s => s.kind === "meet").map(s => wordById.get(s.itemId)!.ko);
  expect(meets).toEqual(["싫어하다"]);

  // The open run on old lesson 6 now points at other words: closed, nothing granted.
  expect(await db.lessonRuns.get("open-m3")).toEqual({ ...openOld, finishedAt: openOld.startedAt, closed: "curriculum" });
});
