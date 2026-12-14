// @vitest-environment jsdom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, expect, it, vi } from "vitest";
import { MatchPairsQuestion, SyllableTilesQuestion } from "../src/features/lessons/ExerciseQuestions";
import { moduleById, wordById } from "../src/content";
Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
const host = document.createElement("div");
document.body.append(host);
const root = createRoot(host);
const words = moduleById.get("m1")!.wordIds.slice(0, 5).map(id => wordById.get(id)!);
afterEach(async () => { await act(async () => root.render(null)); });
async function click(text: string, scope: HTMLElement = host) {
  const button = [...scope.querySelectorAll("button")].find(b => b.textContent === text && !b.disabled);
  expect(button, text).toBeTruthy();
  await act(async () => button!.click());
}
it("rejects mismatches without consuming tiles and reports the round once after all five matches", async () => {
  const answer = vi.fn();
  await act(async () => root.render(<MatchPairsQuestion words={words} onAnswer={answer} onNext={() => {}} />));
  await click(words[0]!.ko); await click(words[1]!.en);
  // The owner's rule (BAD-630): a mismatch says "try again" and never shows the right pair.
  expect(host.textContent).toContain("Not a pair. Try again.");
  expect(host.textContent).not.toContain("means");
  expect(host.querySelectorAll("button:disabled")).toHaveLength(0);
  expect(answer).not.toHaveBeenCalled();
  for (const w of words) { await click(w.ko); await click(w.en); }
  expect(answer).toHaveBeenCalledExactlyOnceWith(false, [words[0]!.id]);
  expect(host.querySelectorAll("button:disabled")).toHaveLength(10);
});
it("supports pair selection with desktop number keys and Enter to continue", async () => {
  const answer = vi.fn(), next = vi.fn();
  await act(async () => root.render(<MatchPairsQuestion words={words} onAnswer={answer} onNext={next} />));
  for (const w of words) {
    await act(async () => window.dispatchEvent(new KeyboardEvent("keydown", { key: "1" })));
    await click(w.en);
  }
  expect(answer).toHaveBeenCalledExactlyOnceWith(true, []);
  await act(async () => window.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter" })));
  expect(next).toHaveBeenCalledOnce();
});
it("keeps repeated syllables separate, supports removal, ignores distractors and locks a checked answer", async () => {
  const answer = vi.fn();
  const word = { ...words[0]!, ko: "나나", en: "test word" };
  await act(async () => root.render(<SyllableTilesQuestion word={word} distractors={["가", "다"]} onAnswer={answer} onNext={() => {}} />));
  const pool = host.querySelector('[aria-label="Available tiles"]') as HTMLElement;
  await click("나", pool); await click("나", pool);
  await act(async () => window.dispatchEvent(new KeyboardEvent("keydown", { key: "Backspace" })));
  expect(host.querySelector('[aria-label="Your word"]')!.textContent).toBe("나");
  await click("나", pool); await click("Check");
  expect(answer).toHaveBeenCalledExactlyOnceWith(true);
  expect(pool.querySelectorAll("button:disabled")).toHaveLength(4);
});
it("explains a wrong tile order and reports it for the lesson retry", async () => {
  const answer = vi.fn();
  await act(async () => root.render(<SyllableTilesQuestion word={{ ...words[0]!, ko: "가나" }} distractors={["다"]} onAnswer={answer} onNext={() => {}} />));
  const pool = host.querySelector('[aria-label="Available tiles"]') as HTMLElement;
  await click("나", pool); await click("가", pool); await click("Check");
  expect(answer).toHaveBeenCalledExactlyOnceWith(false);
  expect(host.textContent).toContain("This step will return at the end");
});
