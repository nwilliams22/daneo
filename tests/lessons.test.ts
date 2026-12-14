import "fake-indexeddb/auto";
import { beforeEach, expect, it, vi } from "vitest";
import { allSentences, moduleById, modulesOrdered, wordById } from "../src/content";
import { advanceLesson, buildLessonSteps, lessonReviewQuota, learnedWordOutcomes, splitLessons, type LessonRun } from "../src/lib/lessons";
import { db } from "../src/db/db";
import { answerLesson, finishLesson, startLesson } from "../src/db/lessons";
import { clearAllProgress, recordModuleTest, restore, snapshot } from "../src/db/repo";
import { parseSnapshot, serializeSnapshot } from "../src/lib/exportImport";
import { DEFAULT_SETTINGS } from "../src/state/settings";
import type { SrsCard } from "../src/types";
import { applyAnswer } from "../src/lib/srs";

// A module that still slices its lessons by position: Ring 1 has authored
// lessons since BAD-845/BAD-846 (see the authored-lesson tests at the end),
// so this is Ring 2's first module, whose lesson 1 is seven words like old M3's.
const module = moduleById.get("m31")!;
const lesson = splitLessons(module)[0]!;
function newRun(): LessonRun {
  return { id: "test-run", lessonId: lesson.id, moduleId: module.id, wordIds: lesson.wordIds,
    steps: buildLessonSteps(lesson, module, wordById, allSentences, new Set(), []),
    cursor: 0, answers: [], xp: 0, startedAt: Date.now() };
}
beforeEach(clearAllProgress);
it("splits 37 and 46 words as specified, preserving all authored IDs exactly once", () => {
  expect(splitLessons({ ...module, wordIds: Array.from({ length: 37 }, (_, i) => String(i)) })).toHaveLength(6);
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
  // A "Put it together" sentence may use any earlier module's words
  // (CURRICULUM §2a), so its role step is checked against those too.
  const earlier = new Set<string>();
  for (const m of modulesOrdered) {
    const known = new Set<string>();
    for (const l of splitLessons(m)) {
      const after = new Set([...known, ...l.wordIds]);
      const full = buildLessonSteps(l, m, wordById, allSentences, known, []).filter(s => s.phase !== "Mix-in");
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
        if (s.kind === "role") expect(allSentences.find(x => x.id === s.itemId)!.wordIds.every(id => after.has(id) || earlier.has(id))).toBe(true);
      }
      l.wordIds.forEach(id => known.add(id));
    }
    m.wordIds.forEach(id => earlier.add(id));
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
  const mixed = steps.filter(s => s.phase === "Mix-in");
  expect(mixed.map(s => s.itemId).sort()).toEqual([lesson.wordIds[0], dueId].sort());
  expect(mixed.find(s => s.itemId === dueId)!.review).toBe(true);
  expect(mixed.find(s => s.itemId === lesson.wordIds[0])!.review).toBeUndefined();
});
it("requeues a miss (within the retry limits), awarding first-try XP only once", () => {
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
it("requires recall proof, and typing proof where the lesson typed the word; missed words are shaky", () => {
  let run = newRun();
  while (run.cursor < run.steps.length) run = advanceLesson(run, true);
  // A clean run proves every word (BAD-840: untyped words are no longer shaky).
  expect(learnedWordOutcomes(run).every(o => !o.shaky)).toBe(true);
  const typing = run.steps.find(s => s.kind === "typing")!;
  const outcomes = learnedWordOutcomes({ ...run, answers: [...run.answers, { stepId: typing.id, correct: false }] });
  expect(outcomes.find(o => o.wordId === typing.itemId)!.shaky).toBe(true);
  expect(outcomes.filter(o => o.shaky)).toHaveLength(1);
  // With no recall answer on record, a word is unproven.
  const word = lesson.wordIds.find(id => id !== typing.itemId)!;
  const recall = new Set(run.steps.filter(s => s.phase === "Recall" && (s.itemId === word || s.optionIds.includes(word))).map(s => s.id));
  const noRecall = { ...run, answers: run.answers.filter(a => !recall.has(a.stepId)) };
  expect(learnedWordOutcomes(noRecall).find(o => o.wordId === word)!.shaky).toBe(true);
});
it("schedules what a lesson introduces days ahead, not minutes; a missed item still comes back soon", async () => {
  const now = new Date("2026-12-14T10:00:00Z");
  const later = applyAnswer(undefined, "word", "w_x", true, now, { firstReviewLater: true });
  expect(later.due - now.getTime()).toBeGreaterThanOrEqual(86_400_000);
  const plain = applyAnswer(undefined, "word", "w_x", true, now);
  expect(plain.due - now.getTime()).toBeLessThan(3_600_000);
  const missed = applyAnswer(undefined, "word", "w_x", false, now, { firstReviewLater: true });
  expect(missed.due - now.getTime()).toBeLessThan(3_600_000);
  // An existing card (a due review) moves as Review moves it.
  const existing = applyAnswer(undefined, "word", "w_x", true, new Date(now.getTime() - 3 * 86_400_000));
  expect(applyAnswer(existing, "word", "w_x", true, now, { firstReviewLater: true }))
    .toEqual(applyAnswer(existing, "word", "w_x", true, now));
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
  // A clean lesson's words come back in days, not minutes (BAD-840).
  expect((await db.srsCards.get(["word", lesson.wordIds[6]!]))!.due).toBeGreaterThan(Date.now() + 20 * 3_600_000);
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

// BAD-840: due reviews are a real share of every lesson, not one or two.
/** A real FSRS card reviewed once a week ago, then made due at `due`. */
const card = (kind: SrsCard["kind"], itemId: string, due: number): SrsCard =>
  ({ ...applyAnswer(undefined, kind, itemId, true, new Date(Date.now() - 7 * 86_400_000)), due });
/** Every word of every module before `m`, plus the first lesson of `m`, as known. */
function backlog(count: number) {
  // The first positional module with seven lessons, as M4 was before the
  // reordered opening (BAD-845) moved words out of it.
  const m = modulesOrdered.filter(x => !x.lessons && splitLessons(x).length >= 7)[0]!;
  const target = splitLessons(m)[1]!;
  const before = modulesOrdered.slice(0, modulesOrdered.indexOf(m)).flatMap(x => x.wordIds)
    .concat(splitLessons(m)[0]!.wordIds).filter(id => wordById.has(id));
  const known = new Set(before);
  const ids = before.slice(0, count);
  return { m, target, known, cards: ids.map((id, i) => card("word", id, 1_000 + i)) };
}
it("takes half of what is due, at least six, at most twelve, never more than due", () => {
  expect([0, 1, 3, 6, 9, 12, 15, 20, 24, 30, 50, 400].map(lessonReviewQuota))
    .toEqual([0, 1, 3, 6, 6, 6, 8, 10, 12, 12, 12, 12]);
});
it("mixes the most overdue reviews into a lesson, up to the quota, spread between new words", () => {
  const { m, target, known, cards } = backlog(50);
  const steps = buildLessonSteps(target, m, wordById, allSentences, known, cards, 10_000);
  const reviews = steps.filter(s => s.review);
  expect(reviews).toHaveLength(12);
  // Oldest due first: the twelve cards due earliest.
  expect(reviews.map(s => s.itemId).sort()).toEqual(cards.slice(0, 12).map(c => c.itemId).sort());
  // Interleaved: some come before the last new word is met, none before the first.
  const firstMeet = steps.findIndex(s => s.kind === "meet");
  const lastMeet = steps.map(s => s.kind).lastIndexOf("meet");
  const at = reviews.map(r => steps.indexOf(r));
  expect(Math.min(...at)).toBeGreaterThan(firstMeet);
  expect(at.some(i => i < lastMeet)).toBe(true);
  // Never between a Meet card and its own drills.
  steps.forEach((s, i) => { if (s.kind === "meet") expect(steps[i + 1]!.itemId, s.id).toBe(s.itemId); });
  // New material still leads: reviews are under a third of the lesson.
  expect(reviews.length / steps.length).toBeLessThan(1 / 3);
});
it("asks each due card in its own format so the answer moves that card", () => {
  const { m, target, known } = backlog(0);
  const [w1, w2] = [...known];
  const role = allSentences.find(s => s.wordIds.length && s.wordIds.every(id => known.has(id))
    && s.ko.some(c => c.role));
  const cards = [card("word", w1!, 1), card("typing", w2!, 2), card("gap", "g_x", 3), card("font", "f_x", 4)];
  if (role) cards.push(card("role", role.id, 5));
  const reviews = buildLessonSteps(target, m, wordById, allSentences, known, cards, 10).filter(s => s.review);
  expect(reviews.find(s => s.itemId === w1)!.kind).toMatch(/^(pick|meaning)$/);
  expect(reviews.find(s => s.itemId === w2)!.kind).toBe("typing");
  // Gap and lettering cards need the Review screen's drills.
  expect(reviews.some(s => s.itemId === "g_x" || s.itemId === "f_x")).toBe(false);
});
it("leaves out cards not yet due, unknown words and the lesson's own words", () => {
  const { m, target, known } = backlog(0);
  const [w1] = [...known];
  const cards = [card("word", w1!, 99_999), card("word", "w_not_a_word", 1), card("word", target.wordIds[0]!, 1)];
  expect(buildLessonSteps(target, m, wordById, allSentences, known, cards, 10).filter(s => s.review)).toHaveLength(0);
});
it("drains a backlog of 50 over successive lessons, at most twelve at a time", async () => {
  // Real time passes between lessons, so each lesson's own new words (due
  // again within minutes, FSRS learning steps) join the queue as they would.
  vi.useFakeTimers({ toFake: ["Date"] });
  try {
    const { m, known, cards: seeded } = backlog(50);
    await db.srsCards.bulkPut(seeded);
    for (const id of known) await db.knownWords.put({ wordId: id, learnedAt: 0 });
    const dueCounts: number[] = [];
    for (const l of splitLessons(m).slice(1, 7)) {
      vi.setSystemTime(Date.now() + 2 * 3_600_000);
      const cards = await db.srsCards.toArray();
      const now = Date.now();
      dueCounts.push(cards.filter(c => c.due <= now).length);
      const k = new Set((await db.knownWords.toArray()).map(r => r.wordId));
      let run = await startLesson({ id: `drain-${l.id}`, lessonId: l.id, moduleId: m.id, wordIds: l.wordIds,
        steps: buildLessonSteps(l, m, wordById, allSentences, k, cards, now), cursor: 0, answers: [], xp: 0, startedAt: now });
      expect(run.steps.filter(s => s.review).length).toBeLessThanOrEqual(12);
      while (run.cursor < run.steps.length) run = await answerLesson(run.id, run.cursor, true);
      await finishLesson(run.id);
    }
    // Twelve a lesson, and what each lesson teaches waits days before its
    // first review, so the queue really shrinks: 50 → 38 → 26 → 14 → 7 → 1.
    // (Before BAD-840 lessons fed it a dozen items within minutes.)
    expect(dueCounts).toEqual([50, 38, 26, 14, 7, 1]);
  } finally { vi.useRealTimers(); }
});

it("passing every M31 check stores exactly the module's words and one progress row per lesson", async () => {
  // Mirrors the Android lesson-path journey's DB readback: the app teaches
  // module.wordIds, not every word tagged moduleId "m31".
  const { completeLessonCheck } = await import("../src/db/lessons");
  const lessons = splitLessons(module);
  for (const l of lessons) expect(await completeLessonCheck(l, Array(6).fill(true))).toBe(true);
  expect((await db.knownWords.toArray()).map(k => k.wordId).sort()).toEqual([...module.wordIds].sort());
  expect(await db.lessonProgress.count()).toBe(lessons.length);
});
