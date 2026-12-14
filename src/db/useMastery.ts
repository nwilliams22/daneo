import { useLiveQuery } from "dexie-react-hooks";
import { db } from "./db";
import { masteryKey, masteryLevels, type Mastery } from "../lib/mastery";
import type { DrillKind } from "../types";
import { practiceBacklog, practiceNext } from "../lib/lessons";

/** One item's mastery, live (BAD-854). Reads only that item's rows: a word's
 *  meaning and typing answers together. Undefined while loading. */
export function useItemMastery(kind: DrillKind | undefined, itemId: string | undefined): Mastery | null | undefined {
  return useLiveQuery(async () => {
    if (!kind || !itemId) return null;
    const kinds: DrillKind[] = kind === "word" || kind === "typing" ? ["word", "typing"] : [kind];
    const [rows, cards] = await Promise.all([
      Promise.all(kinds.map(k => db.drillResults.where("[kind+itemId]").equals([k, itemId]).toArray())).then(r => r.flat()),
      Promise.all(kinds.map(k => db.srsCards.get([k, itemId]))).then(c => c.filter(x => !!x)),
    ]);
    return masteryLevels(rows, cards).get(masteryKey(kind, itemId)) ?? null;
  }, [kind, itemId]);
}

/** Every item's mastery, live, keyed by masteryKey. */
export function useAllMastery(): ReadonlyMap<string, Mastery> | undefined {
  return useLiveQuery(async () => {
    const [rows, cards] = await Promise.all([db.drillResults.toArray(), db.srsCards.toArray()]);
    return masteryLevels(rows, cards);
  }, []);
}

/** Whether the next lesson should be a practice lesson, and how many items
 *  are waiting for one (lib/lessons practiceNext). Undefined while loading. */
export function usePracticeNext(): { next: boolean; waiting: number } | undefined {
  return useLiveQuery(async () => {
    const [rows, cards, runs] = await Promise.all([db.drillResults.toArray(), db.srsCards.toArray(), db.lessonRuns.toArray()]);
    const waiting = practiceBacklog(masteryLevels(rows, cards));
    return { next: practiceNext(waiting, runs), waiting };
  }, []);
}
