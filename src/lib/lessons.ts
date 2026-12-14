import type { ConfusableItem, DrillKind, Module, Phrase, Sentence, SrsCard, Word } from "../types";
import { pickWordOrderSentences } from "./lessonSentences";
import { labelable } from "./roleLabel";
import { generateWordOptions } from "./distractors";
import confusablesJson from "../content/confusables.json";
import phrasesJson from "../content/phrases.json";
import { decomposeSyllable, isSyllable, SPLIT_JONG } from "./hangul/jamo";
import { generateConfusableOptions } from "./distractors";
import { mulberry32, shuffle, type Rng } from "./rng";

import type { Lesson, LessonFace, LessonPhase, LessonStep, LessonRun } from "../types";
export type { Lesson, LessonPhase, LessonStep, LessonRun, LessonProgress, XpEvent } from "../types";

const confusables = confusablesJson as ConfusableItem[];
const phraseById = new Map((phrasesJson as Phrase[]).map(p => [p.id, p]));

/** Authored lessons when the module lists them (CURRICULUM §2a); otherwise
 *  balanced contiguous slices: 37 → 7/6/6/6/6/6, 46 → 6/6/6/6/6/6/5/5.
 *  Ids stay `moduleId:lesson:N` either way. */
export function splitLessons(module: Module): Lesson[] {
  if (module.lessons?.length) return module.lessons.map((l, i) => ({
    id: `${module.id}:lesson:${i + 1}`, moduleId: module.id, title: l.title, wordIds: l.wordIds,
    ...(l.phraseIds ? { phraseIds: l.phraseIds } : {}),
    ...(l.sentenceIds ? { sentenceIds: l.sentenceIds } : {}),
    ...(l.kind ? { kind: l.kind } : {}),
  }));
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
  /** Items still struggled with (lib/struggled), most-missed first. */
  struggled: readonly { kind: DrillKind; itemId: string }[] = [],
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
  // Words → phrases → sentences (CURRICULUM §2a). A word lesson ends with
  // its phrases; a "Put it together" lesson (no new words) builds and labels
  // full sentences, and is where the word-order step lives in authored modules.
  const blocks = lessonBuildBlocks(lesson, sentences);
  for (const phraseId of lesson.phraseIds ?? []) {
    if (!phraseById.has(phraseId)) continue;
    add("Use it", "phraseMeet", phraseId);
    add("Use it", "build", phraseId);
    steps.at(-1)!.blockDistractors = blockDistractors(blocks.get(phraseId)!, blocks, rng);
  }
  if (isTogetherLesson(lesson)) {
    const drilled = (lesson.sentenceIds ?? []).flatMap(id => sentences.filter(s => s.id === id));
    drilled.forEach(s => {
      add("Use it", "build", s.id);
      steps.at(-1)!.blockDistractors = blockDistractors(blocks.get(s.id)!, blocks, rng);
    });
    shuffle(drilled.filter(labelable), mulberry32(fnv1a(lesson.id))).slice(0, 3).forEach(s => add("Use it", "role", s.id));
  } else if (!module.lessons?.length) {
    pickWordOrderSentences(sentences, known, lesson.wordIds, mulberry32(fnv1a(lesson.id))).forEach(s => add("Use it", "role", s.id));
  }
  // Due reviews from the learner's queue (BAD-840), most overdue first. Each
  // is asked in the format its card was scheduled for, so answering it moves
  // that card exactly as the Review screen would.
  // Struggled items (BAD-852) go first, due or not, in up to half the slots,
  // so a word just missed does not wait behind a backlog of overdue ones.
  const core = steps.length;
  const cardByKey = new Map(cards.map(c => [`${c.kind}:${c.itemId}`, c]));
  const askable = (c: SrsCard | undefined): c is SrsCard => !!c && lessonCanReview(c, lesson, words, sentences, known, after);
  const struggledCards = [...new Set(struggled.map(s => `${s.kind}:${s.itemId}`))]
    .map(k => cardByKey.get(k)).filter(askable).slice(0, STRUGGLED_REVIEW_SLOTS);
  const taken = new Set(struggledCards.map(c => `${c.kind}:${c.itemId}`));
  const reviewable = [...new Map(cards.filter(c => c.due <= now).sort((a, b) => a.due - b.due)
    .filter(c => lessonCanReview(c, lesson, words, sentences, known, after))
    .map(c => [`${c.kind}:${c.itemId}`, c])).values()];
  const dueLeft = reviewable.filter(c => !taken.has(`${c.kind}:${c.itemId}`));
  const reviews = [...struggledCards, ...dueLeft.slice(0,
    Math.max(0, Math.min(lessonReviewQuota(reviewable.length), MAX_LESSON_REVIEWS - struggledCards.length)))];
  reviews.forEach((card, i) => {
    if (card.kind === "word") add("Mix-in", i % 2 ? "meaning" : "pick", card.itemId);
    else if (card.kind === "typing") add("Mix-in", "typing", card.itemId);
    else if (card.kind === "role") add("Mix-in", "role", card.itemId);
    else {
      const glyph = confusables.find(c => c.id === card.itemId)!;
      add("Mix-in", "confusable", glyphCarrier(glyph, words, known)!.id);
      Object.assign(steps.at(-1)!, { optionIds: [], glyphId: glyph.id,
        glyphOptionIds: generateConfusableOptions(glyph, confusables, rng).map(c => c.id) });
    }
    steps.at(-1)!.review = true;
    if (taken.has(`${card.kind}:${card.itemId}`)) steps.at(-1)!.struggled = true;
  });
  // With fewer than two due, earlier words of the module fill the gap, as
  // before: every lesson revisits at least two things already learned.
  const reviewed = new Set(reviews.map(c => c.itemId));
  const lessons = splitLessons(module);
  lessons.slice(0, Math.max(0, lessons.findIndex(l => l.id === lesson.id))).flatMap(l => l.wordIds)
    .filter(id => known.has(id) && !reviewed.has(id))
    .slice(0, Math.max(0, 2 - reviews.length)).forEach(id => add("Mix-in", "pick", id));
  interleaveReviews(steps, steps.splice(core));
  return assignLessonFaces(steps, known, rng);
}


/** A lesson with no new words that drills full sentences (CURRICULUM §2a). */
export function isTogetherLesson(lesson: Lesson): boolean {
  return lesson.wordIds.length === 0 && !!lesson.sentenceIds?.length;
}

/** The blocks a learner puts in order: a phrase's blocks, or a sentence's
 *  visible Korean chunks. */
export function buildBlocks(itemId: string, sentences: Sentence[]): string[] | undefined {
  const phrase = phraseById.get(itemId);
  if (phrase) return phrase.ko;
  const sentence = sentences.find(s => s.id === itemId);
  return sentence?.ko.map(c => c.t).filter(Boolean);
}

/** The English a build step asks for, and its romanization. */
export function buildPrompt(itemId: string, sentences: Sentence[]): { en: string; rom?: string; ko: string } | undefined {
  const phrase = phraseById.get(itemId);
  if (phrase) return { en: phrase.en, rom: phrase.rom, ko: phrase.ko.join(" ") };
  const sentence = sentences.find(s => s.id === itemId);
  if (!sentence) return undefined;
  const en = sentence.en.map(c => c.t).filter(Boolean).join(" ");
  return { en: en.charAt(0).toUpperCase() + en.slice(1), rom: sentence.rom, ko: sentence.ko.map(c => c.t).filter(Boolean).join(" ") };
}

export const phraseFor = (id: string): Phrase | undefined => phraseById.get(id);

function lessonBuildBlocks(lesson: Lesson, sentences: Sentence[]): Map<string, string[]> {
  return new Map([...(lesson.phraseIds ?? []), ...(lesson.sentenceIds ?? [])]
    .flatMap(id => { const b = buildBlocks(id, sentences); return b ? [[id, b] as const] : []; }));
}

/** One block from another phrase or sentence of the same lesson, so a build
 *  step always has a tile that does not belong. */
function blockDistractors(own: string[], all: Map<string, string[]>, rng: Rng): string[] {
  const others = [...new Set([...all.values()].flat())].filter(b => !own.includes(b));
  return shuffle(others, rng).slice(0, 1);
}

/** 32-bit FNV-1a. The older `n * 31 + c` seed above overflows float
 *  precision on long ids, so neighbouring lessons can share a seed; it is
 *  kept as is so existing lessons do not change their questions. */
function fnv1a(text: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193);
  return h >>> 0;
}

/** Kinds of review card a lesson can ask in its own formats. Gap, anatomy
 *  and lettering cards need the Review screen's drills, so they stay there. */
export const LESSON_REVIEW_KINDS: ReadonlySet<DrillKind> = new Set<DrillKind>(["word", "typing", "role", "confusable"]);

/**
 * How many due reviews one lesson takes (BAD-840): half of what is due, at
 * least six, at most twelve, and never more than is due.
 *
 * A first-time lesson is about 30–40 steps, so twelve reviews stays under a
 * third of it: the lesson is still mostly new material however big the
 * queue. Half the queue per lesson means one or two lessons clear a normal
 * day's reviews (3 due → 3, 9 → 6, 20 → 10), and a backlog of 50 drains
 * 50 → 38 → 26 → 14 → 7 → 1 over five lessons instead of arriving as one wall.
 */
export function lessonReviewQuota(due: number): number {
  return Math.min(due, Math.max(6, Math.min(MAX_LESSON_REVIEWS, Math.ceil(due / 2))));
}

/** The cap on review steps in one lesson, struggled and due together. */
export const MAX_LESSON_REVIEWS = 12;
/** Review slots kept for struggled items (BAD-852): half the cap, so due
 *  reviews still move (at least six a lesson) and, with the lesson's own
 *  30–40 steps, new material stays the majority. Six a lesson brings a bad
 *  lesson's misses back within the next one or two lessons. */
export const STRUGGLED_REVIEW_SLOTS = 6;

/** A known word that shows `glyph`, to carry a confusable review. */
function glyphCarrier(glyph: ConfusableItem, words: Map<string, Word>, known: Set<string>): Word | undefined {
  return [...known].map(id => words.get(id)).find((w): w is Word => !!w && [...w.ko].some(ch => {
    const parts = decomposeSyllable(ch);
    return !!parts && Object.values(parts).includes(glyph.c);
  }));
}

/** Whether this lesson can ask a due card. Words being taught in this very
 *  lesson are left out: the lesson drills them anyway. */
export function lessonCanReview(card: SrsCard, lesson: Lesson, words: Map<string, Word>,
  sentences: Sentence[], known: Set<string>, after: Set<string>): boolean {
  if (!LESSON_REVIEW_KINDS.has(card.kind) || lesson.wordIds.includes(card.itemId)) return false;
  if (card.kind === "word" || card.kind === "typing") return known.has(card.itemId) && words.has(card.itemId);
  if (card.kind === "role") {
    const sentence = sentences.find(s => s.id === card.itemId);
    return !!sentence && labelable(sentence) && sentence.wordIds.every(id => after.has(id));
  }
  const glyph = confusables.find(c => c.id === card.itemId);
  return !!glyph && !!glyphCarrier(glyph, words, known);
}

/** Spreads review steps evenly through the lesson: between one new word's
 *  drills and the next word's Meet card, and through the mixed practice.
 *  Never before the first Meet card, and never between a Meet card and its
 *  own drills. */
export function interleaveReviews(steps: LessonStep[], reviews: LessonStep[]): void {
  if (!reviews.length) return;
  const slots: number[] = [];
  for (let i = 1; i <= steps.length; i++)
    if (i === steps.length || steps[i]!.kind === "meet" || !steps[i]!.intro) slots.push(i);
  const at = reviews.map((_, k) => slots[Math.floor((k + 0.5) * slots.length / reviews.length)]!);
  for (let k = reviews.length - 1; k >= 0; k--) steps.splice(at[k]!, 0, reviews[k]!);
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
    if (step.kind === "meet" || step.kind === "role" || step.kind === "phraseMeet" || step.kind === "build") continue;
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

/** Cards that introduce something and take no answer. */
export const isIntroCard = (step: Pick<LessonStep, "kind">) => step.kind === "meet" || step.kind === "phraseMeet";

/**
 * Retry limits (BAD-852). A missed step comes back at the end of the lesson,
 * but each item at most twice (three tries in one sitting), and the whole
 * lesson at most twelve times.
 *
 * Per item, 2: a third wrong answer in a row in the same sitting is a sign
 * the item needs a night's gap, not a fourth go. It is not dropped: it is on
 * the struggled-with list and comes back in the next lessons until proven.
 *
 * Per lesson, a third of its answered steps, at least 3 and at most 12 (the
 * same ceiling as the review slots). Lessons are 9–36 answered steps (median
 * 33 across the course), so a learner who misses everything sees at most a
 * third more, about 11 extra in a typical lesson, and every lesson ends.
 */
export const MAX_RETRIES_PER_ITEM = 2;
export const MAX_LESSON_RETRIES = 12;

/** Counted from distinct step ids, so it does not grow as retries are added
 *  and is the same for a run saved before the limits. */
export function lessonRetryLimit(run: Pick<LessonRun, "steps">): number {
  const asked = new Set(run.steps.filter(s => !isIntroCard(s)).map(s => s.id)).size;
  return Math.min(MAX_LESSON_RETRIES, Math.max(3, Math.ceil(asked / 3)));
}

/** The item a retry is counted against: the glyph for a confusable step,
 *  the step itself for match-the-pairs (several words), else the item. */
const retryKey = (s: LessonStep) => s.kind === "pairs" ? `step:${s.id}` : s.glyphId ?? s.itemId;

/** Retries already queued, counted from the steps alone: a retry is a repeat
 *  of an earlier step id. So a run saved before the limits (0.1.1) is
 *  counted the same way, and simply finishes once its queue is used up. */
export function retriesQueued(run: Pick<LessonRun, "steps">, key?: string): number {
  const seen = new Set<string>();
  let n = 0;
  for (const s of run.steps) {
    if (seen.has(s.id)) { if (key === undefined || retryKey(s) === key) n++; }
    else seen.add(s.id);
  }
  return n;
}

/** A miss appends the same step while the retry limits allow; there is no
 *  failing terminal state, and a lesson always reaches its end. */
export function advanceLesson(run: LessonRun, correct: boolean, missedItemIds?: string[]): LessonRun {
  const step = run.steps[run.cursor];
  if (!step || run.finishedAt) return run;
  if (isIntroCard(step)) return { ...run, cursor: run.cursor + 1 };
  const firstTry = !run.answers.some(a => a.stepId === step.id);
  const retry = !correct && retriesQueued(run) < lessonRetryLimit(run)
    && retriesQueued(run, retryKey(step)) < MAX_RETRIES_PER_ITEM;
  return { ...run, cursor: run.cursor + 1,
    steps: retry ? [...run.steps, step] : run.steps,
    answers: [...run.answers, { stepId: step.id, correct, ...(missedItemIds?.length ? { missedItemIds } : {}) }],
    xp: run.xp + (correct && firstTry ? 10 : 0) };
}

/** Items this run answered wrong at least once, in the order first missed.
 *  A pairs miss counts only the words recorded as mismatched; an older run
 *  with no record counts none of them rather than all. */
export function lessonMisses(run: LessonRun): { kind: "word" | "typing" | "role" | "confusable" | "build"; itemId: string }[] {
  const out = new Map<string, { kind: "word" | "typing" | "role" | "confusable" | "build"; itemId: string }>();
  const byId = new Map(run.steps.map(s => [s.id, s]));
  for (const a of run.answers) {
    if (a.correct) continue;
    const s = byId.get(a.stepId);
    if (!s || isIntroCard(s)) continue;
    const kind = s.kind === "typing" ? "typing" : s.kind === "role" ? "role" : s.kind === "confusable" ? "confusable"
      : s.kind === "build" ? "build" : "word";
    const ids = s.kind === "pairs" ? a.missedItemIds ?? [] : [s.glyphId ?? s.itemId];
    for (const itemId of ids) out.set(`${kind}:${itemId}`, { kind, itemId });
  }
  return [...out.values()];
}

/** All taught words are learned; unproven or missed words need early review.
 *  A word is proven by a correct Recall answer, and by a correct typing answer
 *  when the lesson asked for one. Lessons once typed every word; since tiles
 *  replaced most typing steps, requiring typing for every word marked nearly
 *  all of them shaky and sent them straight back to the queue (BAD-840). */
export function learnedWordOutcomes(run: LessonRun) {
  return run.wordIds.map(wordId => {
    const steps = run.steps.filter(s => s.itemId === wordId || (s.kind === "pairs" && s.optionIds.includes(wordId)));
    const correctIn = (predicate: (s: LessonStep) => boolean) => steps.some(s =>
      predicate(s) && run.answers.some(a => a.stepId === s.id && a.correct));
    const missed = steps.some(s => run.answers.some(a => a.stepId === s.id && !a.correct));
    const typed = steps.some(s => s.kind === "typing");
    return { wordId, shaky: missed || !correctIn(s => s.phase === "Recall")
      || (typed && !correctIn(s => s.kind === "typing")) };
  });
}

/** Six questions, confined to this lesson's vocabulary; no sentence exposure.
 *  Only words the learner already knows are drawn in another lettering style. */
export function buildLessonCheck(lesson: Lesson, words: Map<string, Word>, known = new Set<string>()): LessonStep[] {
  const own = lesson.wordIds.map(id => words.get(id)).filter((w): w is Word => !!w);
  const rng = Math.random;
  const shuffled = shuffle(own, rng);
  const steps = assignLessonFaces(Array.from({ length: 6 }, (_, i) => {
    const word = shuffled[i % shuffled.length]!;
    return { id: `${lesson.id}:check:${i}`, phase: "Recall", kind: i % 2 ? "pick" : "meaning",
      itemId: word.id, optionIds: generateWordOptions(word, own.filter(w => w.id === word.id || w.ko !== word.ko), rng).map(w => w.id) } satisfies LessonStep;
  }), known, rng);
  // A lesson of fewer than six words asks some twice; the repeat is not a
  // known word, so it stays in the default style too.
  steps.forEach(s => { if (!known.has(s.itemId)) delete s.face; });
  return steps;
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
