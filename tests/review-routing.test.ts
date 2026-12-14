import { expect, it } from "vitest";
import { reminderTapTarget } from "../src/lib/reminders";
import { nextLessonReviews } from "../src/lib/today";
import type { SrsCard } from "../src/types";

// BAD-840: the notification says "N reviews due", so tapping it must land on
// something that clears them; Today says how many the next lesson mixes in.
const card = (kind: SrsCard["kind"], due: number): SrsCard =>
  ({ itemId: `${kind}-${due}`, kind, due, interval: 1, ease: 5, lapses: 0 });

it("opens the review session from a reminder tap when reviews are due, else Today", () => {
  expect(reminderTapTarget([card("word", 5)], 10)).toBe("/review/session");
  expect(reminderTapTarget([card("word", 50)], 10)).toBe("/today");
  expect(reminderTapTarget([], 10)).toBe("/today");
});

it("counts the due reviews the next lesson will mix in, only kinds a lesson can ask", () => {
  const backlog = Array.from({ length: 50 }, (_, i) => card("word", i));
  expect(nextLessonReviews(backlog, 100)).toBe(12);
  expect(nextLessonReviews([card("word", 1), card("typing", 2), card("gap", 3)], 100)).toBe(2);
  expect(nextLessonReviews([card("word", 500)], 100)).toBe(0);
});
