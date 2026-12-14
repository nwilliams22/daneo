// Mastery simulation (BAD-854): two weeks of lessons for a good, an average
// and a struggling learner, run through the app's own lesson builder, answer
// recording, review scheduler and mastery rule, with a fake clock.
//
//   MASTERY_SIM_OUT=/path/table.txt npx vitest run tests/mastery-sim.test.ts
//
// writes the day-by-day table there; without it, the test only checks the bounds.
// (Content loads through Vite, so this runs under Vitest, not plain tsx.)

import { allSentences, modulesOrdered, wordById } from "../../src/content";
import {
  advanceLesson, buildLessonSteps, isIntroCard, learnedWordOutcomes, PRACTICE_LESSON_ID, practiceBacklog, practiceNext,
  splitLessons, stepAnswerRows, type Lesson, type LessonRun,
} from "../../src/lib/lessons";
import { masteryLevels, MASTERED } from "../../src/lib/mastery";
import { applyAnswer } from "../../src/lib/srs";
import { struggledItems } from "../../src/lib/struggled";
import { mulberry32 } from "../../src/lib/rng";
import type { DrillResult, Module, SrsCard } from "../../src/types";

export interface Learner { name: string; /** Chance of a right answer at level 0..5. */ accuracy: readonly number[]; lessonsPerDay: number }
export const LEARNERS: Learner[] = [
  { name: "good", accuracy: [0.93, 0.95, 0.96, 0.97, 0.98, 0.99], lessonsPerDay: 3 },
  { name: "average", accuracy: [0.82, 0.86, 0.9, 0.93, 0.95, 0.97], lessonsPerDay: 2 },
  { name: "struggling", accuracy: [0.62, 0.68, 0.75, 0.82, 0.88, 0.92], lessonsPerDay: 2 },
];

export interface DayStats {
  day: number;
  lessons: number;
  practiceLessons: number;
  /** Answered steps per lesson, including retries. */
  answered: number[];
  newWords: number;
  /** Items taught since levels existed and not mastered yet, at the end of the day. */
  unmastered: number;
  mastered: number;
  struggled: number;
  /** Most times one item was asked in one lesson outside its own retries. */
  maxAskedPerLesson: number;
}

export interface SimState { results: DrillResult[]; cards: Map<string, SrsCard>; known: Set<string>; runs: LessonRun[]; done: Set<string> }
export const emptyState = (): SimState => ({ results: [], cards: new Map(), known: new Set(), runs: [], done: new Set() });

const DAY = 24 * 60 * 60 * 1000;
/** Local 09:00 on day `d` after the start. */
export const dayStart = (start: number, d: number) => { const t = new Date(start + d * DAY); t.setHours(9, 0, 0, 0); return t.getTime(); };

const PATH: { lesson: Lesson; module: Module }[] = modulesOrdered.flatMap(module => splitLessons(module).map(lesson => ({ lesson, module })));

/** Runs one lesson (new or practice) start to finish at `now`; returns the run. */
export function runLesson(state: SimState, learner: Learner, now: number, rng: () => number, baseline = false): LessonRun {
  const cards = [...state.cards.values()];
  const levels = masteryLevels(state.results, cards, now);
  const practice = !baseline && practiceNext(practiceBacklog(levels), state.runs);
  const next = PATH.find(p => !state.done.has(p.lesson.id));
  const practiceLesson: Lesson = { id: PRACTICE_LESSON_ID, moduleId: next?.module.id ?? PATH.at(-1)!.module.id, title: "Practice", wordIds: [] };
  const { lesson, module } = practice || !next ? { lesson: practiceLesson, module: next?.module ?? PATH.at(-1)!.module } : next;
  const steps = buildLessonSteps(lesson, module, wordById, allSentences, state.known, cards, now,
    struggledItems(state.results), baseline ? {} : { levels, practice: lesson.id === PRACTICE_LESSON_ID });
  let run: LessonRun = { id: `run-${state.runs.length}`, lessonId: lesson.id, moduleId: module.id, wordIds: lesson.wordIds,
    steps, cursor: 0, answers: [], xp: 0, startedAt: now };
  let t = now;
  while (run.cursor < run.steps.length) {
    const step = run.steps[run.cursor]!;
    t += 8_000;
    if (isIntroCard(step)) { run = advanceLesson(run, true); continue; }
    const level = levels.get(`${step.kind === "build" ? "phrase" : step.kind === "role" ? "role" : step.kind === "confusable" ? "confusable" : "word"}:${step.glyphId ?? step.itemId}`)?.level ?? 0;
    const correct = rng() < learner.accuracy[level]!;
    for (const row of stepAnswerRows(step, correct)) {
      state.results.push({ kind: row.kind, itemId: row.itemId, correct: row.correct, at: t, format: row.format });
      const key = `${row.kind}:${row.itemId}`;
      state.cards.set(key, applyAnswer(state.cards.get(key), row.kind, row.itemId, row.correct, new Date(t), { firstReviewLater: row.firstReviewLater }));
    }
    run = advanceLesson(run, correct);
  }
  // finishLesson, without Dexie.
  for (const { wordId, shaky } of learnedWordOutcomes(run)) {
    state.known.add(wordId);
    const key = `word:${wordId}`;
    const scheduled = state.cards.get(key) ?? applyAnswer(undefined, "word", wordId, !shaky, new Date(t));
    state.cards.set(key, shaky ? { ...scheduled, due: Math.min(scheduled.due, t + 60_000) } : scheduled);
  }
  run = { ...run, finishedAt: t };
  state.runs.push(run);
  if (lesson.id !== PRACTICE_LESSON_ID) state.done.add(lesson.id);
  return run;
}

/** Times each item was asked in a run, outside retries of the same step. */
export function askedPerItem(run: LessonRun): Map<string, number> {
  const seen = new Set<string>();
  const counts = new Map<string, number>();
  for (const s of run.steps) {
    if (seen.has(s.id) || isIntroCard(s) || !(s.review || s.carry)) continue;
    seen.add(s.id);
    const key = s.glyphId ?? s.itemId;
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return counts;
}

/** `baseline`: the app before BAD-854, no carry-over and no practice lessons. */
export function simulate(learner: Learner, days = 14, opts: { state?: SimState; start?: number; seed?: number; baseline?: boolean } = {}): { days: DayStats[]; state: SimState } {
  const state = opts.state ?? emptyState();
  const start = opts.start ?? new Date(2027, 0, 4).getTime();
  const rng = mulberry32(opts.seed ?? 854);
  const out: DayStats[] = [];
  for (let d = 0; d < days; d++) {
    const knownBefore = state.known.size;
    const stats: DayStats = { day: d + 1, lessons: 0, practiceLessons: 0, answered: [], newWords: 0, unmastered: 0, mastered: 0, struggled: 0, maxAskedPerLesson: 0 };
    for (let l = 0; l < learner.lessonsPerDay; l++) {
      const run = runLesson(state, learner, dayStart(start, d) + l * 40 * 60_000, rng, opts.baseline);
      stats.lessons++;
      if (run.lessonId === PRACTICE_LESSON_ID) stats.practiceLessons++;
      stats.answered.push(run.steps.filter(s => !isIntroCard(s)).length);
      stats.maxAskedPerLesson = Math.max(stats.maxAskedPerLesson, ...askedPerItem(run).values(), 0);
    }
    stats.newWords = state.known.size - knownBefore;
    const levels = masteryLevels(state.results, [...state.cards.values()], dayStart(start, d) + 14 * 60 * 60_000);
    for (const m of levels.values()) {
      if (m.legacy) continue;
      if (m.level >= MASTERED) stats.mastered++; else stats.unmastered++;
      if (m.struggled) stats.struggled++;
    }
    out.push(stats);
  }
  return { days: out, state };
}

export function printTable(learner: Learner, rows: DayStats[], label = ""): string {
  const lines = [`\n${learner.name} learner, ${learner.lessonsPerDay} lessons a day${label}`,
    "day | lessons (practice) | answered steps per lesson | new words | unmastered | struggled | mastered"];
  for (const r of rows)
    lines.push(`${String(r.day).padStart(3)} | ${r.lessons} (${r.practiceLessons})${" ".repeat(14)} | ${r.answered.join(", ").padEnd(25)} | ${String(r.newWords).padStart(9)} | ${String(r.unmastered).padStart(10)} | ${String(r.struggled).padStart(9)} | ${String(r.mastered).padStart(8)}`);
  const all = rows.flatMap(r => r.answered);
  lines.push(`total new words ${rows.reduce((n, r) => n + r.newWords, 0)}, practice lessons ${rows.reduce((n, r) => n + r.practiceLessons, 0)} of ${rows.reduce((n, r) => n + r.lessons, 0)}, answered steps per lesson ${Math.min(...all)}–${Math.max(...all)} (mean ${Math.round(all.reduce((a, b) => a + b, 0) / all.length)})`);
  return lines.join("\n");
}
