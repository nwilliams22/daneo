import type { DrillKind, DrillResult } from "../types";

/**
 * What the learner struggled with, and when it counts as learned again
 * (BAD-851, BAD-852). One rule, read straight from `drillResults`, shared by
 * the Review page's struggled-with list and by lessons, which keep bringing
 * these items back until they are proven.
 *
 * - **Struggled:** the item has been answered wrong at least once, and it is
 *   not yet proven since its latest miss.
 * - **Proven:** after the latest miss, it was answered right on
 *   {@link PROOF_DAYS} separate calendar days, none of them the day of that
 *   miss. Any new miss starts the count again.
 *
 * Why separate days, and not the day of the miss: a correct retry minutes
 * later, in the same lesson, shows the answer is in short-term memory, not
 * that it has been learned. Two later days is the smallest test that the
 * memory survived a night's gap twice. Why no time window: an item that was
 * never proven stays on the list however old the miss; dropping it after
 * N days would call it learned with no evidence.
 *
 * Existing learners get this straight away: it needs no new field and no
 * migration. Before BAD-852 a mismatch in Match the pairs was logged against
 * every word in the step; those old rows cannot be told apart, so a few
 * words can be listed for a mismatch that was not theirs until they are
 * proven like any other. Since then a pairs miss is charged only to the
 * Korean word the learner paired wrongly.
 */
export const PROOF_DAYS = 2;

export interface StruggledItem {
  kind: DrillKind;
  itemId: string;
  /** Misses in the item's whole history. */
  misses: number;
  lastMissAt: number;
  /** Separate later days answered right since the latest miss (0..PROOF_DAYS-1). */
  provenDays: number;
}

export const struggleKey = (r: { kind: DrillKind; itemId: string }) => `${r.kind}:${r.itemId}`;

/** Local calendar day: the learner's "today", not UTC. */
export function dayKey(at: number): string {
  const d = new Date(at);
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

/** Items still struggled with, most-missed first, then the most recent miss. */
export function struggledItems(results: readonly DrillResult[]): StruggledItem[] {
  const byKey = new Map<string, DrillResult[]>();
  for (const r of results) {
    const k = struggleKey(r);
    const list = byKey.get(k);
    if (list) list.push(r); else byKey.set(k, [r]);
  }
  const out: StruggledItem[] = [];
  for (const rows of byKey.values()) {
    let misses = 0;
    let lastMissAt = -Infinity;
    for (const r of rows) if (!r.correct) { misses++; lastMissAt = Math.max(lastMissAt, r.at); }
    if (!misses) continue;
    const missDay = dayKey(lastMissAt);
    const days = new Set(rows.filter(r => r.correct && r.at > lastMissAt).map(r => dayKey(r.at)));
    days.delete(missDay);
    if (days.size >= PROOF_DAYS) continue;
    out.push({ kind: rows[0]!.kind, itemId: rows[0]!.itemId, misses, lastMissAt, provenDays: days.size });
  }
  return out.sort((a, b) => b.misses - a.misses || b.lastMissAt - a.lastMissAt);
}

/** Taught words minus those still struggled with: what progress counts
 *  show as learned. Gating keeps using the taught set, so a learner is
 *  never locked out by a word they are still working on. */
export function learnedWords(known: ReadonlySet<string>, results: readonly DrillResult[]): Set<string> {
  const struggled = struggledWordIds(results);
  return new Set([...known].filter(id => !struggled.has(id)));
}

/** Word ids the learner was taught but has not proven (word-kind items).
 *  Counts of "words known" leave these out. */
export function struggledWordIds(results: readonly DrillResult[]): Set<string> {
  return new Set(struggledItems(results).filter(s => s.kind === "word").map(s => s.itemId));
}
