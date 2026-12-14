// @vitest-environment jsdom
import "./support/dom-storage";
import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, expect, it, vi } from "vitest";
import { wordById } from "../src/content";
import { MatchPairsQuestion } from "../src/features/lessons/ExerciseQuestions";

const played = vi.hoisted(() => [] as string[]);
vi.mock("../src/audio/sfx", () => ({ playSfx: (id: string) => { played.push(id); return Promise.resolve(); } }));
Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

const host = document.createElement("div");
document.body.append(host);
const root = createRoot(host);
afterEach(async () => { await act(async () => root.render(null)); played.length = 0; });

const words = ["w_jeo", "w_na", "w_chingu"].map(id => wordById.get(id)).filter(w => !!w);
const tile = (text: string) => [...host.querySelectorAll<HTMLButtonElement>("button")].find(b => b.textContent === text)!;

it("a wrong pair flashes red, plays the wrong sound and reveals nothing (BAD-630 owner addition)", async () => {
  expect(words.length).toBe(3);
  const onAnswer = vi.fn();
  await act(async () => root.render(<MatchPairsQuestion words={words} onAnswer={onAnswer} onNext={() => {}} />));
  const [a, b] = words;
  await act(async () => tile(a!.ko).click());
  await act(async () => tile(b!.en).click());
  expect(played).toEqual(["incorrect"]);
  expect(tile(a!.ko).dataset.pair).toBe("wrong");
  expect(tile(b!.en).dataset.pair).toBe("wrong");
  expect(tile(a!.ko).getAttribute("aria-pressed")).toBe("false");
  // No correction text: neither the right meaning of a nor the right word for b is shown.
  expect(host.textContent).not.toMatch(/means|The answer|You picked/);
  expect(host.textContent).toContain("0 / 3 matched");
  expect(tile(a!.ko).disabled).toBe(false);
  expect(onAnswer).not.toHaveBeenCalled();
});

it("a right pair flashes green, plays the success sound and locks; one miss marks the step wrong", async () => {
  const onAnswer = vi.fn();
  await act(async () => root.render(<MatchPairsQuestion words={words} onAnswer={onAnswer} onNext={() => {}} />));
  await act(async () => tile(words[0]!.ko).click());
  await act(async () => tile(words[1]!.en).click());
  for (const w of words) {
    await act(async () => tile(w.ko).click());
    await act(async () => tile(w.en).click());
    expect(tile(w.ko).dataset.pair).toBe("right");
    expect(tile(w.ko).disabled).toBe(true);
  }
  expect(played).toEqual(["incorrect", "correct", "correct", "correct"]);
  expect(onAnswer).toHaveBeenCalledWith(false, [words[0]!.id]);
  expect(host.textContent).toContain("with 1 wrong try");
});

it("all pairs right first time passes the step", async () => {
  const onAnswer = vi.fn();
  await act(async () => root.render(<MatchPairsQuestion words={words} onAnswer={onAnswer} onNext={() => {}} />));
  for (const w of words) { await act(async () => tile(w.ko).click()); await act(async () => tile(w.en).click()); }
  expect(onAnswer).toHaveBeenCalledWith(true, []);
});
