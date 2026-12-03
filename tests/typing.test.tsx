// @vitest-environment jsdom
import "fake-indexeddb/auto";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { MemoryRouter } from "react-router";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { db } from "../src/db/db";
import { allWords } from "../src/content";
import TypingDrillRoute from "../src/features/drills/typing/TypingDrill";

vi.mock("../src/audio/useKoreanTTS", () => ({
  useKoreanTTS: () => ({ status: "unsupported", enabled: false }),
}));

let root: Root;
let container: HTMLDivElement;
const words = allWords.filter((w) => ["w_jeo", "w_mul", "w_masida"].includes(w.id));
const keys: Record<string, string[]> = {
  저: ["KeyW", "KeyJ"],
  물: ["KeyA", "KeyN", "KeyF"],
  마시다: ["KeyA", "KeyK", "KeyT", "KeyL", "KeyE", "KeyK"],
};

async function mount(path = "/drill/typing") {
  root = createRoot(container);
  await act(async () => root.render(
    <MemoryRouter initialEntries={[path]}><TypingDrillRoute /></MemoryRouter>,
  ));
}

async function waitForText(text: string) {
  await vi.waitFor(async () => {
    await act(async () => { await new Promise((resolve) => setTimeout(resolve, 10)); });
    expect(container.textContent).toContain(text);
  });
}

async function learn() {
  expect(words).toHaveLength(3);
  await act(async () => {
    await db.knownWords.bulkPut(words.map((w) => ({ wordId: w.id, learnedAt: 1 })));
  });
}

beforeEach(async () => {
  Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
  await db.knownWords.clear();
  await db.drillResults.clear();
  await db.srsCards.clear();
  container = document.createElement("div");
  document.body.append(container);
});

afterEach(async () => {
  await act(async () => root?.unmount());
  container.remove();
});

it("loads learned words asynchronously, composes and scores input, and survives remount", async () => {
  await learn();
  for (let pass = 0; pass < 2; pass++) {
    await mount();
    await waitForText("Type the Korean");
    const prompt = container.querySelector(".text-xl.font-bold")!.textContent!;
    const word = words.find((w) => prompt === w.en)!;
    expect(word).toBeDefined();
    for (const code of keys[word.ko]) {
      await act(async () => window.dispatchEvent(new KeyboardEvent("keydown", { code, key: code.slice(-1).toLowerCase(), bubbles: true })));
    }
    expect(container.textContent).toContain(word.ko);
    await act(async () => window.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true })));
    // The scoreboard moved into the page rail and reads "1 of 1 correct"
    // rather than "1/1 correct" (BAD-281).
    await waitForText("of 1 correct · 100%");
    await vi.waitFor(async () => {
      expect(await db.drillResults.where("kind").equals("typing").count()).toBe(pass + 1);
    });
    expect((await db.drillResults.toArray()).every((row) => row.correct)).toBe(true);
    if (pass === 0) await act(async () => root.unmount());
  }
});

it("starts from the empty state when words are learned while mounted", async () => {
  await mount();
  await waitForText("No words to type yet");
  await learn();
  await waitForText("Type the Korean");
});

it("renders the empty review state when no typing mistakes exist", async () => {
  await learn();
  await mount("/drill/typing?review=1");
  await waitForText("Nothing left to review");
});

it("scores a clipboard-pasted answer in the standalone typing drill", async () => {
  await learn();
  await mount();
  await waitForText("Type the Korean");
  const prompt = container.querySelector(".text-xl.font-bold")!.textContent!;
  const word = words.find((w) => prompt === w.en)!;
  const paste = new Event("paste", { bubbles: true, cancelable: true });
  Object.defineProperty(paste, "clipboardData", { value: { getData: () => word.ko } });
  await act(async () => { window.dispatchEvent(paste); });
  expect(paste.defaultPrevented).toBe(true);
  expect(container.textContent).toContain(word.ko);
  await act(async () => window.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter" })));
  await vi.waitFor(async () => {
    const results = await db.drillResults.where("kind").equals("typing").toArray();
    expect(results).toHaveLength(1);
    expect(results[0]?.correct).toBe(true);
  });
});


it("keeps Android composition quiet and accepts a tapped Korean answer", async () => {
  const ua = vi.spyOn(navigator, "userAgent", "get").mockReturnValue("Mozilla/5.0 Android");
  try {
    await act(async () => { await db.knownWords.put({ wordId: "w_jeo", learnedAt: 1 }); });
    await mount();
    await waitForText("Type the Korean");
    await act(async () => {
      window.dispatchEvent(new CompositionEvent("compositionstart"));
      window.dispatchEvent(new KeyboardEvent("keydown", { key: "Process" }));
    });
    expect(container.textContent).not.toContain("system Korean keyboard seems active");
    expect(container.querySelector("input, textarea, [contenteditable]")).toBeNull();
    for (const key of ["ㅈ", "ㅓ"]) {
      const button = [...container.querySelectorAll("button")].find(b => b.textContent === key)!;
      await act(async () => button.click());
    }
    const submit = [...container.querySelectorAll("button")].find(b => b.textContent?.startsWith("Check"))!;
    await act(async () => submit.click());
    await waitForText("of 1 correct · 100%");
  } finally { ua.mockRestore(); }
});


it("clears the answer when a one-word pool starts its next round", async () => {
  await act(async () => { await db.knownWords.put({ wordId: "w_jeo", learnedAt: 1 }); });
  await mount();
  await waitForText("Type the Korean");
  for (const code of keys["저"]) {
    await act(async () => window.dispatchEvent(new KeyboardEvent("keydown", { code })));
  }
  await act(async () => window.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter" })));
  await waitForText("Correct!");
  await vi.waitFor(async () => {
    await act(async () => { await new Promise(resolve => setTimeout(resolve, 50)); });
    const check = [...container.querySelectorAll("button")].find(b => b.textContent?.startsWith("Check"));
    expect(check).toBeDefined();
    expect(check!.disabled).toBe(true);
    expect(container.querySelector(".tracking-wide")?.textContent).toBe("");
    expect(container.textContent).toContain("of 1 correct · 100%");
  }, { timeout: 2000 });
});
