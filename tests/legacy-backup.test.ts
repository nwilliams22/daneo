import "fake-indexeddb/auto";
import { beforeEach, expect, it } from "vitest";
import legacy from "./fixtures/legacy-module-1-lesson-1.json";
import { db } from "../src/db/db";
import { clearAllProgress, restore, snapshot } from "../src/db/repo";
import { parseSnapshot, serializeSnapshot } from "../src/lib/exportImport";
import { DEFAULT_SETTINGS } from "../src/state/settings";

function parse(value: unknown) {
  const parsed = parseSnapshot(JSON.stringify(value));
  if (!parsed.ok) throw new Error(parsed.error);
  return parsed.snapshot;
}

beforeEach(clearAllProgress);

it("imports the unchanged legacy fixture and round-trips its migrated progress", async () => {
  expect(legacy.tables).not.toHaveProperty("lessonProgress");
  expect(legacy.tables).not.toHaveProperty("lessonRuns");
  expect(legacy.tables).not.toHaveProperty("xpEvents");
  await restore(parse(legacy));
  const saved = await snapshot(DEFAULT_SETTINGS);
  // The fixture knows old M1 lesson 1 (저 나 친구 사람 이름 물 밥). Since the
  // reordered opening (BAD-845) no M1 lesson is made of exactly those words —
  // Who's who still needs 한국 and 나 moved to M19 — so no lesson is granted,
  // and every word and review card survives.
  expect(saved.tables.lessonProgress).toEqual([]);
  expect(saved.curriculum).toBe(7);
  for (const key of ["knownWords", "srsCards", "drillResults"] as const) {
    expect(saved.tables[key]).toHaveLength(7);
    expect(saved.tables[key]).toEqual(expect.arrayContaining<unknown>(legacy.tables[key]));
  }
  expect(saved.tables.xpEvents).toEqual([]);
  const roundTrip = parseSnapshot(serializeSnapshot(saved));
  if (!roundTrip.ok) throw new Error(roundTrip.error);
  await restore(roundTrip.snapshot);
  expect((await snapshot(DEFAULT_SETTINGS)).tables).toEqual(saved.tables);
});

it("does not grant partial lessons or change existing stars, attempts, XP and history", async () => {
  const saved = parse(legacy);
  // Ring 2 is still sliced by position (BAD-846 regrouped Ring 1 only), so its row is kept.
  saved.tables.lessonProgress = [{ lessonId: "s1:lesson:1", moduleId: "s1", stars: 3, attempts: 4, at: 123 }];
  saved.tables.xpEvents = [{ id: "earned", amount: 140, at: 123 }];
  await restore(saved);
  const result = await snapshot(DEFAULT_SETTINGS);
  expect(result.tables.lessonProgress).toEqual(saved.tables.lessonProgress);
  expect(result.tables.xpEvents).toEqual(saved.tables.xpEvents);
  expect(result.tables.drillResults).toEqual(saved.tables.drillResults);
  const partial = parse(legacy);
  partial.tables.knownWords.pop();
  await restore(partial);
  expect(await db.lessonProgress.count()).toBe(0);
});

it("rejects negative or fractional lesson attempt counts", () => {
  for (const attempts of [-1, 0.5]) {
    expect(parseSnapshot(JSON.stringify({ ...legacy, tables: { ...legacy.tables,
      lessonProgress: [{ lessonId: "m1:lesson:1", moduleId: "m1", stars: 1, attempts, at: 123 }],
    } })).ok).toBe(false);
  }
});
