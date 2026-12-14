// @vitest-environment jsdom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, expect, it, vi } from "vitest";
import { allSentences, moduleById, modulesOrdered, wordById } from "../src/content";
import { JamoTilesQuestion } from "../src/features/lessons/ExerciseQuestions";
import { assignLessonFaces, buildLessonCheck, buildLessonSteps, jamoBuildTarget, jamoDistractors,
  lessonStyleRate, splitLessons, wordJamo } from "../src/lib/lessons";
import { mulberry32 } from "../src/lib/rng";
import type { LessonStep, Word } from "../src/types";
Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

it("splits a word into the letters a learner taps", () => {
  expect(wordJamo("일")).toEqual(["ㅇ", "ㅣ", "ㄹ"]);
  expect(wordJamo("사람")).toEqual(["ㅅ", "ㅏ", "ㄹ", "ㅏ", "ㅁ"]);
  expect(wordJamo("값")).toEqual(["ㄱ", "ㅏ", "ㅂ", "ㅅ"]);
  expect(wordJamo("과")).toEqual(["ㄱ", "ㅘ"]);
});

it("adds two near-miss distractor letters that are not in the word", () => {
  const d = jamoDistractors("일", mulberry32(1));
  expect(d).toHaveLength(2);
  expect(d.some(j => wordJamo("일").includes(j))).toBe(false);
});

it("puts a jamo build step in every lesson of every module, between the syllable tiles and typing", () => {
  for (const m of modulesOrdered) {
    const known = new Set<string>();
    for (const l of splitLessons(m)) {
      const steps = buildLessonSteps(l, m, wordById, allSentences, known, []);
      const own = l.wordIds.map(id => wordById.get(id)!);
      if (jamoBuildTarget(own)) {
        const build = steps.filter(s => s.phase === "Build" && !s.intro).map(s => s.kind);
        expect(build, l.id).toEqual(["tiles", "jamo", "typing"]);
        const jamo = steps.find(s => s.kind === "jamo")!;
        expect(wordJamo(wordById.get(jamo.itemId)!.ko).length).toBeGreaterThanOrEqual(3);
      }
      l.wordIds.forEach(id => known.add(id));
    }
  }
});

it("never styles a Meet card or a new word's first practice step, and styles the stated share of the rest", () => {
  for (const m of modulesOrdered.filter(m => m.wordIds.length).slice(0, 4)) {
    const known = new Set<string>();
    for (const l of splitLessons(m)) {
      const steps = buildLessonSteps(l, m, wordById, allSentences, known, []);
      const seen = new Set(known);
      let eligible = 0;
      for (const s of steps) {
        const ids = s.kind === "pairs" ? s.optionIds : [s.itemId];
        if (s.kind === "phraseMeet" || s.kind === "build") { expect(s.face, s.id).toBeUndefined(); continue; }
        if (s.kind === "meet" || s.kind === "typing" || s.kind === "role" || s.kind.startsWith("listenM")) expect(s.face, s.id).toBeUndefined();
        else if (s.kind === "pairs") {
          if (ids.some(id => seen.has(id))) eligible++;
          if (s.face) expect(s.faceWordIds!.every(id => seen.has(id))).toBe(true);
        } else {
          if (seen.has(s.itemId)) eligible++;
          else expect(s.face, `${s.id} styles a first sighting`).toBeUndefined();
        }
        if (s.kind !== "role" && s.kind !== "meet") ids.forEach(id => seen.add(id));
      }
      const styled = steps.filter(s => s.face).length;
      expect(styled, l.id).toBe(Math.round(eligible * lessonStyleRate(known.size)));
      l.wordIds.forEach(id => known.add(id));
    }
  }
});

it("rotates through handwriting, serif and sign lettering, and ramps up with the learner's level", () => {
  expect(lessonStyleRate(0)).toBe(1 / 2);
  expect(lessonStyleRate(60)).toBeCloseTo(2 / 3);
  expect(lessonStyleRate(400)).toBe(3 / 4);
  const known = new Set([...wordById.keys()].slice(0, 200));
  const steps: LessonStep[] = [...known].slice(0, 30).map((id, i) => ({ id: `s${i}`, phase: "Recall", kind: "pick", itemId: id, optionIds: [] }));
  assignLessonFaces(steps, known, mulberry32(7));
  expect(steps.filter(s => s.face)).toHaveLength(23);
  expect(new Set(steps.map(s => s.face).filter(Boolean))).toEqual(new Set(["hand", "myeongjo", "sign"]));
});

it("styles only already-known words in a Test me check", () => {
  const l = splitLessons(moduleById.get("m1")!)[0]!;
  expect(buildLessonCheck(l, wordById).every(s => !s.face)).toBe(true);
  const all = new Set(l.wordIds);
  const styled = Array.from({ length: 20 }, () => buildLessonCheck(l, wordById, all)).flat().filter(s => s.face);
  expect(styled.length).toBeGreaterThan(0);
});

const host = document.createElement("div");
document.body.append(host);
const root = createRoot(host);
afterEach(async () => { await act(async () => root.render(null)); });
const word = { ...wordById.values().next().value!, ko: "일", en: "one (1)", rom: "il" } as Word;
const letters = () => [...host.querySelectorAll<HTMLButtonElement>('[aria-label="Available letters"] button')];
async function tap(text: string) {
  const b = letters().find(b => !b.disabled && b.textContent === text);
  expect(b, text).toBeTruthy();
  await act(async () => b!.click());
}

it("builds 일 from ㅇ + ㅣ + ㄹ tiles, showing the syllable as it forms", async () => {
  const answer = vi.fn();
  await act(async () => root.render(<JamoTilesQuestion word={word} distractors={["ㅡ", "ㄴ"]} face="hand" onAnswer={answer} onNext={() => {}} />));
  expect(letters().map(b => b.textContent).sort()).toEqual(["ㄴ", "ㄹ", "ㅇ", "ㅡ", "ㅣ"].sort());
  expect(letters().every(b => b.className.includes("font-hand"))).toBe(true);
  await tap("ㅇ"); await tap("ㅣ");
  expect(host.querySelector('[aria-label="Built word"]')!.textContent).toBe("이");
  await tap("ㄹ");
  expect(host.querySelector('[aria-label="Built word"]')!.textContent).toBe("일");
  await act(async () => [...host.querySelectorAll("button")].find(b => b.textContent === "Check")!.click());
  expect(answer).toHaveBeenCalledExactlyOnceWith(true);
  expect(host.textContent).toContain("ㅇ + ㅣ + ㄹ → 일");
});

it("reports a wrong build once so the lesson retries it at the end", async () => {
  const answer = vi.fn();
  await act(async () => root.render(<JamoTilesQuestion word={word} distractors={["ㅡ", "ㄴ"]} onAnswer={answer} onNext={() => {}} />));
  await tap("ㅇ"); await tap("ㅡ"); await tap("ㄹ");
  await act(async () => window.dispatchEvent(new KeyboardEvent("keydown", { key: "Backspace" })));
  expect(host.querySelector('[aria-label="Built word"]')!.textContent).toBe("으");
  await tap("ㄴ");
  await act(async () => [...host.querySelectorAll("button")].find(b => b.textContent === "Check")!.click());
  expect(answer).toHaveBeenCalledExactlyOnceWith(false);
  expect(host.textContent).toContain("This step will return at the end");
  expect(letters().every(b => b.disabled)).toBe(true);
});
