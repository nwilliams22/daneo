// @vitest-environment jsdom
import "fake-indexeddb/auto";
import "./support/dom-storage";
import { act } from "react";
import { createRoot } from "react-dom/client";
import { MemoryRouter, Route, Routes } from "react-router";
import { afterEach, expect, it, vi } from "vitest";
import { db } from "../src/db/db";
import { clearAllProgress } from "../src/db/repo";
import { confusables, wordById } from "../src/content";
import LessonPage from "../src/features/lessons/LessonPage";
import { phraseFor, wordJamo } from "../src/lib/lessons";
vi.mock("../src/audio/useKoreanTTS", () => ({
  useKoreanTTS: () => ({ status: "unsupported", enabled: false, speak: () => {}, stop: () => {} }),
}));
Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
const host = document.createElement("div");
document.body.append(host);
const root = createRoot(host);
afterEach(async () => { await act(async () => root.render(null)); await clearAllProgress(); });
async function mount() {
  await act(async () => root.render(<MemoryRouter initialEntries={["/learn/m1/lessons/1"]}>
    <Routes><Route path="/learn/:moduleId/lessons/:lessonNumber" element={<LessonPage />} /></Routes>
  </MemoryRouter>));
}
async function settled() {
  await vi.waitFor(async () => {
    // Flush React updates while waiting for IndexedDB-backed navigation.
    await act(async () => { await Promise.resolve(); });
    expect(host.querySelector("[aria-busy=true]")).toBeNull();
    const start = [...host.querySelectorAll("button")].find(b => b.textContent?.startsWith("Start or resume"));
    expect(start?.disabled ?? false).toBe(false);
  });
}
async function click(text: string) {
  await vi.waitFor(async () => {
    await act(async () => { await new Promise(resolve => setTimeout(resolve, 10)); });
    expect([...host.querySelectorAll("button")].some(b => b.textContent?.startsWith(text))).toBe(true);
  });
  const button = [...host.querySelectorAll("button")].find(b => b.textContent?.trim().startsWith(text));
  expect(button, `button ${text}`).toBeTruthy();
  await act(async () => { button!.click(); });
  await settled();
}
it("plays the shared screen through a miss, reload, typing and persisted completion", async () => {
  await mount();
  await click("Start or resume");
  expect(host.querySelector("[role=alert]")?.textContent).toBeUndefined();
  await vi.waitFor(async () => expect(await db.lessonRuns.count()).toBe(1));
  let missed = false;
  let reloaded = false;
  for (let guard = 0; guard < 80 && !host.textContent?.includes("Lesson complete"); guard++) {
    const run = (await db.lessonRuns.toArray())[0]!;
    const step = run.steps[run.cursor]!;
    if (step.kind === "meet") {
      // The button says what comes next (BAD-630).
      const after = run.steps[run.cursor + 1];
      const ko = wordById.get(step.itemId)!.ko;
      await click(after?.kind === "meet" ? "Next word" : after?.intro && after.itemId === step.itemId ? `Practise ${ko}` : "Start practice");
      continue;
    }
    if (step.kind === "phraseMeet") {
      // Words → phrases (BAD-845): a phrase card, then its build step.
      expect(host.textContent).toContain(phraseFor(step.itemId)!.en);
      await click("Build it");
      continue;
    }
    if (step.kind === "typing") {
      const e = new Event("paste", { bubbles: true, cancelable: true });
      Object.defineProperty(e, "clipboardData", { value: { getData: () => wordById.get(step.itemId)!.ko } });
      await act(async () => { window.dispatchEvent(e); });
      await click("Check");
    } else if (step.kind === "pairs") {
      for (const id of step.optionIds) {
        const word = wordById.get(id)!;
        await click(word.ko); await click(word.en);
      }
    } else if (step.kind === "tiles") {
      for (const char of wordById.get(step.itemId)!.ko) {
        const button = [...host.querySelectorAll<HTMLButtonElement>('[aria-label="Available tiles"] button')]
          .find(b => !b.disabled && b.textContent === char)!;
        await act(async () => button.click());
      }
      await click("Check");
    } else if (step.kind === "jamo") {
      for (const jamo of wordJamo(wordById.get(step.itemId)!.ko)) {
        const button = [...host.querySelectorAll<HTMLButtonElement>('[aria-label="Available letters"] button')]
          .find(b => !b.disabled && b.textContent === jamo)!;
        await act(async () => button.click());
      }
      await click("Check");
    } else if (step.kind === "build") {
      const blocks = phraseFor(step.itemId)!.ko;
      expect(step.blockDistractors).toHaveLength(1);
      for (const block of blocks) {
        const button = [...host.querySelectorAll<HTMLButtonElement>('[aria-label="Available blocks"] button')]
          .find(b => !b.disabled && b.textContent === block)!;
        await act(async () => button.click());
      }
      await click("Check");
      expect(host.textContent).toContain(blocks.join(" "));
    } else if (step.kind === "confusable") {
      await click(confusables.find(c => c.id === step.glyphId)!.r);
    } else {
      const id = missed ? step.itemId : step.optionIds.find(id => id !== step.itemId)!;
      missed = true;
      const word = wordById.get(id)!;
      const text = step.kind === "pick" || step.kind === "listenPick" ? word.ko : word.en;
      const option = [...host.querySelectorAll("button")].find(b => b.textContent?.includes(text));
      expect(option).toBeTruthy();
      await act(async () => { option!.click(); });
    }
    // Answers save independently of the Next button. Wait before unmounting.
    await vi.waitFor(async () => {
      expect((await db.lessonRuns.get(run.id))!.cursor).toBe(run.cursor + 1);
    });
    if (!reloaded) {
      await act(async () => root.render(null));
      await mount();
      await click("Start or resume");
      reloaded = true;
    } else await click("Continue");
  }
  expect(host.textContent).toContain("Lesson complete");
  const finished = (await db.lessonRuns.toArray())[0]!;
  const answered = finished.steps.filter(s => s.kind !== "meet" && s.kind !== "phraseMeet");
  // M1 lesson 1 is "Hello" (four set words), ending with its two phrases.
  expect(finished.steps.filter(s => s.kind === "build")).toHaveLength(2);
  const xp = new Set(answered.map(s => s.id)).size * 10 - 10 + 20;
  expect(finished.xp).toBe(xp);
  await vi.waitFor(() => expect(host.textContent).toContain(`+${xp} XP`), { timeout: 2000 });
  expect(host.querySelector(`[aria-label="${xp} XP earned"]`)).toBeTruthy();
  expect(host.textContent).toContain("Accuracy");
  expect(await db.knownWords.count()).toBe(4);
  // Build steps log no drill result (phrases have no review card); match
  // pairs logs one per word (four, so three extra); plus the missed retry.
  const logged = answered.filter(s => s.kind !== "build");
  expect(await db.drillResults.count()).toBe(new Set(logged.map(s => s.id)).size + 3 + 1);
  expect((await db.lessonProgress.toArray())[0]!.stars).toBe(1);
});
