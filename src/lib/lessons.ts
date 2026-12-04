import type { ConfusableItem, Module, Sentence, SrsCard, Word } from "../types";
import { unlockedSentences } from "./gating";
import { labelable } from "./roleLabel";
import { generateWordOptions } from "./distractors";
import confusablesJson from "../content/confusables.json";
import { decomposeSyllable } from "./hangul/jamo";
import { generateConfusableOptions } from "./distractors";
import { mulberry32, shuffle } from "./rng";

import type { Lesson, LessonPhase, LessonStep, LessonRun } from "../types";
export type { Lesson, LessonPhase, LessonStep, LessonRun, LessonProgress, XpEvent } from "../types";

const confusables = confusablesJson as ConfusableItem[];

/** Balanced contiguous slices: 37 → 7/6/6/6/6/6, 46 → 6/6/6/6/6/6/5/5. */
export function splitLessons(module: Module): Lesson[] {
  const count = Math.max(1, Math.round(module.wordIds.length / 6));
  const size = Math.floor(module.wordIds.length / count);
  const extra = module.wordIds.length % count;
  let offset = 0;
  return Array.from({ length: module.wordIds.length ? count : 0 }, (_, i) => {
    const wordIds = module.wordIds.slice(offset, offset + size + (i < extra ? 1 : 0));
    offset += wordIds.length;
    return { id: `${module.id}:lesson:${i + 1}`, moduleId: module.id, title: `Lesson ${i + 1}`, wordIds };
  });
}

export function buildLessonSteps(
  lesson: Lesson,
  module: Module,
  words: Map<string, Word>,
  sentences: Sentence[],
  known: Set<string>,
  cards: SrsCard[],
  now = Date.now(),
): LessonStep[] {
  const own = lesson.wordIds.map(id => words.get(id)).filter((w): w is Word => !!w);
  const newWords = own.filter(w => !known.has(w.id));
  const after = new Set([...known, ...lesson.wordIds]);
  // Distractors cannot introduce later lessons' vocabulary, even in feedback.
  const pool = [...words.values()].filter(w => after.has(w.id));
  const rng = mulberry32(lesson.id.split("").reduce((n, c) => n * 31 + c.charCodeAt(0), 0));
  const steps: LessonStep[] = [];
  const add = (phase: LessonPhase, kind: LessonStep["kind"], itemId: string) => {
    const word = words.get(itemId);
    const seenKo = new Set([word?.ko]);
    const distinctPool = pool.filter(candidate => {
      if (candidate.id === itemId) return true;
      if (seenKo.has(candidate.ko)) return false;
      seenKo.add(candidate.ko);
      return true;
    });
    steps.push({ id: `${lesson.id}:${steps.length}`, phase, kind, itemId,
      optionIds: word && kind !== "meet" && kind !== "typing"
        ? generateWordOptions(word, distinctPool, rng).map(w => w.id) : [] });
  };
  newWords.forEach(w => add("Meet", "meet", w.id));
  own.slice(0, 3).forEach((w, i) => {
    add("Recognise", i === 0 ? "listenMeaning" : "meaning", w.id);
    if (i > 0) steps.at(-1)!.face = i === 1 ? "myeongjo" : "hand";
  });
  const contrast = own.flatMap(word => [...word.ko].flatMap(char => {
    const parts = decomposeSyllable(char);
    const glyph = confusables.find(c => parts && Object.values(parts).includes(c.c));
    return glyph ? [{ word, glyph }] : [];
  }))[0];
  if (contrast) {
    add("Recognise", "confusable", contrast.word.id);
    Object.assign(steps.at(-1)!, { optionIds: [], glyphId: contrast.glyph.id,
      glyphOptionIds: generateConfusableOptions(contrast.glyph, confusables, rng).map(c => c.id) });
  }
  own.slice(0, 3).forEach((w, i) => add("Recall", i === 1 ? "listenPick" : "pick", w.id));
  const pairWords = own.filter((w, i) => own.findIndex(x => x.ko === w.ko || x.en === w.en) === i).slice(0, 5);
  if (pairWords.length) {
    add("Recall", "pairs", pairWords[0]!.id);
    steps.at(-1)!.optionIds = pairWords.map(w => w.id);
  }
  if (own[0]) {
    add("Build", "tiles", own[0].id);
    steps.at(-1)!.optionIds = [];
    steps.at(-1)!.tileDistractors = [...new Set([...own.map(w => w.ko).join(""), "가", "나", "다"])]
      .filter(c => /[가-힣]/.test(c) && !own[0]!.ko.includes(c)).slice(0, 2);
    add("Build", "typing", own[0].id);
  }
  unlockedSentences(sentences.filter(s => module.sentenceIds.includes(s.id)), after)
    .filter(labelable).slice(0, 2).forEach(s => add("Use it", "role", s.id));
  const earlier = module.wordIds.slice(0, module.wordIds.indexOf(lesson.wordIds[0]!))
    .filter(id => known.has(id));
  const due = cards.filter(c => c.due <= now && known.has(c.itemId) && words.has(c.itemId)
    && !lesson.wordIds.includes(c.itemId)).sort((a, b) => a.due - b.due).map(c => c.itemId);
  const mixed = [...new Set([earlier[0], due[0], ...earlier, ...due].filter((id): id is string => !!id))];
  mixed.slice(0, 2).forEach(id => add("Mix-in", "pick", id));
  return steps;
}

/** A miss appends the same step; there is no failing terminal state. */
export function advanceLesson(run: LessonRun, correct: boolean): LessonRun {
  const step = run.steps[run.cursor];
  if (!step || run.finishedAt) return run;
  if (step.kind === "meet") return { ...run, cursor: run.cursor + 1 };
  const firstTry = !run.answers.some(a => a.stepId === step.id);
  return { ...run, cursor: run.cursor + 1,
    steps: correct ? run.steps : [...run.steps, step],
    answers: [...run.answers, { stepId: step.id, correct }],
    xp: run.xp + (correct && firstTry ? 10 : 0) };
}

/** All taught words are learned; unproven or missed words need early review. */
export function learnedWordOutcomes(run: LessonRun) {
  return run.wordIds.map(wordId => {
    const steps = run.steps.filter(s => s.itemId === wordId || (s.kind === "pairs" && s.optionIds.includes(wordId)));
    const correctIn = (predicate: (s: LessonStep) => boolean) => steps.some(s =>
      predicate(s) && run.answers.some(a => a.stepId === s.id && a.correct));
    const missed = steps.some(s => run.answers.some(a => a.stepId === s.id && !a.correct));
    return { wordId, shaky: missed || !correctIn(s => s.phase === "Recall")
      || !correctIn(s => s.kind === "typing") };
  });
}

/** Six questions, confined to this lesson's vocabulary; no sentence exposure. */
export function buildLessonCheck(lesson: Lesson, words: Map<string, Word>): LessonStep[] {
  const own = lesson.wordIds.map(id => words.get(id)).filter((w): w is Word => !!w);
  const rng = Math.random;
  const shuffled = shuffle(own, rng);
  return Array.from({ length: 6 }, (_, i) => {
    const word = shuffled[i % shuffled.length]!;
    return { id: `${lesson.id}:check:${i}`, phase: "Recall", kind: i % 2 ? "pick" : "meaning",
      itemId: word.id, optionIds: generateWordOptions(word, own.filter(w => w.id === word.id || w.ko !== word.ko), rng).map(w => w.id) };
  });
}

/** Later runs practise every word through listening and typing, never recognition cards. */
export function buildHardLessonSteps(lesson: Lesson, words: Map<string, Word>): LessonStep[] {
  const own = lesson.wordIds.map(id => words.get(id)!);
  return own.flatMap(word => [
    { id: `${lesson.id}:listen:${word.id}`, phase: "Recall" as const, kind: "listenPick" as const,
      itemId: word.id, optionIds: generateWordOptions(word, own.filter(w => w.id === word.id || w.ko !== word.ko), Math.random).map(w => w.id) },
    { id: `${lesson.id}:type:${word.id}`, phase: "Build" as const, kind: "typing" as const, itemId: word.id, optionIds: [] },
  ]);
}
