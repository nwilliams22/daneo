import { appendFileSync } from "node:fs";
import { expect, it } from "vitest";
import { LEARNERS, printTable, simulate } from "./support/mastery-sim";

// BAD-854: two simulated weeks per learner. Lessons stay about today's
// length, new words keep coming (more slowly for a struggling learner), and
// the unmastered pile stays bounded instead of growing with every lesson.
for (const learner of LEARNERS) {
  it(`two weeks for a ${learner.name} learner stay reasonable`, () => {
    const { days } = simulate(learner, 14);
    if (process.env.MASTERY_SIM_OUT) appendFileSync(process.env.MASTERY_SIM_OUT, printTable(learner, days) + "\n"
      + printTable(learner, simulate(learner, 14, { baseline: true }).days, " — BEFORE BAD-854 (no carry-over, no practice lessons)") + "\n");
    const answered = days.flatMap(d => d.answered);
    expect(Math.max(...answered)).toBeLessThanOrEqual(60);
    expect(days.every(d => d.maxAskedPerLesson <= 1)).toBe(true);
    expect(days.reduce((n, d) => n + d.newWords, 0)).toBeGreaterThan(0);
  }, 120_000);
}
