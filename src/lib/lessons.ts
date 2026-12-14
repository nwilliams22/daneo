import type { ConfusableItem, Module, Sentence, SrsCard, Word } from "../types";
import { pickWordOrderSentences } from "./lessonSentences";
import { generateWordOptions } from "./distractors";
import confusablesJson from "../content/confusables.json";
import { decomposeSyllable, isSyllable, SPLIT_JONG } from "./hangul/jamo";
import { generateConfusableOptions } from "./distractors";
import { mulberry32, shuffle, type Rng } from "./rng";

import type { Lesson, LessonFace, LessonPhase, LessonStep, LessonRun } from "../types";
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
  const add = (phase: LessonPhase, kind: LessonStep["kind"], itemId: string, from = pool) => {
    const word = words.get(itemId);
    const seenKo = new Set([word?.ko]);
    const distinctPool = from.filter(candidate => {
      if (candidate.id === itemId) return true;
      if (seenKo.has(candidate.ko)) return false;
      seenKo.add(candidate.ko);
      return true;
    });
    steps.push({ id: `${lesson.id}:${steps.length}`, phase, kind, itemId,
      optionIds: word && kind !== "meet" && kind !== "typing"
        ? generateWordOptions(word, distinctPool, rng).map(w => w.id) : [] });
  };
  // Owner's option B (BAD-630): each new word is drilled straight after it is
  // introduced, two or three quick formats, before the next word is met.
  // The mixed review of every word follows, as before.
  const met = new Set(known);
  newWords.forEach((w, i) => {
    const first = steps.length;
    add("Meet", "meet", w.id);
    met.add(w.id);
    // Choices come from words already met, padded from this lesson's words
    // only while there are too few to fill four options.
    const metPool = pool.filter(c => met.has(c.id));
    const introPool = new Set(metPool.map(c => c.en)).size >= 4 ? metPool
      : [...metPool, ...pool.filter(c => !met.has(c.id))];
    add("Recognise", i % 2 === 0 ? "listenMeaning" : "meaning", w.id, introPool);
    add("Recall", i % 2 === 0 ? "pick" : "listenPick", w.id, introPool);
    const syllables = [...w.ko.normalize("NFC")].filter(isSyllable);
    if (syllables.length >= 2 && syllables.length === [...w.ko.normalize("NFC")].length) {
      add("Build", "tiles", w.id);
      steps.at(-1)!.optionIds = [];
      steps.at(-1)!.tileDistractors = tileDistractors(w, own);
    }
    steps.slice(first).forEach(s => { s.intro = true; });
  });
  own.slice(0, 3).forEach((w, i) => add("Recognise", i === 0 ? "listenMeaning" : "meaning", w.id));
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
    steps.at(-1)!.tileDistractors = tileDistractors(own[0], own);
  }
  const builder = jamoBuildTarget(own);
  if (builder) {
    add("Build", "jamo", builder.id);
    steps.at(-1)!.optionIds = [];
    steps.at(-1)!.tileDistractors = jamoDistractors(builder.ko, rng);
  }
  if (own[0]) add("Build", "typing", own[0].id);
  pickWordOrderSentences(sentences, known, lesson.wordIds, mulberry32(fnv1a(lesson.id))).forEach(s => add("Use it", "role", s.id));
  const earlier = module.wordIds.slice(0, module.wordIds.indexOf(lesson.wordIds[0]!))
    .filter(id => known.has(id));
  const due = cards.filter(c => c.due <= now && known.has(c.itemId) && words.has(c.itemId)
    && !lesson.wordIds.includes(c.itemId)).sort((a, b) => a.due - b.due).map(c => c.itemId);
  const mixed = [...new Set([earlier[0], due[0], ...earlier, ...due].filter((id): id is string => !!id))];
  mixed.slice(0, 2).forEach(id => add("Mix-in", "pick", id));
  return assignLessonFaces(steps, known, rng);
}

/** 32-bit FNV-1a. The older `n * 31 + c` seed above overflows float
 *  precision on long ids, so neighbouring lessons can share a seed; it is
 *  kept as is so existing lessons do not change their questions. */
function fnv1a(text: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193);
  return h >>> 0;
}

/** Two syllables from the lesson's other words that are not in `word`. */
function tileDistractors(word: Word, own: Word[]): string[] {
  return [...new Set([...own.map(w => w.ko).join(""), "가", "나", "다"])]
    .filter(c => /[가-힣]/.test(c) && !word.ko.includes(c)).slice(0, 2);
}

/** The letters a learner taps to build a word, in typing order: initial,
 *  vowel, final per syllable. A compound final splits the way it is typed
 *  (값 → ㅂ ㅏ ㅂ ㅅ); a compound vowel (ㅘ) stays one letter. */
export function wordJamo(ko: string): string[] {
  return [...ko.normalize("NFC")].flatMap(ch => {
    const p = decomposeSyllable(ch);
    if (!p) return [];
    return [p.cho, p.jung, ...(p.jong ? SPLIT_JONG[p.jong] ?? [p.jong] : [])];
  });
}

/** A word worth building letter by letter: Hangul only, three to eight
 *  letters. Prefers a word other than the one the syllable-tile and typing
 *  steps use, so the lesson builds two different words. */
export function jamoBuildTarget(own: Word[]): Word | undefined {
  const fits = (w: Word) => [...w.ko.normalize("NFC")].every(isSyllable)
    && wordJamo(w.ko).length >= 3 && wordJamo(w.ko).length <= 8;
  return own.slice(1).find(fits) ?? own.find(fits);
}

/** Letters a beginner confuses with each other. A build step's two extra
 *  tiles come from here, so a wrong tap is a real near-miss (ㅓ for ㅏ). */
const LOOKALIKE: Record<string, string[]> = {
  ㅏ: ["ㅓ", "ㅑ"], ㅓ: ["ㅏ", "ㅕ"], ㅗ: ["ㅜ", "ㅛ"], ㅜ: ["ㅗ", "ㅠ"], ㅡ: ["ㅣ", "ㅜ"], ㅣ: ["ㅡ", "ㅓ"],
  ㅐ: ["ㅔ", "ㅏ"], ㅔ: ["ㅐ", "ㅓ"], ㅑ: ["ㅏ", "ㅕ"], ㅕ: ["ㅓ", "ㅑ"], ㅛ: ["ㅗ", "ㅠ"], ㅠ: ["ㅜ", "ㅛ"],
  ㄱ: ["ㅋ", "ㄲ"], ㅋ: ["ㄱ", "ㅌ"], ㄷ: ["ㅌ", "ㄹ"], ㅌ: ["ㄷ", "ㅋ"], ㅂ: ["ㅍ", "ㅁ"], ㅍ: ["ㅂ", "ㅎ"],
  ㅈ: ["ㅊ", "ㅅ"], ㅊ: ["ㅈ", "ㅎ"], ㅅ: ["ㅈ", "ㅆ"], ㄴ: ["ㄹ", "ㄷ"], ㄹ: ["ㄴ", "ㄷ"], ㅁ: ["ㅂ", "ㅇ"],
  ㅇ: ["ㅎ", "ㅁ"], ㅎ: ["ㅇ", "ㅊ"],
};

export function jamoDistractors(ko: string, rng: Rng): string[] {
  const own = new Set(wordJamo(ko));
  const near = shuffle([...own].flatMap(j => LOOKALIKE[j] ?? []), rng);
  return [...new Set([...near, "ㅓ", "ㄴ", "ㅗ", "ㄷ"])].filter(j => !own.has(j)).slice(0, 2);
}

/** Share of eligible steps drawn in a non-default lettering style. It rises
 *  with the words the learner already knows: a half before 40 known words,
 *  two thirds up to 150, three quarters after that. */
export function lessonStyleRate(knownCount: number): number {
  return knownCount < 40 ? 1 / 2 : knownCount < 150 ? 2 / 3 : 3 / 4;
}

const STYLE_CYCLE: LessonFace[] = ["hand", "myeongjo", "sign"];
/** Steps whose Korean is on screen and can be drawn in another style.
 *  Typing and listening prompts show no Korean to style. */
const STYLABLE = new Set<LessonStep["kind"]>(["meaning", "pick", "listenPick", "pairs", "tiles", "jamo", "confusable"]);

/**
 * Mixes lettering styles across step types. A word never appears in a
 * non-default style on its Meet card or on its first practice step: a step is
 * eligible only when its word was known before the lesson or already
 * practised earlier in it (pairs style just those tiles). Of the eligible
 * steps, round(rate × count) are chosen at random, and the styles rotate
 * Handwriting → Myeongjo → Sign so all three appear.
 */
export function assignLessonFaces(steps: LessonStep[], known: Set<string>, rng: Rng): LessonStep[] {
  const seen = new Set(known);
  const eligible: { step: LessonStep; faceWordIds?: string[] }[] = [];
  for (const step of steps) {
    if (step.kind === "meet" || step.kind === "role") continue;
    const ids = step.kind === "pairs" ? step.optionIds : [step.itemId];
    if (STYLABLE.has(step.kind)) {
      if (step.kind === "pairs") {
        const old = ids.filter(id => seen.has(id));
        if (old.length) eligible.push({ step, faceWordIds: old });
      } else if (seen.has(step.itemId)) eligible.push({ step });
    }
    ids.forEach(id => seen.add(id));
  }
  const chosen = new Set(shuffle(eligible, rng).slice(0, Math.round(eligible.length * lessonStyleRate(known.size))));
  let next = Math.floor(rng() * STYLE_CYCLE.length);
  for (const entry of eligible) {
    if (!chosen.has(entry)) continue;
    entry.step.face = STYLE_CYCLE[next++ % STYLE_CYCLE.length];
    if (entry.faceWordIds) entry.step.faceWordIds = entry.faceWordIds;
  }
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

/** Six questions, confined to this lesson's vocabulary; no sentence exposure.
 *  Only words the learner already knows are drawn in another lettering style. */
export function buildLessonCheck(lesson: Lesson, words: Map<string, Word>, known = new Set<string>()): LessonStep[] {
  const own = lesson.wordIds.map(id => words.get(id)).filter((w): w is Word => !!w);
  const rng = Math.random;
  const shuffled = shuffle(own, rng);
  return assignLessonFaces(Array.from({ length: 6 }, (_, i) => {
    const word = shuffled[i % shuffled.length]!;
    return { id: `${lesson.id}:check:${i}`, phase: "Recall", kind: i % 2 ? "pick" : "meaning",
      itemId: word.id, optionIds: generateWordOptions(word, own.filter(w => w.id === word.id || w.ko !== word.ko), rng).map(w => w.id) } satisfies LessonStep;
  }), known, rng);
}

/** Later runs practise every word through listening and typing, never recognition cards. */
export function buildHardLessonSteps(lesson: Lesson, words: Map<string, Word>, known = new Set(lesson.wordIds)): LessonStep[] {
  const own = lesson.wordIds.map(id => words.get(id)!);
  return assignLessonFaces(own.flatMap((word): LessonStep[] => [
    { id: `${lesson.id}:listen:${word.id}`, phase: "Recall" as const, kind: "listenPick" as const,
      itemId: word.id, optionIds: generateWordOptions(word, own.filter(w => w.id === word.id || w.ko !== word.ko), Math.random).map(w => w.id) },
    { id: `${lesson.id}:type:${word.id}`, phase: "Build" as const, kind: "typing" as const, itemId: word.id, optionIds: [] },
  ]), known, Math.random);
}
