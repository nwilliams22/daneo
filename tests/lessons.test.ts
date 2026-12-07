import "fake-indexeddb/auto";
import { beforeEach, expect, it } from "vitest";
import { allSentences, moduleById, modulesOrdered, wordById } from "../src/content";
import { advanceLesson, buildLessonSteps, learnedWordOutcomes, splitLessons, type LessonRun } from "../src/lib/lessons";
import { db } from "../src/db/db";
import { answerLesson, finishLesson, startLesson } from "../src/db/lessons";
import { clearAllProgress, recordModuleTest, restore, snapshot } from "../src/db/repo";
import { parseSnapshot, serializeSnapshot } from "../src/lib/exportImport";
import { DEFAULT_SETTINGS } from "../src/state/settings";

const module = moduleById.get("m1")!;
const lesson = splitLessons(module)[0]!;
function newRun(): LessonRun {
  return { id: "test-run", lessonId: lesson.id, moduleId: module.id, wordIds: lesson.wordIds,
    steps: buildLessonSteps(lesson, module, wordById, allSentences, new Set(), []),
    cursor: 0, answers: [], xp: 0, startedAt: Date.now() };
}
beforeEach(clearAllProgress);
it("splits 37 and 46 words as specified, preserving all authored IDs exactly once", () => {
  expect(splitLessons(module)).toHaveLength(6);
  expect(splitLessons({ ...module, wordIds: Array.from({ length: 46 }, (_, i) => String(i)) })).toHaveLength(8);
  for (const m of modulesOrdered) {
    const lessons = splitLessons(m);
    expect(lessons.flatMap(l => l.wordIds)).toEqual(m.wordIds);
    expect(lessons).toEqual(splitLessons(m));
    expect(lessons.every(l => l.title && l.wordIds.length <= 7)).toBe(true);
  }
});
it("orders phases and gates every sentence and distractor, including feedback", () => {
  const all = newRun().steps;
  expect(all.filter(s => s.phase === "Meet")).toHaveLength(7);
  // The mixed review after the introductions keeps its old shape.
  const steps = all.filter(s => !s.intro);
  expect(steps.filter(s => s.phase === "Recognise")).toHaveLength(4);
  expect(steps.filter(s => s.phase === "Recall")).toHaveLength(4);
  expect(steps.filter(s => s.phase === "Build").map(s => s.kind)).toEqual(["tiles", "jamo", "typing"]);
  expect(steps.filter(s => s.phase === "Use it")).toHaveLength(0);
  expect(steps.filter(s => s.phase === "Mix-in")).toHaveLength(0);
  for (const m of modulesOrdered) {
    const known = new Set<string>();
    for (const l of splitLessons(m)) {
      const after = new Set([...known, ...l.wordIds]);
      const full = buildLessonSteps(l, m, wordById, allSentences, known, []);
      const sequence = full.filter(s => !s.intro);
      // Introductions all come first.
      expect(full.slice(0, full.length - sequence.length).every(s => s.intro), l.id).toBe(true);
      for (const s of full.filter(s => s.intro)) {
        expect(new Set(s.optionIds.map(id => wordById.get(id)!.ko)).size).toBe(s.optionIds.length);
        expect(s.optionIds.every(id => after.has(id))).toBe(true);
      }
      const phases = ["Meet", "Recognise", "Recall", "Build", "Use it", "Mix-in"];
      const order = sequence.map(s => phases.indexOf(s.phase));
      expect(order).toEqual([...order].sort((a, b) => a - b));
      for (const s of sequence) {
        expect(new Set(s.optionIds.map(id => wordById.get(id)!.ko)).size).toBe(s.optionIds.length);
        expect(s.optionIds.every(id => after.has(id))).toBe(true);
        if (s.kind === "role") expect(allSentences.find(x => x.id === s.itemId)!.wordIds.every(id => after.has(id))).toBe(true);
      }
      l.wordIds.forEach(id => known.add(id));
    }
  }
});
it("drills each new word two or three times right after its Meet card, before the next word (BAD-630)", () => {
  for (const m of modulesOrdered.slice(0, 10)) {
    const known = new Set<string>();
    for (const l of splitLessons(m)) {
      const steps = buildLessonSteps(l, m, wordById, allSentences, known, []);
      const intro = steps.filter(s => s.intro);
      const fresh = l.wordIds.filter(id => !known.has(id));
      expect(intro.filter(s => s.kind === "meet").map(s => s.itemId)).toEqual(fresh);
      intro.forEach((s, i) => {
        if (s.kind !== "meet") return;
        const drills: typeof intro = [];
        for (let j = i + 1; j < intro.length && intro[j]!.kind !== "meet"; j++) drills.push(intro[j]!);
        expect(drills.length, s.id).toBeGreaterThanOrEqual(2);
        expect(drills.length, s.id).toBeLessThanOrEqual(3);
        expect(drills.every(d => d.itemId === s.itemId)).toBe(true);
        expect(new Set(drills.map(d => d.kind)).size).toBe(drills.length);
      });
      l.wordIds.forEach(id => known.add(id));
    }
  }
});
it("uses only met words as intro choices once four have been met", () => {
  const steps = newRun().steps.filter(s => s.intro);
  const met = new Set<string>();
  for (const s of steps) {
    if (s.kind === "meet") { met.add(s.itemId); continue; }
    if (new Set([...met].map(id => wordById.get(id)!.en)).size >= 4)
      expect(s.optionIds.every(id => met.has(id)), s.id).toBe(true);
  }
});
it("mixes earlier and due known words without introducing unlearned review words", () => {
  const second = splitLessons(module)[1]!;
  const known = new Set(lesson.wordIds);
  const dueId = lesson.wordIds[2]!;
  const card = { itemId: dueId, kind: "word" as const, due: 0, interval: 0, ease: 0, lapses: 0 };
  const steps = buildLessonSteps(second, module, wordById, allSentences, known, [card]);
  expect(steps.filter(s => s.phase === "Mix-in").map(s => s.itemId)).toEqual([lesson.wordIds[0], dueId]);
});
it("requeues every miss until correct, awarding first-try XP only once", () => {
  let run = newRun();
  while (run.steps[run.cursor]!.kind === "meet") run = advanceLesson(run, true);
  const first = run.steps[run.cursor]!;
  run = advanceLesson(run, false);
  expect(run.steps.at(-1)).toEqual(first);
  while (run.cursor < run.steps.length - 1) run = advanceLesson(run, true);
  const xp = run.xp;
  run = advanceLesson(run, false);
  run = advanceLesson(run, true);
  expect(run.cursor).toBe(run.steps.length);
  expect(run.xp).toBe(xp);
});
it("requires recall AND typing proof; missed or untested words are shaky", () => {
  let run = newRun();
  while (run.cursor < run.steps.length) run = advanceLesson(run, true);
  const outcomes = learnedWordOutcomes(run);
  expect(outcomes.filter(o => !o.shaky).map(o => o.wordId)).toEqual(lesson.wordIds.slice(0, 1));
  const typing = run.steps.find(s => s.kind === "typing")!;
  expect(learnedWordOutcomes({ ...run, answers: [...run.answers, { stepId: typing.id, correct: false }] })[0]!.shaky).toBe(true);
});
it("resumes, persists answers, finishes atomically, and survives duplicate submissions and backup", async () => {
  let run = await startLesson(newRun());
  expect((await startLesson({ ...newRun(), id: "duplicate" })).id).toBe(run.id);
  await expect(finishLesson(run.id)).rejects.toThrow("Finish every step");
  while (run.cursor < run.steps.length) {
    const cursor = run.cursor;
    run = await answerLesson(run.id, cursor, true);
    expect((await answerLesson(run.id, cursor, true)).cursor).toBe(run.cursor);
  }
  run = await finishLesson(run.id);
  await finishLesson(run.id);
  expect(await db.knownWords.count()).toBe(7);
  // Every answered step logs one result (pairs log one per word) and earns
  // 10 XP; a clean finish adds 40.
  const answered = run.steps.filter(s => s.kind !== "meet");
  expect(await db.drillResults.count()).toBe(answered.reduce((n, s) => n + (s.kind === "pairs" ? s.optionIds.length : 1), 0));
  expect((await db.xpEvents.toArray()).reduce((sum, e) => sum + e.amount, 0)).toBe(answered.length * 10 + 40);
  expect(run.xp).toBe(answered.length * 10 + 40);
  expect((await db.lessonProgress.get(lesson.id))?.stars).toBe(2);
  expect((await db.srsCards.get(["word", lesson.wordIds[6]!]))!.due).toBeLessThanOrEqual(Date.now() + 60_000);
  expect(run.steps.find(s => s.kind === "pairs")!.optionIds).toHaveLength(5);
  expect(run.steps.find(s => s.kind === "tiles")!.tileDistractors).toHaveLength(2);
  expect(run.steps.find(s => s.kind === "jamo")!.tileDistractors).toHaveLength(2);
  const saved = parseSnapshot(serializeSnapshot(await snapshot(DEFAULT_SETTINGS)));
  expect(saved.ok).toBe(true);
  await clearAllProgress();
  if (!saved.ok) throw new Error(saved.error);
  expect(saved.snapshot.tables.lessonRuns![0]!.steps).toEqual(run.steps);
  await restore(saved.snapshot);
  expect((await db.lessonRuns.get(run.id))?.finishedAt).toBe(run.finishedAt);
  expect(await db.xpEvents.count()).toBe(answered.length + 1);
  await recordModuleTest(module.id, 79);
  expect(await db.xpEvents.count()).toBe(answered.length + 1);
  await recordModuleTest(module.id, 80);
  expect((await db.xpEvents.toArray()).reduce((sum, e) => sum + e.amount, 0)).toBe(answered.length * 10 + 40 + 50);
});

it("a six-question check grants words only on a pass and preserves stronger stars and cards", async () => {
  const { completeLessonCheck } = await import("../src/db/lessons");
  const { buildLessonCheck } = await import("../src/lib/lessons");
  const check = buildLessonCheck(lesson, wordById);
  expect(check).toHaveLength(6);
  expect(check.every(s => lesson.wordIds.includes(s.itemId) && s.optionIds.every(id => lesson.wordIds.includes(id)))).toBe(true);
  expect(await completeLessonCheck(lesson, [true, true, true, true, false, false])).toBe(false);
  expect(await db.knownWords.count()).toBe(0);
  expect(await db.lessonProgress.count()).toBe(0);
  expect(await completeLessonCheck(lesson, [true, true, true, true, true, false])).toBe(true);
  expect(await db.knownWords.count()).toBe(lesson.wordIds.length);
  const cards = await db.srsCards.toArray();
  await db.lessonProgress.update(lesson.id, { stars: 3 });
  await completeLessonCheck(lesson, Array(6).fill(true));
  expect(await db.srsCards.toArray()).toEqual(cards);
  expect((await db.lessonProgress.get(lesson.id))?.stars).toBe(3);
});

it("upgrades an existing profile to finished stars without changing learned words or the review queue", async () => {
  const { default: Dexie } = await import("dexie");
  await db.delete();
  const old = new Dexie("daneo");
  old.version(3).stores({ knownWords: "wordId, learnedAt", drillResults: "++id, kind, itemId, at, [kind+itemId], [kind+at]",
    srsCards: "[kind+itemId], due, kind", savedTranslations: "++id, savedAt", moduleTests: "moduleId, at",
    lessonRuns: "id, lessonId, startedAt", lessonProgress: "lessonId, moduleId, at", xpEvents: "id, at" });
  const words = lesson.wordIds.map(wordId => ({ wordId, learnedAt: 123 }));
  const card = { kind: "word", itemId: lesson.wordIds[0], due: 987654, interval: 20, ease: 2.5, lapses: 2 };
  await old.table("knownWords").bulkPut(words);
  await old.table("srsCards").put(card);
  old.close();
  await db.open();
  expect((await db.lessonProgress.get(lesson.id))?.stars).toBe(1);
  expect(await db.lessonProgress.count()).toBe(1);
  expect(await db.knownWords.toArray()).toEqual([...words].sort((a,b) => a.wordId.localeCompare(b.wordId)));
  expect(await db.srsCards.toArray()).toEqual([card]);
  expect(await db.xpEvents.count()).toBe(0);
});

it("a later hard replay earns three stars and XP once, with listening and typing for every word", async () => {
  const { buildHardLessonSteps } = await import("../src/lib/lessons");
  let first = await startLesson(newRun());
  while (first.cursor < first.steps.length) first = await answerLesson(first.id, first.cursor, true);
  await finishLesson(first.id);
  const before = (await db.xpEvents.toArray()).reduce((n, e) => n + e.amount, 0);
  let run = await startLesson({ ...newRun(), id: "replay", hardMode: true, steps: buildHardLessonSteps(lesson, wordById) });
  expect(run.steps.filter(s => s.kind === "typing").map(s => s.itemId)).toEqual(lesson.wordIds);
  expect(run.steps.filter(s => s.kind === "listenPick").map(s => s.itemId)).toEqual(lesson.wordIds);
  run = await answerLesson(run.id, run.cursor, false);
  while (run.cursor < run.steps.length) run = await answerLesson(run.id, run.cursor, true);
  run = await finishLesson(run.id);
  expect(run.stars).toBe(3);
  expect((await db.lessonProgress.get(lesson.id))?.stars).toBe(3);
  expect(run.xp).toBe(150); // 13 first-try answers + finish; no clean-run bonus
  await finishLesson(run.id);
  expect((await db.xpEvents.toArray()).reduce((n, e) => n + e.amount, 0) - before).toBe(150);
  const saved = parseSnapshot(serializeSnapshot(await snapshot({ ...DEFAULT_SETTINGS, dailyGoal: 100 })));
  expect(saved.ok).toBe(true);
  if (!saved.ok) throw new Error(saved.error);
  expect(saved.snapshot.settings.dailyGoal).toBe(100);
  expect(saved.snapshot.tables.lessonRuns?.find(r => r.id === "replay")?.hardMode).toBe(true);
  await clearAllProgress();
  await restore(saved.snapshot);
  expect((await db.lessonProgress.get(lesson.id))?.stars).toBe(3);
});
