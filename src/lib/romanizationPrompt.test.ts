import "fake-indexeddb/auto";
import { beforeEach, describe, expect, it } from "vitest";
import {
  MIN_ANSWERS,
  PROMPT_FINISHED,
  ROMANIZATION_MILESTONES,
  recentAccuracy,
  shouldAskToDropRomanization,
  stageAfterSnooze,
  type PromptInput,
} from "./romanizationPrompt";
import { DEFAULT_SETTINGS, getPersistedSettings, useSettings } from "../state/settings";
import { parseSnapshot, serializeSnapshot } from "./exportImport";
import { snapshot } from "../db/repo";
import type { DrillResult } from "../types";

const answers = (correct: number, wrong: number, from = 0): DrillResult[] => [
  ...Array.from({ length: correct }, (_, i) => ({
    itemId: `c${i}`, kind: "word" as const, correct: true, at: from + i,
  })),
  ...Array.from({ length: wrong }, (_, i) => ({
    itemId: `w${i}`, kind: "word" as const, correct: false, at: from + correct + i,
  })),
];

const base: PromptInput = {
  romanizationVisible: true,
  onboardingDone: true,
  stage: 0,
  knownWords: ROMANIZATION_MILESTONES[0],
  results: [],
};

describe("shouldAskToDropRomanization — trigger", () => {
  it("asks at the first milestone", () => {
    expect(shouldAskToDropRomanization(base)).toBe(true);
  });

  it("waits until the first milestone", () => {
    expect(
      shouldAskToDropRomanization({ ...base, knownWords: ROMANIZATION_MILESTONES[0] - 1 }),
    ).toBe(false);
  });

  it("never asks while romanization is already off", () => {
    expect(shouldAskToDropRomanization({ ...base, romanizationVisible: false })).toBe(false);
  });

  it("never asks before onboarding is finished", () => {
    expect(shouldAskToDropRomanization({ ...base, onboardingDone: false })).toBe(false);
  });

  it("never asks once every milestone is answered", () => {
    expect(
      shouldAskToDropRomanization({ ...base, stage: PROMPT_FINISHED, knownWords: 10_000 }),
    ).toBe(false);
  });

  it("waits while recent accuracy is low", () => {
    expect(shouldAskToDropRomanization({ ...base, results: answers(10, 20) })).toBe(false);
  });

  it("asks with strong recent accuracy", () => {
    expect(shouldAskToDropRomanization({ ...base, results: answers(30, 5) })).toBe(true);
  });

  it("judges only the most recent answers", () => {
    // 40 old misses, then 40 recent hits: the old ones fall out of the window.
    const results = [...answers(0, 40, 0), ...answers(40, 0, 1_000)];
    expect(recentAccuracy(results)).toBe(100);
    expect(shouldAskToDropRomanization({ ...base, results })).toBe(true);
  });

  it("ignores accuracy with too few answers to judge", () => {
    expect(recentAccuracy(answers(0, MIN_ANSWERS - 1))).toBeNull();
    expect(shouldAskToDropRomanization({ ...base, results: answers(0, MIN_ANSWERS - 1) })).toBe(true);
  });
});

describe("snooze rule", () => {
  it("'Not yet' waits for the next milestone", () => {
    const stage = stageAfterSnooze(0, ROMANIZATION_MILESTONES[0]);
    expect(stage).toBe(1);
    expect(
      shouldAskToDropRomanization({ ...base, stage, knownWords: ROMANIZATION_MILESTONES[1] - 1 }),
    ).toBe(false);
    expect(
      shouldAskToDropRomanization({ ...base, stage, knownWords: ROMANIZATION_MILESTONES[1] }),
    ).toBe(true);
  });

  it("skips milestones already passed, so it never asks twice in a row", () => {
    expect(stageAfterSnooze(0, ROMANIZATION_MILESTONES[1] + 1)).toBe(2);
  });

  it("asks at most once per milestone, then stops for good", () => {
    let stage = 0;
    let asks = 0;
    for (let known = 0; known <= 1_000; known++) {
      if (shouldAskToDropRomanization({ ...base, stage, knownWords: known })) {
        asks++;
        stage = stageAfterSnooze(stage, known);
      }
    }
    expect(asks).toBe(ROMANIZATION_MILESTONES.length);
    expect(stage).toBe(PROMPT_FINISHED);
  });
});

describe("prompt state in settings and backups", () => {
  beforeEach(() => useSettings.setState(DEFAULT_SETTINGS));

  it("a first run starts at stage 0", () => {
    expect(getPersistedSettings().romanizationPromptStage).toBe(0);
  });

  it("'Turn it off' hides romanization and finishes the prompt", () => {
    useSettings.getState().dropRomanization();
    const s = getPersistedSettings();
    expect(s.romanizationVisible).toBe(false);
    expect(s.romanizationPromptStage).toBe(PROMPT_FINISHED);
  });

  it("round-trips the stage through a backup", async () => {
    useSettings.getState().snoozeRomanizationPrompt(2);
    const json = serializeSnapshot(await snapshot(getPersistedSettings()));
    useSettings.setState(DEFAULT_SETTINGS);
    const parsed = parseSnapshot(json);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    useSettings.getState().restoreSettings(parsed.snapshot.settings);
    expect(getPersistedSettings().romanizationPromptStage).toBe(2);
  });

  it("an older backup without the field imports as stage 0", async () => {
    useSettings.getState().snoozeRomanizationPrompt(2);
    const snap = await snapshot(getPersistedSettings());
    const { romanizationPromptStage: _drop, ...old } = snap.settings;
    const parsed = parseSnapshot(JSON.stringify({ ...snap, settings: old }));
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    useSettings.getState().restoreSettings(parsed.snapshot.settings);
    expect(getPersistedSettings().romanizationPromptStage).toBe(0);
  });
});
