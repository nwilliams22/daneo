import { expect, it } from "vitest";
import { allSentences, modulesOrdered, wordById } from "../src/content";
import { buildLessonSteps, isTogetherLesson, splitLessons } from "../src/lib/lessons";
import { WORD_ORDER_MIN_KNOWN, WORD_ORDER_MIN_POOL, pickWordOrderSentences, wordOrderPool } from "../src/lib/lessonSentences";
import { mulberry32 } from "../src/lib/rng";

// BAD-841: the subject/object/verb step was in lesson 3 of module 1 and then
// showed the same two sentences in every lesson to the end of the module.
// BAD-845: in modules with authored lessons the step lives only in the
// "Put it together" lessons, which drill their own sentences; elsewhere the
// gate below still decides.

/** Every lesson in path order, with the words known before it. */
function walk(lessonCount: number) {
  const known = new Set<string>();
  const out: { id: string; knownBefore: number; roles: string[]; learned: Set<string>; together: boolean }[] = [];
  for (const m of modulesOrdered) for (const l of splitLessons(m)) {
    if (out.length === lessonCount) return out;
    const steps = buildLessonSteps(l, m, wordById, allSentences, new Set(known), []);
    out.push({ id: l.id, knownBefore: known.size,
      roles: steps.filter(s => s.kind === "role").map(s => s.itemId),
      learned: new Set([...known, ...l.wordIds]), together: isTogetherLesson(l) });
    l.wordIds.forEach(id => known.add(id));
  }
  return out;
}
// Ring 1 (M1–M30) is authored since BAD-846, so the gate is measured on the
// positional lessons that follow it: the first 400 lessons reach ~100 into Ring 2.
const all = walk(400);
const authored = new Set(modulesOrdered.filter(m => m.lessons?.length).map(m => m.id));
const lessons = all.filter(l => !l.together);
const positional = lessons.filter(l => !authored.has(l.id.split(":")[0]!));

it("keeps the word-order step for the Put it together lessons, on their own learned sentences", () => {
  const together = all.filter(l => l.together);
  expect(together.length).toBeGreaterThanOrEqual(5);
  for (const l of together) {
    expect(l.roles.length, l.id).toBeGreaterThanOrEqual(1);
    expect(l.roles.length, l.id).toBeLessThanOrEqual(3);
    for (const id of l.roles)
      expect(allSentences.find(x => x.id === id)!.wordIds.every(w => l.learned.has(w)), `${l.id} ${id}`).toBe(true);
  }
});

it("leaves the word-order step out while the learner is still on single words", () => {
  const early = lessons.filter(l => l.knownBefore < WORD_ORDER_MIN_KNOWN);
  expect(early.length).toBeGreaterThanOrEqual(10); // all of module 1 and most of module 2
  for (const l of early) expect(l.roles, l.id).toEqual([]);
  expect(lessons.find(l => l.id === "m1:lesson:3")!.roles).toEqual([]);
});

it("skips the step when too few sentences are learnable to vary it", () => {
  const sentences = allSentences.slice(0, 40);
  const known = new Set(modulesOrdered.slice(0, 5).flatMap(m => m.wordIds));
  expect(known.size).toBeGreaterThanOrEqual(WORD_ORDER_MIN_KNOWN);
  const pool = wordOrderPool(sentences, known);
  const pick = (n: number) => pickWordOrderSentences(pool.slice(0, n), known, [], mulberry32(1));
  expect(pick(WORD_ORDER_MIN_POOL - 1)).toEqual([]);
  expect(pick(WORD_ORDER_MIN_POOL)).toHaveLength(2);
});

it("appears once phrases give way to sentences, built only from learned words", () => {
  expect(lessons.filter(l => authored.has(l.id.split(":")[0]!) && l.roles.length)).toEqual([]);
  const later = positional.filter(l => l.roles.length);
  expect(later.length).toBeGreaterThanOrEqual(50);
  for (const l of later) {
    expect(l.roles).toHaveLength(2);
    expect(new Set(l.roles).size).toBe(2);
    for (const id of l.roles) {
      const s = allSentences.find(x => x.id === id)!;
      expect(s.wordIds.every(w => l.learned.has(w)), `${l.id} ${id}`).toBe(true);
    }
  }
});

it("varies the sentences: never the same pair twice running, and many distinct over N lessons", () => {
  const later = positional.filter(l => l.roles.length);
  for (let i = 1; i < later.length; i++) {
    const a = [...later[i - 1]!.roles].sort().join();
    const b = [...later[i]!.roles].sort().join();
    expect(b, `${later[i - 1]!.id} → ${later[i]!.id}`).not.toBe(a);
  }
  // Any 10 consecutive lessons (20 slots) show at least 15 different sentences.
  for (let i = 0; i + 10 <= later.length; i++) {
    const window = later.slice(i, i + 10).flatMap(l => l.roles);
    expect(new Set(window).size, later[i]!.id).toBeGreaterThanOrEqual(15);
  }
});

it("is deterministic for a given lesson and learner", () => {
  expect(walk(40)).toEqual(all.slice(0, 40));
});
