import type { DrillKind, DrillResult, MasteryFormat, SrsCard } from "../types";
import { dayKey, struggledItems } from "./struggled";

/**
 * Mastery levels (BAD-854). Every word and phrase a lesson teaches has a
 * level that grows with right answers on separate days, and keeps coming
 * back in lessons ("carry-over") until it is mastered. After that it only
 * comes back as a due review (BAD-840). The full rule, with the reasons for
 * each number, is in CURRICULUM.md §2d.
 *
 * Levels, read straight from `drillResults` (plus the review card for items
 * taught before levels existed):
 *
 *   0 not started · 1 New · 2 Learning · 3 Familiar · 4 Strong · 5 Mastered
 *
 * - Each **local calendar day** the item is answered counts once. A day with
 *   only right answers moves it up one level; a day with any wrong answer
 *   moves it down one, never below 1. So a level can rise at most once a day:
 *   mastery takes at least five separate days.
 * - **Struggled** items (lib/struggled, BAD-851/852) stop at 4 until they are
 *   proven (right on {@link PROOF_DAYS} later days). Struggled and mastery read
 *   the same rows and the same rule, so an item can never be both struggled
 *   and mastered.
 * - A **word** also needs right answers in two kinds of exercise
 *   (recognise, recall, listen, type) before it reaches 5. Phrases, sentence
 *   roles and look-alike letters each have one exercise, so one is enough.
 * - **Taught before levels existed** (its first answer carries no
 *   `format`): its review card counts too. FSRS stability of 21 days or more
 *   means Mastered, 7 or more at least Strong, so an existing learner keeps
 *   what they had already proven. These items are not carried over; they
 *   keep coming back through due reviews, as they did before.
 *
 * Words are one item whatever the exercise: a meaning answer and a typing
 * answer both count towards the same word's level.
 */
export const MASTERED = 5;
export const STRONG = 4;
export const LEVEL_NAMES = ["Not started", "New", "Learning", "Familiar", "Strong", "Mastered"] as const;

/** Legacy review-card stability (days) that counts as Mastered / Strong. */
export const LEGACY_MASTERED_STABILITY = 21;
export const LEGACY_STRONG_STABILITY = 7;

/** Days an unmastered item rests after it was last practised before it is
 *  carried into a lesson again, by level. New and Learning come back the next
 *  day; Familiar after two; Strong after three. Mastery therefore takes at
 *  least 1 + 1 + 2 + 3 = 7 days through lessons alone. */
export const CARRY_GAP_DAYS = [0, 1, 1, 2, 3] as const;

export interface Mastery {
  /** `word:<id>` for words (meaning and typing answers together), else `kind:<id>`. */
  key: string;
  /** The item kind: "word" for words, whatever exercise was missed. */
  kind: DrillKind;
  itemId: string;
  level: number;
  struggled: boolean;
  /** Formats answered right at least once. */
  formats: MasteryFormat[];
  /** The first answer carried no format: taught before levels existed. */
  legacy: boolean;
  firstAt: number;
  lastAt: number;
  /** Local days since the item was last answered (0 = today). */
  daysSince: number;
}

export const masteryKey = (kind: DrillKind, itemId: string) => `${kind === "typing" ? "word" : kind}:${itemId}`;

/** A row's exercise type. Rows from before BAD-854 have none: typing answers
 *  were typed, and every other word answer was a choice of meaning. */
export function rowFormat(r: Pick<DrillResult, "kind" | "format">): MasteryFormat {
  if (r.format) return r.format;
  if (r.kind === "typing") return "type";
  if (r.kind === "phrase") return "build";
  return "recognise";
}

/** How many exercise types a kind must be right in before Mastered. */
export const formatsNeeded = (kind: DrillKind) => kind === "word" ? 2 : 1;

const DAY_MS = 24 * 60 * 60 * 1000;
/** Whole local calendar days between two instants. */
function daysBetween(from: number, to: number): number {
  const a = new Date(from); a.setHours(12, 0, 0, 0);
  const b = new Date(to); b.setHours(12, 0, 0, 0);
  return Math.round((b.getTime() - a.getTime()) / DAY_MS);
}

/** Every answered item's level, keyed by {@link masteryKey}. */
export function masteryLevels(results: readonly DrillResult[], cards: readonly SrsCard[] = [], now = Date.now()): Map<string, Mastery> {
  const byKey = new Map<string, DrillResult[]>();
  for (const r of results) {
    const k = masteryKey(r.kind, r.itemId);
    const list = byKey.get(k);
    if (list) list.push(r); else byKey.set(k, [r]);
  }
  const struggled = new Set(struggledItems(results).map(s => masteryKey(s.kind, s.itemId)));
  const stability = new Map<string, number>();
  for (const c of cards) {
    const k = masteryKey(c.kind, c.itemId);
    stability.set(k, Math.max(stability.get(k) ?? 0, c.stability ?? 0));
  }
  const out = new Map<string, Mastery>();
  for (const [key, rows] of byKey) {
    rows.sort((a, b) => a.at - b.at);
    const kind: DrillKind = rows[0]!.kind === "typing" ? "word" : rows[0]!.kind;
    const days = new Map<string, boolean>();
    for (const r of rows) days.set(dayKey(r.at), (days.get(dayKey(r.at)) ?? true) && r.correct);
    let level = 0;
    for (const clean of days.values()) level = clean ? Math.min(MASTERED, level + 1) : Math.max(1, level - 1);
    const formats = [...new Set(rows.filter(r => r.correct).map(rowFormat))];
    const legacy = rows[0]!.format === undefined;
    const isStruggled = struggled.has(key);
    if (legacy) {
      const s = stability.get(key) ?? 0;
      level = Math.max(level, s >= LEGACY_MASTERED_STABILITY ? MASTERED : s >= LEGACY_STRONG_STABILITY ? STRONG : 0);
    }
    if (level >= MASTERED && (isStruggled || (!legacy && formats.length < formatsNeeded(kind)))) level = STRONG;
    const lastAt = rows.at(-1)!.at;
    out.set(key, { key, kind, itemId: rows[0]!.itemId, level, struggled: isStruggled, formats, legacy,
      firstAt: rows[0]!.at, lastAt, daysSince: daysBetween(lastAt, now) });
  }
  return out;
}

/** One item's level; 0 when it has never been answered. */
export function levelOf(levels: ReadonlyMap<string, Mastery>, kind: DrillKind, itemId: string): number {
  return levels.get(masteryKey(kind, itemId))?.level ?? 0;
}

/** Whether a lesson should carry this item now: taught in a lesson since
 *  levels existed, not mastered, not struggled (struggled items have their
 *  own, earlier slots), and rested long enough for its level. */
export function carryReady(m: Mastery): boolean {
  return !m.legacy && !m.struggled && m.level >= 1 && m.level < MASTERED && m.daysSince >= CARRY_GAP_DAYS[m.level]!;
}

/** Items waiting to be carried, lowest level first, then longest rested. */
export function carryOverQueue(levels: ReadonlyMap<string, Mastery>): Mastery[] {
  return [...levels.values()].filter(carryReady)
    .sort((a, b) => a.level - b.level || b.daysSince - a.daysSince || a.lastAt - b.lastAt);
}

/** The exercise to carry a word in: the first type it has not been right in
 *  yet (recall, type, listen, recognise), so mastery's two-type rule is met
 *  on the way; once it has all four, they take turns by level. */
export function carryFormat(m: Pick<Mastery, "formats" | "level">): MasteryFormat {
  const order: MasteryFormat[] = ["recall", "type", "listen", "recognise"];
  return order.find(f => !m.formats.includes(f)) ?? order[m.level % order.length]!;
}
