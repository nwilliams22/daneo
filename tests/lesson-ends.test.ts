import "fake-indexeddb/auto";
import { beforeEach, expect, it } from "vitest";
import { allSentences, moduleById, wordById } from "../src/content";
import { db } from "../src/db/db";
import { answerLesson, finishLesson, startLesson } from "../src/db/lessons";
import { clearAllProgress } from "../src/db/repo";
import {
  advanceLesson, buildLessonSteps, isIntroCard, lessonMisses, lessonRetryLimit, MAX_LESSON_RETRIES, MAX_RETRIES_PER_ITEM,
  MAX_LESSON_REVIEWS, splitLessons, STRUGGLED_REVIEW_SLOTS, type LessonRun,
} from "../src/lib/lessons";
import { learnedWords, PROOF_DAYS, struggledItems, struggledWordIds } from "../src/lib/struggled";
import { comingBack } from "../src/features/lessons/LessonReward";
import type { DrillResult, SrsCard } from "../src/types";

// BAD-852: lessons end; what was not learned is struggled with, and comes
// back in lessons until proven (shared rule with BAD-851, lib/struggled).
const module = moduleById.get("m3")!;
const [lesson, second] = splitLessons(module) as [ReturnType<typeof splitLessons>[number], ReturnType<typeof splitLessons>[number]];
const DAY = 24 * 60 * 60 * 1000;
const newRun = (id = "run-1"): LessonRun => ({ id, lessonId: lesson.id, moduleId: module.id, wordIds: lesson.wordIds,
  steps: buildLessonSteps(lesson, module, wordById, allSentences, new Set(), []),
  cursor: 0, answers: [], xp: 0, startedAt: Date.now() });
const answered = (run: LessonRun) => run.steps.filter(s => !isIntroCard(s)).length;
beforeEach(clearAllProgress);

it("a learner who misses everything still reaches the end within the retry limits", () => {
  let run = newRun();
  const base = run.steps.length;
  const asked = answered(run);
  let guard = 0;
  while (run.cursor < run.steps.length && guard++ < 1000) run = advanceLesson(run, false);
  expect(run.cursor).toBe(run.steps.length);
  // At most a third more answered steps than the lesson itself, never over 12.
  expect(run.steps.length - base).toBe(lessonRetryLimit(run));
  expect(lessonRetryLimit(run)).toBe(Math.min(MAX_LESSON_RETRIES, Math.ceil(asked / 3)));
  // No item is asked more than 1 + MAX_RETRIES_PER_ITEM times per step id.
  const counts = new Map<string, number>();
  for (const s of run.steps) counts.set(s.id, (counts.get(s.id) ?? 0) + 1);
  expect(Math.max(...counts.values())).toBeLessThanOrEqual(1 + MAX_RETRIES_PER_ITEM);
});

it("one item is retried at most twice, then the lesson moves on", () => {
  let run = newRun();
  while (isIntroCard(run.steps[run.cursor]!)) run = advanceLesson(run, true);
  const step = run.steps[run.cursor]!;
  run = advanceLesson(run, false);
  while (run.cursor < run.steps.length) run = advanceLesson(run, run.steps[run.cursor]!.id !== step.id);
  expect(run.steps.filter(s => s.id === step.id)).toHaveLength(1 + MAX_RETRIES_PER_ITEM);
  expect(run.answers.filter(a => a.stepId === step.id).every(a => !a.correct)).toBe(true);
});

it("a capped lesson finishes kindly: XP and progress kept, misses listed as coming back, the next lesson opens", async () => {
  let run = await startLesson(newRun());
  let guard = 0;
  while (run.cursor < run.steps.length && guard++ < 1000) run = await answerLesson(run.id, run.cursor, false);
  run = await finishLesson(run.id);
  expect(run.finishedAt).toBeDefined();
  expect(run.stars).toBe(1);
  expect(run.xp).toBe(20);
  expect((await db.lessonProgress.get(lesson.id))?.stars).toBe(1);
  // Taught, so its words unlock content and reviews; but not counted as learned.
  const results = await db.drillResults.toArray();
  const known = new Set((await db.knownWords.toArray()).map(r => r.wordId));
  expect(lesson.wordIds.every(id => known.has(id))).toBe(true);
  expect(lesson.wordIds.every(id => struggledWordIds(results).has(id))).toBe(true);
  // Progress counts show them as not learned yet; gating still has them.
  expect(lesson.wordIds.some(id => learnedWords(known, results).has(id))).toBe(false);
  // The end screen names each missed word once (and the letter of the
  // look-alike step, which is missed too).
  const back = comingBack(run).map(b => b.ko);
  expect(new Set(back).size).toBe(back.length);
  for (const id of lesson.wordIds) expect(back).toContain(wordById.get(id)!.ko);
});

it("a word missed and then corrected in the same lesson is still struggled with", async () => {
  let run = await startLesson(newRun());
  while (isIntroCard(run.steps[run.cursor]!)) run = await answerLesson(run.id, run.cursor, true);
  const missedId = run.steps[run.cursor]!.itemId;
  run = await answerLesson(run.id, run.cursor, false);
  while (run.cursor < run.steps.length) run = await answerLesson(run.id, run.cursor, true);
  run = await finishLesson(run.id);
  expect(lessonMisses(run).map(m => m.itemId)).toEqual([missedId]);
  const struggled = struggledItems(await db.drillResults.toArray());
  expect(struggled.map(s => s.itemId)).toEqual([missedId]);
  expect(comingBack(run).map(b => b.ko)).toEqual([wordById.get(missedId)!.ko]);
});

it("struggled items come back in the next lesson ahead of a 50-item overdue backlog", () => {
  const known = new Set(lesson.wordIds);
  // 50 overdue cards for words from other modules the learner knows.
  const others = [...wordById.keys()].filter(id => !lesson.wordIds.includes(id) && !second.wordIds.includes(id)).slice(0, 50);
  others.forEach(id => known.add(id));
  const now = Date.now();
  const backlog: SrsCard[] = others.map((itemId, i) => ({ itemId, kind: "word", due: now - (100 - i) * DAY, interval: 1, ease: 5, lapses: 0 }));
  // The struggled words were just missed: least overdue (due in a minute).
  const struggledIds = lesson.wordIds.slice(0, 3);
  const fresh: SrsCard[] = struggledIds.map(itemId => ({ itemId, kind: "word", due: now + 60_000, interval: 0, ease: 5, lapses: 1 }));
  const steps = buildLessonSteps(second, module, wordById, allSentences, known, [...backlog, ...fresh], now,
    struggledIds.map(itemId => ({ kind: "word" as const, itemId })));
  const reviews = steps.filter(s => s.review);
  expect(reviews.length).toBeLessThanOrEqual(MAX_LESSON_REVIEWS);
  for (const id of struggledIds) expect(reviews.some(s => s.itemId === id && s.struggled)).toBe(true);
  // A struggled item that is not due is labelled "still learning", not "due now".
  expect(reviews.filter(s => s.struggled).map(s => s.itemId).sort()).toEqual([...struggledIds].sort());
  // New material stays the majority.
  expect(reviews.length * 2).toBeLessThan(steps.filter(s => !isIntroCard(s)).length);
  // Without the struggled list they would not be asked at all.
  const before = buildLessonSteps(second, module, wordById, allSentences, known, [...backlog, ...fresh], now);
  expect(before.filter(s => s.review).some(s => struggledIds.includes(s.itemId))).toBe(false);
  // Reserved slots never exceed half the cap.
  const many = others.slice(0, 20).map(itemId => ({ kind: "word" as const, itemId }));
  const capped = buildLessonSteps(second, module, wordById, allSentences, known, backlog, now, many);
  expect(capped.filter(s => s.review && many.slice(0, STRUGGLED_REVIEW_SLOTS).some(m => m.itemId === s.itemId)).length)
    .toBe(STRUGGLED_REVIEW_SLOTS);
  expect(capped.filter(s => s.review)).toHaveLength(MAX_LESSON_REVIEWS);
});

it("an item leaves the list only after right answers on two later days; a same-day retry is not proof", () => {
  const t0 = new Date(2026, 11, 14, 10).getTime();
  const r = (correct: boolean, at: number): DrillResult => ({ kind: "word", itemId: "w", correct, at });
  expect(PROOF_DAYS).toBe(2);
  const sameDay = [r(false, t0), r(true, t0 + 60_000), r(true, t0 + 3_600_000)];
  expect(struggledItems(sameDay)).toHaveLength(1);
  const oneDay = [...sameDay, r(true, t0 + DAY), r(true, t0 + DAY + 1000)];
  expect(struggledItems(oneDay)[0]?.provenDays).toBe(1);
  const twoDays = [...oneDay, r(true, t0 + 2 * DAY)];
  expect(struggledItems(twoDays)).toHaveLength(0);
  // A new miss starts the count again.
  expect(struggledItems([...twoDays, r(false, t0 + 3 * DAY)])).toHaveLength(1);
  // Never missed: never listed.
  expect(struggledItems([r(true, t0)])).toHaveLength(0);
});

it("once proven, the item stops being reserved in lessons", () => {
  const t0 = Date.now() - 5 * DAY;
  const results: DrillResult[] = [
    { kind: "word", itemId: lesson.wordIds[0]!, correct: false, at: t0 },
    { kind: "word", itemId: lesson.wordIds[0]!, correct: true, at: t0 + DAY },
    { kind: "word", itemId: lesson.wordIds[0]!, correct: true, at: t0 + 2 * DAY },
  ];
  const card: SrsCard = { itemId: lesson.wordIds[0]!, kind: "word", due: Date.now() + 10 * DAY, interval: 10, ease: 5, lapses: 1 };
  const steps = buildLessonSteps(second, module, wordById, allSentences, new Set(lesson.wordIds), [card], Date.now(), struggledItems(results));
  expect(steps.some(s => s.review && s.itemId === card.itemId)).toBe(false);
});

it("a pairs miss is charged only to the word paired wrongly", async () => {
  let run = await startLesson(newRun());
  while (run.steps[run.cursor]!.kind !== "pairs") run = await answerLesson(run.id, run.cursor, true);
  const pairs = run.steps[run.cursor]!;
  const [culprit, ...innocent] = pairs.optionIds;
  const before = await db.drillResults.count();
  run = await answerLesson(run.id, run.cursor, false, [culprit!]);
  const rows = (await db.drillResults.toArray()).slice(before);
  expect(rows.filter(r => !r.correct).map(r => r.itemId)).toEqual([culprit]);
  expect(rows.filter(r => r.correct).map(r => r.itemId).sort()).toEqual([...innocent].sort());
  expect(run.answers.at(-1)).toMatchObject({ correct: false, missedItemIds: [culprit] });
  while (run.cursor < run.steps.length) run = await answerLesson(run.id, run.cursor, true);
  run = await finishLesson(run.id);
  expect(comingBack(run).map(b => b.key)).toEqual([`word:${culprit}`]);
});

it("an in-progress lesson saved by 0.1.1, with more retries queued than the limit, still finishes", async () => {
  // 0.1.1 appended every miss with no limit and recorded no missed pairs.
  const legacy = newRun("legacy");
  const answerable = legacy.steps.filter(s => !isIntroCard(s));
  const extra = Array.from({ length: 20 }, (_, i) => answerable[i % 3]!);
  legacy.steps = [...legacy.steps, ...extra];
  legacy.answers = answerable.slice(0, 20).map(s => ({ stepId: s.id, correct: false }));
  legacy.cursor = legacy.steps.length - extra.length;
  await db.lessonRuns.add(legacy);
  let run = (await db.lessonRuns.get("legacy"))!;
  const length = run.steps.length;
  // Missing every remaining step adds nothing: the old queue is already over the limit.
  while (run.cursor < run.steps.length) run = await answerLesson(run.id, run.cursor, false);
  expect(run.steps.length).toBe(length);
  run = await finishLesson(run.id);
  expect(run.finishedAt).toBeDefined();
  expect((await db.lessonProgress.get(lesson.id))?.stars).toBe(1);
});
