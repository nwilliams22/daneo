import type { DrillResult } from "../types";

/** When to ask "Ready to drop romanization?" (BAD-613).
 *
 *  Romanization is training wheels: the module guides tell the learner to stop
 *  leaning on it once Hangul clicks, so the app asks once they have shown it.
 *
 *  The trigger is words known, gated on recent accuracy:
 *
 *  - Words known is the one progress signal every learner has. A learner who
 *    placed past the Hangul part has no Hangul-step history, and the Hangul
 *    part itself is a reading page with no completion event, so neither of
 *    those can be the trigger. Every known word was read in Hangul through a
 *    lesson's steps, so the count also measures Hangul reading done.
 *  - 15 words is just under half of Module 1 (37 words): the alphabet part is
 *    behind them and they have read Hangul in several lessons. Each "Not yet"
 *    moves to the next milestone — 40 (Module 1 done) and then 100 — and after
 *    the third answer the app never asks again. That is one ask plus two
 *    re-asks.
 *  - Accuracy guard: a learner who is struggling is not ready to lose the
 *    support, so when the last ACCURACY_WINDOW answers show they are below
 *    MIN_ACCURACY_PCT the prompt waits. With fewer than MIN_ANSWERS answers
 *    there is too little to judge and words known decides alone.
 */
export const ROMANIZATION_MILESTONES = [15, 40, 100] as const;
export const ACCURACY_WINDOW = 40;
export const MIN_ANSWERS = 20;
export const MIN_ACCURACY_PCT = 75;

/** The stage that means "never ask again": answered at every milestone, or
 *  romanization was turned off from the prompt. */
export const PROMPT_FINISHED = ROMANIZATION_MILESTONES.length;

export interface PromptInput {
  romanizationVisible: boolean;
  onboardingDone: boolean;
  /** How many milestones have been answered already (0 = never asked). */
  stage: number;
  knownWords: number;
  results: readonly DrillResult[];
}

/** Accuracy (0–100) of the most recent answers, or null with too few. */
export function recentAccuracy(results: readonly DrillResult[]): number | null {
  const recent = [...results].sort((a, b) => b.at - a.at).slice(0, ACCURACY_WINDOW);
  if (recent.length < MIN_ANSWERS) return null;
  return Math.round((recent.filter((r) => r.correct).length / recent.length) * 100);
}

export function shouldAskToDropRomanization(p: PromptInput): boolean {
  if (!p.romanizationVisible || !p.onboardingDone) return false;
  if (p.stage >= PROMPT_FINISHED) return false;
  if (p.knownWords < ROMANIZATION_MILESTONES[p.stage]) return false;
  const pct = recentAccuracy(p.results);
  return pct === null || pct >= MIN_ACCURACY_PCT;
}

/** The stage after "Not yet": the next milestone the learner has not reached
 *  yet, so someone who jumped past two milestones is not asked twice in a row. */
export function stageAfterSnooze(stage: number, knownWords: number): number {
  let next = stage + 1;
  while (next < PROMPT_FINISHED && knownWords >= ROMANIZATION_MILESTONES[next]) next++;
  return Math.min(next, PROMPT_FINISHED);
}
