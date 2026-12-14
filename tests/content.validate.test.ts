import { describe, it, expect } from "vitest";
import { content } from "../src/content";
import { lessonCohesionDebt, validateContent, type ContentError } from "../src/lib/validateContent";
import type { ContentBundle } from "../src/lib/schemas";

const clone = (): ContentBundle => structuredClone(content);

const codes = (errors: ContentError[]) => errors.map((e) => e.code);

describe("shipped content", () => {
  it("passes every pedagogy rule", () => {
    const errors = validateContent(content);
    if (errors.length > 0) {
      const report = errors.map((e) => `  [${e.code}] ${e.message}`).join("\n");
      expect.fail(`Content validation failed:\n${report}`);
    }
  });
});

describe("validator catches broken content", () => {
  it("flags a sentence word from a later module", () => {
    const b = clone();
    // invent a later module owning one of the words a sentence uses
    b.modules.push({
      id: "m99",
      title: "Later",
      order: 99,
      contentMd: "modules/module-1.md",
      wordIds: [],
      sentenceIds: [],
    });
    const mul = b.words.find((w) => w.id === "w_mul")!;
    mul.moduleId = "m99";
    b.modules.find((m) => m.id === "m1")!.wordIds = b.modules
      .find((m) => m.id === "m1")!
      .wordIds.filter((id) => id !== "w_mul");
    b.modules.find((m) => m.id === "m99")!.wordIds.push("w_mul");
    expect(codes(validateContent(b))).toContain("word-from-later-module");
  });

  it("flags a Module 1 sentence borrowing a real Module 2 word", () => {
    // The real cross-module case (A.4): m2 ships words like 어제 — a
    // sentence that lives in m1 may not use them.
    const b = clone();
    const s = b.sentences.find((x) => x.id === "s_water")!;
    s.wordIds.push("w_eoje");
    expect(codes(validateContent(b))).toContain("word-from-later-module");
  });

  it("accepts Module 2 sentences built on Module 1 words (earlier is fine)", () => {
    // s2_morning_bread uses m1's 먹다 alongside m2 vocab — the shipped
    // content passing proves same-or-earlier gating works across modules.
    const errors = validateContent(content).filter((e) =>
      e.message.includes("s2_"),
    );
    expect(errors).toEqual([]);
  });

  it("flags a missing word reference", () => {
    const b = clone();
    b.sentences[0]!.wordIds.push("w_does_not_exist");
    expect(codes(validateContent(b))).toContain("missing-word");
  });

  it("flags a chunk id missing from one layer", () => {
    const b = clone();
    b.sentences[0]!.ko = b.sentences[0]!.ko.filter((c) => c.id !== "o");
    expect(codes(validateContent(b))).toContain("chunk-mismatch");
  });

  it("flags inconsistent roles for the same chunk id", () => {
    const b = clone();
    b.sentences[0]!.gloss[0]!.role = "place";
    expect(codes(validateContent(b))).toContain("chunk-role-mismatch");
  });

  it("flags duplicate ids", () => {
    const b = clone();
    b.words.push({ ...b.words[0]! });
    expect(codes(validateContent(b))).toContain("dup-id");
  });

  it("flags a word in no module checklist", () => {
    const b = clone();
    b.words.push({
      id: "w_ghost",
      ko: "유령",
      rom: "yuryeong",
      en: "ghost",
      pos: "noun",
      moduleId: "m1",
    });
    expect(codes(validateContent(b))).toContain("orphan-word");
  });

  it("flags a Ring 2 particle its module does not list", () => {
    const b = clone();
    const m31 = b.modules.find((m) => m.id === "m31")!;
    m31.wordIds = m31.wordIds.filter((id) => id !== "w_p_mada");
    const errors = validateContent(b).filter((e) => e.code === "orphan-word");
    expect(errors.map((e) => e.message)).toEqual([expect.stringContaining('"w_p_mada"')]);
  });

  it("keeps Ring 1 particles outside the checklist", () => {
    const b = clone();
    expect(b.modules.find((m) => m.id === "m1")!.wordIds).not.toContain("w_p_neun");
    expect(codes(validateContent(b))).not.toContain("orphan-word");
  });

  it("flags a word listed in a module other than its own", () => {
    const b = clone();
    b.words.find((w) => w.id === "w_p_mada")!.moduleId = "m32";
    expect(codes(validateContent(b))).toContain("word-module-mismatch");
  });

  it("flags a sentence in no module", () => {
    const b = clone();
    const m1 = b.modules.find((m) => m.id === "m1")!;
    m1.sentenceIds = m1.sentenceIds.filter((id) => id !== "s_water");
    expect(codes(validateContent(b))).toContain("orphan-sentence");
  });

  it("flags particles listed as gated sentence words", () => {
    const b = clone();
    b.sentences[0]!.wordIds.push("w_p_neun");
    expect(codes(validateContent(b))).toContain("particle-in-word-ids");
  });

  it("flags a confusable group too small to quiz", () => {
    const b = clone();
    b.confusables = b.confusables.filter(
      (c) => c.group !== "tense" || c.r === "kk" || c.r === "tt",
    );
    expect(codes(validateContent(b))).toContain("confusable-group-too-small");
  });

  it("flags non-Hangul word text", () => {
    const b = clone();
    b.words.find((w) => w.id === "w_mul")!.ko = "water!";
    expect(codes(validateContent(b))).toContain("word-not-typeable");
  });

  it("flags two sentences rendering identical Korean (recycling rule)", () => {
    const b = clone();
    const donor = b.sentences.find((s) => s.id === "s_water")!;
    b.sentences.push({ ...structuredClone(donor), id: "s_water_copy" });
    b.modules.find((m) => m.id === "m1")!.sentenceIds.push("s_water_copy");
    expect(codes(validateContent(b))).toContain("dup-sentence-text");
  });

  it("flags missing, wrong, and extra romanization terminal marks", () => {
    const b = clone();
    const question = b.sentences.find((s) => s.id === "s24_good_idea")!;
    question.rom = question.rom!.slice(0, -1);
    expect(codes(validateContent(b))).toContain("sentence-rom-terminal-mark");

    question.rom += "?";
    expect(codes(validateContent(b))).toContain("sentence-rom-terminal-mark");

    question.rom = question.rom.slice(0, -1) + "!";
    b.sentences.find((s) => s.id === "s_water")!.rom += ".";
    expect(codes(validateContent(b))).toContain("sentence-rom-terminal-mark");
  });

  it("flags duplicate module orders", () => {
    const b = clone();
    b.modules[1]!.order = b.modules[0]!.order;
    expect(codes(validateContent(b))).toContain("dup-module-order");
  });
});

describe("authored lessons and register pairs (CURRICULUM §2a, BAD-845)", () => {
  const m1 = (b: ContentBundle) => b.modules.find((m) => m.id === "m1")!;

  it("flags a word lesson with no predicate or no phrase using two of its words", () => {
    const b = clone();
    // "Drinks" without its phrases has verbs but nothing built from them.
    m1(b).lessons![2]!.phraseIds = [];
    b.phrases = b.phrases.filter((p) => !p.id.startsWith("p1_drink") && p.id !== "p1_like_coffee");
    expect(codes(validateContent(b))).toContain("lesson-not-buildable");
  });

  it("flags a phrase that uses a word from a later lesson", () => {
    const b = clone();
    b.phrases.find((p) => p.id === "p1_drink_water")!.wordIds.push("w_jip");
    expect(codes(validateContent(b))).toContain("lesson-word-too-late");
  });

  it("flags a phrase longer than three blocks, and authored lessons that drop a word", () => {
    const b = clone();
    b.phrases.find((p) => p.id === "p1_drink_water")!.ko = ["저는", "물을", "많이", "마셔요"];
    m1(b).lessons![1]!.wordIds = m1(b).lessons![1]!.wordIds.slice(1);
    const found = codes(validateContent(b));
    expect(found).toContain("phrase-shape");
    expect(found).toContain("lesson-words-mismatch");
  });

  it("flags a lesson before M19 that teaches both members of a register pair", () => {
    const b = clone();
    const na = b.words.find((w) => w.id === "w_na")!;
    na.moduleId = "m1";
    b.modules.find((m) => m.id === "m19")!.wordIds = b.modules.find((m) => m.id === "m19")!.wordIds.filter((id) => id !== "w_na");
    m1(b).wordIds.push("w_na");
    m1(b).lessons![1]!.wordIds.push("w_na");
    expect(codes(validateContent(b))).toContain("register-pair-in-lesson");
  });

  it("measures the cohesion debt of modules still sliced by position", () => {
    const debt = lessonCohesionDebt(content);
    console.warn(`[cohesion] ${debt.failing} of ${debt.lessons} positional lessons are not buildable yet (CURRICULUM §2a)`);
    expect(debt.lessons).toBeGreaterThan(0);
    expect(debt.failing).toBeLessThanOrEqual(debt.lessons);
  });

  it("keeps all of Ring 1 (through M30) on authored lessons, so cohesion is an error there (BAD-846)", () => {
    const last = content.modules.find(m => m.id === "m30")!.order;
    const positional = content.modules.filter(m => m.order <= last && m.wordIds.length && !m.lessons?.length).map(m => m.id);
    expect(positional).toEqual([]);
  });
});

