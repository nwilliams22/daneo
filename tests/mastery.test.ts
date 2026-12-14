import "fake-indexeddb/auto";
import { beforeEach, describe, expect, it } from "vitest";
import { allSentences, moduleById, wordById } from "../src/content";
import { db } from "../src/db/db";
import { answerLesson, startLesson } from "../src/db/lessons";
import { clearAllProgress } from "../src/db/repo";
import {
  buildLessonSteps, isIntroCard, LESSON_BUDGET, MAX_PRACTICE_IN_A_ROW, PRACTICE_AT, PRACTICE_LESSON_ID, PRACTICE_STEPS,
  phraseFor, practiceBacklog, practiceNext, splitLessons, type Lesson, type LessonRun,
} from "../src/lib/lessons";
import {
  carryFormat, carryOverQueue, LEGACY_MASTERED_STABILITY, LEGACY_STRONG_STABILITY, levelOf, MASTERED, masteryLevels, STRONG,
} from "../src/lib/mastery";
import { applyAnswer, dueNow } from "../src/lib/srs";
import { struggledItems } from "../src/lib/struggled";
import type { DrillResult, MasteryFormat, SrsCard } from "../src/types";
import { askedPerItem, emptyState, LEARNERS, simulate } from "./support/mastery-sim";

const DAY = 24 * 60 * 60 * 1000;
const T0 = new Date(2027, 0, 4, 10).getTime();
const at = (day: number, minutes = 0) => T0 + day * DAY + minutes * 60_000;
/** `format: null` is a row from before mastery levels. */
const row = (itemId: string, correct: boolean, day: number, format: MasteryFormat | null = "recall", kind: DrillResult["kind"] = "word", minutes = 0): DrillResult =>
  ({ kind, itemId, correct, at: at(day, minutes), ...(format ? { format } : {}) });
const level = (rows: DrillResult[], now = at(30), cards: SrsCard[] = []) => levelOf(masteryLevels(rows, cards, now), rows[0]!.kind, rows[0]!.itemId);

describe("levels (CURRICULUM §2d)", () => {
  it("a clean day moves an item up one level; more answers the same day count once", () => {
    expect(level([row("w", true, 0)])).toBe(1);
    expect(level([row("w", true, 0), row("w", true, 0, "type", "typing", 5), row("w", true, 0, "listen", "word", 9)])).toBe(1);
    expect(level([row("w", true, 0), row("w", true, 1, "type", "typing")])).toBe(2);
    expect(level([row("w", true, 0), row("w", true, 1), row("w", true, 3), row("w", true, 4)])).toBe(4);
  });

  it("mastery takes five separate days, and a word needs two kinds of exercise", () => {
    const oneFormat = [0, 1, 2, 3, 4, 5, 6].map(d => row("w", true, d, "recall"));
    expect(level(oneFormat)).toBe(STRONG);
    const twoFormats = [0, 1, 2, 3].map(d => row("w", true, d, "recall")).concat(row("w", true, 4, "type", "typing"));
    expect(level(twoFormats)).toBe(MASTERED);
    expect(level(twoFormats.slice(0, 4).concat(row("w", true, 3, "type", "typing", 30)))).toBe(4);
    // A phrase has one exercise, so one is enough.
    expect(level([0, 1, 2, 3, 4].map(d => row("p", true, d, "build", "phrase")))).toBe(MASTERED);
  });

  it("a miss moves an item down one level, never below 1, and never wipes it", () => {
    const rows = [0, 1, 2].map(d => row("w", true, d));
    expect(level(rows)).toBe(3);
    expect(level([...rows, row("w", false, 3)])).toBe(2);
    expect(level([row("w", false, 0)])).toBe(1);
    expect(level([row("w", false, 0), row("w", false, 1)])).toBe(1);
    // Right then wrong on the same day is a down day.
    expect(level([...rows, row("w", true, 3), row("w", false, 3, "recall", "word", 10)])).toBe(2);
  });

  it("struggled items stop at Strong until proven, so struggled and mastered never disagree", () => {
    // Four clean days, a miss, then clean days: 4 → 3 → 4 → 5, and while
    // struggled (proof is per exercise kind, as in BAD-852) it stays at 4.
    const rows = [0, 1, 2, 3].map(d => row("w", true, d, d % 2 ? "type" : "recall", d % 2 ? "typing" : "word"));
    const missed = [...rows, row("w", false, 4), row("w", true, 5), row("w", true, 6, "recognise")];
    const levels = masteryLevels(missed, [], at(6, 60));
    expect(levels.get("word:w")!.struggled).toBe(false);
    expect(levels.get("word:w")!.level).toBe(MASTERED);
    const halfway = masteryLevels(missed.slice(0, 6), [], at(5, 60)).get("word:w")!;
    expect(halfway.struggled).toBe(true);
    expect(halfway.level).toBeLessThanOrEqual(STRONG);
    // Across a random history, struggled ⇒ not mastered, and the struggled
    // list is exactly the struggled levels.
    for (const learner of LEARNERS) {
      const { state } = simulate(learner, 6);
      const levelsNow = masteryLevels(state.results, [...state.cards.values()], at(40));
      for (const m of levelsNow.values()) if (m.struggled) expect(m.level).toBeLessThan(MASTERED);
      const fromList = new Set(struggledItems(state.results).map(s => `${s.kind === "typing" ? "word" : s.kind}:${s.itemId}`));
      expect(new Set([...levelsNow.values()].filter(m => m.struggled).map(m => m.key))).toEqual(fromList);
    }
  }, 60_000);

  it("a word's meaning and typing answers are one item", () => {
    const levels = masteryLevels([row("w", true, 0), row("w", true, 1, "type", "typing")], [], at(2));
    expect([...levels.keys()]).toEqual(["word:w"]);
  });
});

describe("existing learners start from what they have", () => {
  it("rows from before levels keep their review card's evidence, and are not carried over", () => {
    const old = [row("w", true, 0, null), row("w", true, 3, null)];
    const card = (stability: number): SrsCard => ({ kind: "word", itemId: "w", interval: 1, ease: 5, due: at(40), lapses: 0, stability });
    expect(level(old, at(30), [card(LEGACY_MASTERED_STABILITY)])).toBe(MASTERED);
    expect(level(old, at(30), [card(LEGACY_STRONG_STABILITY)])).toBe(STRONG);
    expect(level(old, at(30), [card(2)])).toBe(2);
    const levels = masteryLevels(old, [card(2)], at(30));
    expect(levels.get("word:w")!.legacy).toBe(true);
    expect(carryOverQueue(levels)).toEqual([]);
    // A new answer does not turn an old item into a carried one.
    expect(carryOverQueue(masteryLevels([...old, row("w", true, 29)], [card(2)], at(31)))).toEqual([]);
  });

  it("an owner-like profile (10 days in, about 50 due) gets a normal next lesson, not a flood", () => {
    // Ten days of the app before BAD-854: rows carry no exercise type.
    const { state } = simulate(LEARNERS[1]!, 10, { baseline: true, start: T0 - 10 * DAY });
    for (const r of state.results) delete r.format;
    const cards = [...state.cards.values()];
    const now = at(0, 30);
    const due = dueNow(cards, now).length;
    expect(due).toBeGreaterThanOrEqual(30);
    const levels = masteryLevels(state.results, cards, now);
    // Nothing reset: every old item keeps a level of at least 1.
    expect([...levels.values()].every(m => m.level >= 1 && m.legacy)).toBe(true);
    // Old items are not carried over, so only struggled ones wait for lessons,
    // as they did before.
    expect(carryOverQueue(levels)).toEqual([]);
    expect(practiceBacklog(levels)).toBe(new Set(struggledItems(state.results).map(s => `${s.kind === "typing" ? "word" : s.kind}:${s.itemId}`)).size);
    // The next lesson takes 12 extras at most, as before.
    const next = splitLessons(moduleById.get("m3")!)[0]!;
    const steps = buildLessonSteps(next, moduleById.get("m3")!, wordById, allSentences, state.known, cards, now, struggledItems(state.results), { levels });
    expect(steps.filter(s => s.review || s.carry).length).toBeLessThanOrEqual(LESSON_BUDGET.total);
    expect(steps.some(s => s.carry)).toBe(false);
    // The fortnight after the update stays reasonable too.
    const after = simulate(LEARNERS[1]!, 14, { state, start: at(1) });
    expect(Math.max(...after.days.flatMap(d => d.answered))).toBeLessThanOrEqual(60);
    expect(after.days.reduce((n, d) => n + d.newWords, 0)).toBeGreaterThan(20);
  }, 120_000);
});

describe("the lesson budget", () => {
  const module = moduleById.get("m3")!;
  const [first, second] = splitLessons(module) as [Lesson, Lesson];
  /** Ten words taught three days ago, answered right once: all ready to carry. */
  const taught = (ids: string[], dueAt: number, days = 3) => {
    const results = ids.map(id => row(id, true, -days));
    const cards = ids.map(id => ({ ...applyAnswer(undefined, "word", id, true, new Date(at(-days)), { firstReviewLater: true }), due: dueAt }));
    return { results, cards };
  };

  it("a new-word lesson takes at most 12 extras: 6 struggled, 3 due kept, 6 carried", () => {
    const known = new Set(first.wordIds);
    const { results, cards } = taught(first.wordIds, at(40));
    const levels = masteryLevels(results, cards, at(0));
    const steps = buildLessonSteps(second, module, wordById, allSentences, known, cards, at(0), [], { levels });
    const carried = steps.filter(s => s.carry);
    expect(carried.length).toBe(Math.min(LESSON_BUDGET.carry, first.wordIds.length));
    expect(steps.filter(s => s.review || s.carry).length).toBeLessThanOrEqual(LESSON_BUDGET.total);
  });

  it("an item both carried and due is asked once, and a word's typing card does not ask it again", () => {
    const known = new Set(first.wordIds);
    const { results, cards } = taught(first.wordIds, at(-1));
    const typingCards = first.wordIds.map(id => ({ ...applyAnswer(undefined, "typing", id, true, new Date(at(-3))), due: at(-1) }));
    const levels = masteryLevels(results, [...cards, ...typingCards], at(0));
    const steps = buildLessonSteps(second, module, wordById, allSentences, known, [...cards, ...typingCards], at(0), [], { levels });
    const extras = steps.filter(s => s.review || s.carry);
    expect(extras.length).toBeGreaterThan(0);
    expect(new Set(extras.map(s => s.itemId)).size).toBe(extras.length);
    expect(extras.length).toBeLessThanOrEqual(LESSON_BUDGET.total);
  });

  it("a practice lesson has no new words and about a lesson's worth of steps", () => {
    const known = new Set([...first.wordIds, ...second.wordIds]);
    const { results, cards } = taught([...known], at(40));
    const levels = masteryLevels(results, cards, at(0));
    const practice: Lesson = { id: PRACTICE_LESSON_ID, moduleId: module.id, title: "Practice", wordIds: [] };
    const steps = buildLessonSteps(practice, module, wordById, allSentences, known, cards, at(0), [], { levels, practice: true });
    expect(steps.some(s => s.kind === "meet" || s.intro)).toBe(false);
    expect(steps.length).toBe(Math.min(PRACTICE_STEPS, known.size));
    expect(steps.every(s => s.carry)).toBe(true);
  });

  it("carried words are asked in an exercise type they have not been right in yet", () => {
    expect(carryFormat({ formats: ["recall"], level: 2 })).toBe("type");
    expect(carryFormat({ formats: [], level: 1 })).toBe("recall");
    expect(carryFormat({ formats: ["recall", "type", "listen", "recognise"], level: 3 })).toBe("recognise");
  });

  it("items rest between carries, longer as the level grows", () => {
    const rows = [row("w", true, 0), row("w", true, 1), row("w", true, 2)]; // level 3
    expect(carryOverQueue(masteryLevels(rows, [], at(3)))).toHaveLength(0);
    expect(carryOverQueue(masteryLevels(rows, [], at(4)))).toHaveLength(1);
  });

  it("enough waiting makes the next lesson a practice lesson, but never more than two in a row", () => {
    const run = (lessonId: string, finishedAt: number) => ({ lessonId, finishedAt });
    expect(practiceNext(PRACTICE_AT - 1, [])).toBe(false);
    expect(practiceNext(PRACTICE_AT, [run("m3:lesson:1", 1)])).toBe(true);
    const streak = Array.from({ length: MAX_PRACTICE_IN_A_ROW }, (_, i) => run(PRACTICE_LESSON_ID, 10 + i));
    expect(practiceNext(PRACTICE_AT, [run("m3:lesson:1", 1), ...streak])).toBe(false);
  });

  it("no lesson in two simulated weeks asks an item twice outside its own retries", () => {
    for (const learner of LEARNERS) {
      const { state } = simulate(learner, 14);
      for (const r of state.runs) expect(Math.max(0, ...askedPerItem(r as LessonRun).values())).toBeLessThanOrEqual(1);
    }
  }, 120_000);
});

describe("phrases are items too", () => {
  beforeEach(clearAllProgress);

  it("building a phrase records a phrase answer and a phrase review card, kept off the Review screen", async () => {
    const module = moduleById.get("m3")!;
    const lesson = splitLessons(module).find(l => l.phraseIds?.length)!;
    const run: LessonRun = { id: "p-1", lessonId: lesson.id, moduleId: module.id, wordIds: lesson.wordIds,
      steps: buildLessonSteps(lesson, module, wordById, allSentences, new Set(), []), cursor: 0, answers: [], xp: 0, startedAt: Date.now() };
    let r = await startLesson(run);
    while (r.cursor < r.steps.length) r = await answerLesson(r.id, r.cursor, true);
    const phraseId = lesson.phraseIds![0]!;
    const rows = await db.drillResults.where("[kind+itemId]").equals(["phrase", phraseId]).toArray();
    expect(rows).toHaveLength(1);
    expect(rows[0]!.format).toBe("build");
    const card = (await db.srsCards.get(["phrase", phraseId]))!;
    expect(card).toBeDefined();
    expect(dueNow([{ ...card, due: 0 }])).toEqual([]);
    // Every other answer carries its exercise type.
    const all = await db.drillResults.toArray();
    expect(all.every(x => x.format)).toBe(true);
    expect(levelOf(masteryLevels(all), "phrase", phraseId)).toBe(1);
    expect(r.steps.filter(s => !isIntroCard(s)).length).toBeGreaterThan(0);
  });

  it("a new phrase is carried into later lessons as a build step", () => {
    const module = moduleById.get("m3")!;
    const lessons = splitLessons(module);
    const i = lessons.findIndex(l => l.phraseIds?.length);
    const lesson = lessons[i]!;
    const next = lessons[i + 1]!;
    const phraseId = lesson.phraseIds![0]!;
    const known = new Set([...lessons.slice(0, i + 1).flatMap(l => l.wordIds), ...phraseFor(phraseId)!.wordIds]);
    const results = [row(phraseId, true, -2, "build", "phrase")];
    const levels = masteryLevels(results, [], at(0));
    const steps = buildLessonSteps(next, module, wordById, allSentences, known, [], at(0), [], { levels });
    const carried = steps.find(s => s.carry && s.itemId === phraseId);
    expect(carried?.kind).toBe("build");
    expect(carried?.blockDistractors?.length).toBeGreaterThanOrEqual(0);
  });
});

it("the simulation helper starts empty", () => {
  expect(emptyState().results).toEqual([]);
});
