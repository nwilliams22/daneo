import { db } from "./db";
import { logDrillResult } from "./repo";
import { applyAnswer } from "../lib/srs";
import { advanceLesson, isIntroCard, learnedWordOutcomes, type LessonRun } from "../lib/lessons";

/** Every answered step was answered right at least once in the run. */
const everyStepRight = (run: LessonRun) => run.answers.every(a => a.correct || run.answers.some(b => b.stepId === a.stepId && b.correct));

export async function startLesson(run: LessonRun): Promise<LessonRun> {
  return db.transaction("rw", db.lessonRuns, async () => {
    const prior = (await db.lessonRuns.where("lessonId").equals(run.lessonId).toArray())
      .find(r => r.finishedAt === undefined);
    if (prior) return prior;
    await db.lessonRuns.add(run);
    return run;
  });
}

/** Cursor guards make double taps, reloads and two windows safe. Answer logging,
 * XP and advancement either all commit or all roll back. */
export function answerLesson(runId: string, cursor: number, correct: boolean, missedItemIds?: string[]) {
  return db.transaction("rw", [db.lessonRuns, db.drillResults, db.srsCards, db.moduleTests, db.xpEvents], async () => {
    const run = await db.lessonRuns.get(runId);
    if (!run) throw new Error("Lesson no longer exists. Return to the module and start again.");
    if (run.cursor !== cursor || run.finishedAt !== undefined) return run;
    const step = run.steps[cursor];
    if (!step) return run;
    const next = advanceLesson(run, correct, step.kind === "pairs" && !correct ? missedItemIds : undefined);
    // Build steps put phrase or sentence blocks in order. They have no review
    // card of their own (the words inside them do), so only XP is recorded.
    if (step.kind === "build") {
      if (next.xp > run.xp) await db.xpEvents.add({ id: `${run.id}:answer:${step.id}`, amount: 10, at: Date.now() });
    } else if (!isIntroCard(step)) {
      const kind = step.kind === "typing" ? "typing" : step.kind === "role" ? "role" : step.kind === "confusable" ? "confusable" : "word";
      const itemIds = step.kind === "pairs" ? step.optionIds : [step.glyphId ?? step.itemId];
      // A pairs miss is charged only to the Korean words paired wrongly
      // (BAD-852); the rest of the step was matched right. Without that record
      // (an older caller), every word is charged, as before.
      const blamed = step.kind === "pairs" && !correct && missedItemIds?.length ? new Set(missedItemIds) : undefined;
      // A due review moves its card exactly as Review would; anything the lesson
      // itself introduces gets its first review in days, not minutes.
      for (const itemId of itemIds)
        await logDrillResult({ kind, itemId, correct: blamed ? !blamed.has(itemId) : correct, firstReviewLater: !step.review });
      if (next.xp > run.xp) await db.xpEvents.add({ id: `${run.id}:answer:${step.id}`, amount: 10, at: Date.now() });
    }
    await db.lessonRuns.put(next);
    return next;
  });
}

export function finishLesson(runId: string): Promise<LessonRun> {
  return db.transaction("rw", [db.lessonRuns, db.lessonProgress, db.knownWords, db.srsCards, db.xpEvents], async () => {
    const run = await db.lessonRuns.get(runId);
    if (!run) throw new Error("Lesson no longer exists.");
    if (run.finishedAt !== undefined) return run;
    if (run.cursor < run.steps.length) throw new Error("Finish every step before completing the lesson.");
    const now = Date.now();
    for (const { wordId, shaky } of learnedWordOutcomes(run)) {
      if (!await db.knownWords.get(wordId)) await db.knownWords.put({ wordId, learnedAt: now });
      const card = await db.srsCards.get(["word", wordId]);
      // Avoid erasing an existing learner's scheduler history. A shaky word's
      // due date is brought forward without fabricating an extra drill answer.
      const scheduled = card ?? applyAnswer(undefined, "word", wordId, !shaky, new Date(now));
      await db.srsCards.put(shaky ? { ...scheduled, due: Math.min(scheduled.due, now + 60_000) } : scheduled);
    }
    // A lesson that ran out of retries (BAD-852) still finishes as a normal
    // one-star lesson: XP and progress are kept and the next lesson opens.
    // Its misses stay on the struggled-with list and come back in lessons
    // until proven (lib/struggled). Its words are still added to knownWords,
    // which means "taught" (it unlocks sentences, distractors and reviews);
    // counts of words known leave out the struggled ones.
    const clean = run.answers.every(a => a.correct);
    const bonus = 20 + (clean ? 20 : 0);
    const prior = await db.lessonProgress.get(run.lessonId);
    const stars = run.hardMode && prior && everyStepRight(run) ? 3 : clean ? 2 : 1;
    await db.lessonProgress.put({ lessonId: run.lessonId, moduleId: run.moduleId,
      stars: Math.max(prior?.stars ?? 0, stars), attempts: (prior?.attempts ?? 0) + 1, at: now });
    await db.xpEvents.add({ id: `${run.id}:finish`, amount: bonus, at: now });
    const finished = { ...run, finishedAt: now, xp: run.xp + bonus, stars };
    await db.lessonRuns.put(finished);
    return finished;
  });
}

/** A failed check grants nothing. Repeated passes preserve the best stars and
 * existing scheduler history; a check never removes learned words. */
export async function completeLessonCheck(lesson: import("../types").Lesson, answers: boolean[]) {
  if (answers.length !== 6 || answers.filter(Boolean).length < 5) return false;
  await db.transaction("rw", [db.lessonProgress, db.knownWords, db.srsCards], async () => {
    const now = Date.now();
    for (const wordId of lesson.wordIds) {
      if (!await db.knownWords.get(wordId)) await db.knownWords.put({ wordId, learnedAt: now });
      if (!await db.srsCards.get(["word", wordId]))
        await db.srsCards.put(applyAnswer(undefined, "word", wordId, true, new Date(now)));
    }
    const prior = await db.lessonProgress.get(lesson.id);
    await db.lessonProgress.put({ lessonId: lesson.id, moduleId: lesson.moduleId,
      stars: Math.max(prior?.stars ?? 0, 1), attempts: (prior?.attempts ?? 0) + 1, at: now });
  });
  return true;
}
