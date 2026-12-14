import {
  createEmptyCard,
  fsrs,
  Rating,
  type Card,
  type Grade,
} from "ts-fsrs";
import type { DrillKind, SrsCard } from "../types";

// Phase A.2 — spaced repetition via FSRS (Anki's modern scheduler), chosen
// over hand-rolled SM-2 (TASKS.md 2026-08-01 note). Defaults only, no
// settings jungle. Drills grade binary, so the mapping is fixed:
// wrong → Again (card lapses, due again within minutes — the "shortened
// interval" of PROJECT.md §5), correct → Good.

const f = fsrs(); // default parameters
// A lesson has already drilled a new item several times in a row, so its
// first correct answer there skips FSRS's minutes-long learning steps and
// goes straight to a first review in days (BAD-840). Without this, every
// lesson put a dozen items back in the queue within ten minutes, and the
// queue grew faster than anything could clear it.
const fLesson = fsrs({ enable_short_term: false });

function toFsrsCard(c: SrsCard): Card {
  return {
    due: new Date(c.due),
    stability: c.stability ?? 0,
    difficulty: c.ease,
    elapsed_days: c.elapsedDays ?? 0,
    scheduled_days: c.interval,
    reps: c.reps ?? 0,
    lapses: c.lapses,
    learning_steps: c.learningSteps ?? 0,
    state: c.state ?? 0,
    last_review: c.lastReview === undefined ? undefined : new Date(c.lastReview),
  };
}

function fromFsrsCard(kind: DrillKind, itemId: string, card: Card): SrsCard {
  return {
    kind,
    itemId,
    interval: card.scheduled_days,
    ease: card.difficulty,
    due: card.due.getTime(),
    lapses: card.lapses,
    stability: card.stability,
    elapsedDays: card.elapsed_days,
    reps: card.reps,
    learningSteps: card.learning_steps,
    state: card.state,
    lastReview: card.last_review?.getTime(),
  };
}

/** One graded answer, anywhere in the app, moves the item's card:
 *  a missing card is created first, so every drilled item enters SRS.
 *  `firstReviewLater`: a correct first answer schedules the first review in
 *  days rather than minutes (lessons, which drill the item right there). */
export function applyAnswer(
  existing: SrsCard | undefined,
  kind: DrillKind,
  itemId: string,
  correct: boolean,
  now: Date = new Date(),
  opts: { firstReviewLater?: boolean } = {},
): SrsCard {
  const card = existing ? toFsrsCard(existing) : createEmptyCard(now);
  const grade: Grade = correct ? Rating.Good : Rating.Again;
  const scheduler = !existing && correct && opts.firstReviewLater ? fLesson : f;
  const { card: next } = scheduler.next(card, now, grade);
  return fromFsrsCard(kind, itemId, next);
}

export function isDue(card: SrsCard, now: number = Date.now()): boolean {
  return card.due <= now;
}

/** Kinds only a lesson can ask (BAD-854): a phrase is reviewed by putting its
 *  blocks in order, which the Review screen has no drill for. Their due cards
 *  come back in lessons, and the Review screen's queue and counts leave them out. */
export const LESSON_ONLY_KINDS: ReadonlySet<DrillKind> = new Set<DrillKind>(["phrase"]);

/** The daily queue: every due card across every drill kind the Review screen
 *  asks, oldest due first. Mixing kinds needs no extra logic — they share one queue. */
export function dueNow(cards: SrsCard[], now: number = Date.now()): SrsCard[] {
  return cards.filter((c) => isDue(c, now) && !LESSON_ONLY_KINDS.has(c.kind)).sort((a, b) => a.due - b.due);
}

/** A due time in the learner's terms — "in 6 min", "on Tue". Shared by the
 *  Review page's all-clear line and the module's queue link (2026-10-25). */
export function formatDueIn(ms: number, now: number = Date.now()): string {
  const d = ms - now;
  if (d < 60_000) return "in under a minute";
  if (d < 60 * 60_000) return `in ${Math.round(d / 60_000)} min`;
  if (d < 24 * 60 * 60_000) return `in about ${Math.round(d / 3_600_000)} h`;
  return `on ${new Date(ms).toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
  })}`;
}

/** Earliest future due time, for the "all clear — next review at" state. */
export function nextDueAt(
  cards: SrsCard[],
  now: number = Date.now(),
): number | undefined {
  let min: number | undefined;
  for (const c of cards) {
    if (LESSON_ONLY_KINDS.has(c.kind)) continue;
    if (c.due > now && (min === undefined || c.due < min)) min = c.due;
  }
  return min;
}
