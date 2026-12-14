// @vitest-environment jsdom
import "fake-indexeddb/auto";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { MemoryRouter, Route, Routes } from "react-router";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { allSentences, moduleById, wordById } from "../src/content";
import { db } from "../src/db/db";
import { answerLesson, finishLesson, startLesson } from "../src/db/lessons";
import { clearAllProgress } from "../src/db/repo";
import { buildLessonSteps, isIntroCard, splitLessons, type LessonRun } from "../src/lib/lessons";
import ReviewPage from "../src/features/review/ReviewPage";
import StruggledPracticeRoute from "../src/features/review/StruggledPractice";
import type { DrillResult, SrsCard } from "../src/types";

// BAD-851: the Review page's "Struggled with" list, on the shared rule in
// lib/struggled (BAD-852), and its wording next to the daily review.

vi.mock("../src/audio/useKoreanTTS", () => ({
  useKoreanTTS: () => ({ status: "unsupported", enabled: false }),
}));

const DAY = 24 * 60 * 60 * 1000;
const module = moduleById.get("m3")!;
const lesson = splitLessons(module)[0]!;
const newRun = (): LessonRun => ({ id: "run-1", lessonId: lesson.id, moduleId: module.id, wordIds: lesson.wordIds,
  steps: buildLessonSteps(lesson, module, wordById, allSentences, new Set(), []),
  cursor: 0, answers: [], xp: 0, startedAt: Date.now() });

let root: Root;
let container: HTMLDivElement;

async function mount(path = "/review") {
  root = createRoot(container);
  await act(async () =>
    root.render(
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/review" element={<ReviewPage />} />
          <Route path="/review/struggled" element={<StruggledPracticeRoute />} />
        </Routes>
      </MemoryRouter>,
    ),
  );
}

async function waitForText(text: string) {
  await vi.waitFor(async () => {
    await act(async () => { await new Promise((r) => setTimeout(r, 10)); });
    expect(container.textContent).toContain(text);
  });
}

/** The Struggled-with card only, so a word in the due banner can't match. */
const struggledCard = () => container.querySelector('section[aria-labelledby="struggled-heading"]')?.textContent ?? "";

const row = (itemId: string, correct: boolean, at: number): DrillResult => ({ kind: "word", itemId, correct, at });
const dueCard = (itemId: string): SrsCard => ({ kind: "word", itemId, interval: 0, ease: 5, due: Date.now() - 60_000, lapses: 0 });

beforeEach(async () => {
  Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
  await clearAllProgress();
  container = document.createElement("div");
  document.body.appendChild(container);
});

afterEach(async () => {
  await act(async () => root.unmount());
  container.remove();
});

it("lists a word missed and then corrected in the same lesson, with one practise button", async () => {
  let run = await startLesson(newRun());
  while (isIntroCard(run.steps[run.cursor]!)) run = await answerLesson(run.id, run.cursor, true);
  const missed = wordById.get(run.steps[run.cursor]!.itemId)!;
  run = await answerLesson(run.id, run.cursor, false);
  while (run.cursor < run.steps.length) run = await answerLesson(run.id, run.cursor, true);
  await finishLesson(run.id);

  await mount();
  await waitForText("Struggled with · 1");
  expect(struggledCard()).toContain(missed.ko);
  const ctas = [...container.querySelectorAll("a")].filter((a) => a.getAttribute("href") === "/review/struggled");
  expect(ctas.map((a) => a.textContent)).toEqual(["Practise these"]);
  expect(container.textContent).not.toContain("Nothing to review");
});

it("an item leaves only after right answers on 2 separate later days", async () => {
  const w = wordById.get(lesson.wordIds[0]!)!;
  const missAt = Date.now() - 3 * DAY;
  await db.drillResults.bulkAdd([row(w.id, false, missAt), row(w.id, true, missAt + 60_000), row(w.id, true, missAt + DAY)]);
  await mount();
  await waitForText("Struggled with · 1");
  expect(struggledCard()).toContain(w.ko);
  await act(async () => root.unmount());

  await db.drillResults.add(row(w.id, true, missAt + 2 * DAY));
  await mount();
  await waitForText("No wrong answers waiting");
  expect(struggledCard()).not.toContain(w.ko);
});

it("does not list the innocent words in a Match-the-pairs miss", async () => {
  let run = await startLesson(newRun());
  while (run.steps[run.cursor]!.kind !== "pairs") run = await answerLesson(run.id, run.cursor, true);
  const [culprit, ...innocent] = run.steps[run.cursor]!.optionIds;
  run = await answerLesson(run.id, run.cursor, false, [culprit!]);
  while (run.cursor < run.steps.length) run = await answerLesson(run.id, run.cursor, true);
  await finishLesson(run.id);

  await mount();
  await waitForText("Struggled with · 1");
  expect(struggledCard()).toContain(wordById.get(culprit!)!.ko);
  for (const id of innocent) expect(struggledCard()).not.toContain(wordById.get(id)!.ko);
});

it("empty list with reviews due: no all-clear, and it points at the due reviews", async () => {
  await db.srsCards.bulkAdd([dueCard(lesson.wordIds[0]!), dueCard(lesson.wordIds[1]!)]);
  await mount();
  await waitForText("2 items due");
  await waitForText("No wrong answers waiting");
  expect(struggledCard()).toContain("2 items are still due above");
  expect(container.textContent).not.toContain("Nothing to review");
  expect(container.textContent).not.toContain("✓");
  expect(container.querySelector("a[href='/review/struggled']")).toBeNull();
});

it("empty list with nothing due says what will appear there", async () => {
  await mount();
  await waitForText("No wrong answers waiting");
  expect(struggledCard()).toContain("Anything you get wrong in a lesson, drill or test shows up here.");
  expect(struggledCard()).not.toContain("due");
  expect(container.textContent).not.toContain("Nothing to review");
});

it("the practise pass asks the most-missed item first", async () => {
  const [a, b] = lesson.wordIds.map((id) => wordById.get(id)!);
  const t = Date.now() - DAY;
  await db.drillResults.bulkAdd([row(a!.id, false, t), row(b!.id, false, t + 1), row(b!.id, false, t + 2)]);
  await mount("/review/struggled");
  await waitForText("Struggled With");
  await waitForText(b!.ko);
  expect(container.textContent).toContain("1 of 2");
  expect(container.textContent).not.toContain(a!.ko);
});

it("a word missed both as a meaning and in typing is one chip, with the misses added", async () => {
  const w = wordById.get(lesson.wordIds[0]!)!;
  const t = Date.now() - DAY;
  await db.drillResults.bulkAdd([row(w.id, false, t), { kind: "typing", itemId: w.id, correct: false, at: t + 1 }]);
  await mount();
  await waitForText("Struggled with · 1");
  expect(struggledCard()).toContain("×2");
});
