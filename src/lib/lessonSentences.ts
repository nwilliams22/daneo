import type { Sentence } from "../types";
import { unlockedSentences } from "./gating";
import { labelable } from "./roleLabel";
import { shuffle, type Rng } from "./rng";

// Which sentences a lesson's "Use it" word-order (subject/object/verb) step
// labels, and whether it has one at all (BAD-841, owner feedback 2026-12-13).
//
// Before: the first two labelable sentences of the lesson's own module, so a
// learner met the step in lesson 3 with 13 words and then saw the same two
// sentences in every lesson until the module ended.
//
// Now:
// - Gate. The step waits until the learner knows WORD_ORDER_MIN_KNOWN words
//   before the lesson and at least WORD_ORDER_MIN_POOL sentences are made only
//   of learned words. Too few sentences to vary means it is too early.
//   Modules with authored lessons (BAD-845, CURRICULUM §2a) skip this gate:
//   their "Put it together" lessons label their own sentences instead. The
//   gate still decides for modules sliced by position.
// - Variety. Sentences come from everything learned so far, not one module.
//   Sentences that use a word from this lesson come first (they are new by
//   construction: a sentence with a word from lesson n cannot have been
//   unlocked before lesson n). The rest is a seeded shuffle of the pool.

export const WORD_ORDER_MIN_KNOWN = 60;
export const WORD_ORDER_MIN_POOL = 20;
export const WORD_ORDER_PER_LESSON = 2;

/** Labelable sentences whose every word is learned, one per Korean text. */
export function wordOrderPool(sentences: Sentence[], learned: Set<string>): Sentence[] {
  const seen = new Set<string>();
  return unlockedSentences(sentences, learned).filter(labelable).filter(s => {
    const ko = s.ko.map(c => c.t).join("").replace(/\s+/g, "");
    if (seen.has(ko)) return false;
    seen.add(ko);
    return true;
  });
}

/** The word-order sentences for one lesson; empty while it is too early. */
export function pickWordOrderSentences(
  sentences: Sentence[],
  knownBefore: Set<string>,
  lessonWordIds: string[],
  rng: Rng,
): Sentence[] {
  if (knownBefore.size < WORD_ORDER_MIN_KNOWN) return [];
  const learned = new Set([...knownBefore, ...lessonWordIds]);
  const pool = wordOrderPool(sentences, learned);
  if (pool.length < WORD_ORDER_MIN_POOL) return [];
  const own = new Set(lessonWordIds);
  const fresh = pool.filter(s => s.wordIds.some(id => own.has(id)));
  const rest = pool.filter(s => !fresh.includes(s));
  return [...shuffle(fresh, rng), ...shuffle(rest, rng)].slice(0, WORD_ORDER_PER_LESSON);
}
