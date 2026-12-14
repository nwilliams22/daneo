import type { ContentBundle } from "./schemas";
import { splitLessons } from "./lessons";

// Pure content validator — enforces the pedagogy rules that make this app
// what it is (PROJECT.md §1, §6.1). Runs via `npm run validate:content`;
// the build fails if any rule is violated.

export interface ContentError {
  code:
    | "dup-id"
    | "dup-module-order"
    | "missing-word"
    | "missing-sentence"
    | "orphan-word"
    | "word-module-mismatch"
    | "orphan-sentence"
    | "multi-module-word"
    | "multi-module-sentence"
    | "word-from-later-module"
    | "particle-in-word-ids"
    | "chunk-mismatch"
    | "chunk-role-mismatch"
    | "confusable-group-too-small"
    | "gap-too-few-meanings"
    | "word-not-typeable"
    | "dup-sentence-text"
    | "sentence-rom-terminal-mark"
    | "lesson-words-mismatch"
    | "missing-phrase"
    | "orphan-phrase"
    | "phrase-shape"
    | "lesson-word-too-late"
    | "lesson-sentence-not-in-module"
    | "lesson-not-buildable"
    | "register-pair-in-lesson";
  message: string;
}

const HANGUL_ONLY = /^[가-힣ㄱ-ㆎ\s]+$/;

export function validateContent(bundle: ContentBundle): ContentError[] {
  const errors: ContentError[] = [];
  const err = (code: ContentError["code"], message: string) =>
    errors.push({ code, message });

  // ---- unique ids everywhere ----
  const checkUnique = (kind: string, ids: string[]) => {
    const seen = new Set<string>();
    for (const id of ids) {
      if (seen.has(id)) err("dup-id", `Duplicate ${kind} id "${id}"`);
      seen.add(id);
    }
  };
  checkUnique("word", bundle.words.map((w) => w.id));
  checkUnique("sentence", bundle.sentences.map((s) => s.id));
  checkUnique("confusable", bundle.confusables.map((c) => c.id));
  checkUnique("gap", bundle.gap.map((g) => g.id));
  checkUnique("module", bundle.modules.map((m) => m.id));

  const wordById = new Map(bundle.words.map((w) => [w.id, w]));
  const sentenceIds = new Set(bundle.sentences.map((s) => s.id));
  const moduleById = new Map(bundle.modules.map((m) => [m.id, m]));

  // ---- module orders unique ----
  const orders = new Set<number>();
  for (const m of bundle.modules) {
    if (orders.has(m.order))
      err("dup-module-order", `Module order ${m.order} used more than once`);
    orders.add(m.order);
  }

  // ---- module references exist ----
  for (const m of bundle.modules) {
    for (const wid of m.wordIds)
      if (!wordById.has(wid))
        err("missing-word", `Module ${m.id} lists unknown word "${wid}"`);
    for (const sid of m.sentenceIds)
      if (!sentenceIds.has(sid))
        err("missing-sentence", `Module ${m.id} lists unknown sentence "${sid}"`);
  }

  // ---- every word belongs to exactly one module checklist: its own ----
  // Ring 1 particles sit outside the checklist by design (CURRICULUM.md §4):
  // the module's markdown and the gloss teach them. From Ring 2 on, a
  // particle is listed like any other word, so a lesson teaches it.
  const wordToModule = new Map<string, string>();
  for (const m of bundle.modules) {
    for (const wid of m.wordIds) {
      if (wordToModule.has(wid))
        err(
          "multi-module-word",
          `Word "${wid}" appears in module ${wordToModule.get(wid)} and ${m.id}`,
        );
      wordToModule.set(wid, m.id);
    }
  }
  for (const w of bundle.words) {
    const listedIn = wordToModule.get(w.id);
    if (listedIn === undefined) {
      const ring1Particle = w.pos === "particle" && (moduleById.get(w.moduleId)?.ring ?? 1) === 1;
      if (!ring1Particle)
        err(
          "orphan-word",
          `Word "${w.id}" (${w.ko}) is in no module checklist — module ${w.moduleId} must list it or it can never be learned`,
        );
    } else if (listedIn !== w.moduleId)
      err(
        "word-module-mismatch",
        `Word "${w.id}" (${w.ko}) has moduleId ${w.moduleId} but is listed in module ${listedIn}`,
      );
  }

  // ---- every sentence belongs to exactly one module ----
  const sentenceToModule = new Map<string, string>();
  for (const m of bundle.modules) {
    for (const sid of m.sentenceIds) {
      if (sentenceToModule.has(sid))
        err(
          "multi-module-sentence",
          `Sentence "${sid}" appears in module ${sentenceToModule.get(sid)} and ${m.id}`,
        );
      sentenceToModule.set(sid, m.id);
    }
  }
  for (const s of bundle.sentences) {
    if (!sentenceToModule.has(s.id))
      err("orphan-sentence", `Sentence "${s.id}" is in no module`);
  }

  // ---- word-first gating (§6.1): sentences may only use same-or-earlier-module words ----
  for (const s of bundle.sentences) {
    const moduleId = sentenceToModule.get(s.id);
    const sentenceModule = moduleId ? moduleById.get(moduleId) : undefined;
    for (const wid of s.wordIds) {
      const w = wordById.get(wid);
      if (!w) {
        err("missing-word", `Sentence ${s.id} references unknown word "${wid}"`);
        continue;
      }
      if (w.pos === "particle") {
        err(
          "particle-in-word-ids",
          `Sentence ${s.id} lists particle "${wid}" in wordIds — wordIds are gated content words only`,
        );
        continue;
      }
      if (sentenceModule) {
        const wordModule = moduleById.get(w.moduleId);
        if (wordModule && wordModule.order > sentenceModule.order)
          err(
            "word-from-later-module",
            `Sentence ${s.id} (module ${sentenceModule.id}, order ${sentenceModule.order}) uses word "${wid}" from later module ${wordModule.id} (order ${wordModule.order})`,
          );
      }
    }
  }

  // ---- chunk alignment: identical id sets and consistent roles across layers ----
  for (const s of bundle.sentences) {
    const layers = { en: s.en, gloss: s.gloss, ko: s.ko } as const;
    const idSets = Object.entries(layers).map(([name, chunks]) => ({
      name,
      ids: new Set(chunks.map((c) => c.id)),
      chunks,
    }));
    for (const layer of idSets) {
      if (layer.ids.size !== layer.chunks.length)
        err("chunk-mismatch", `Sentence ${s.id}: duplicate chunk ids in ${layer.name}`);
    }
    const [enSet, glossSet, koSet] = idSets;
    for (const id of enSet.ids) {
      if (!glossSet.ids.has(id))
        err("chunk-mismatch", `Sentence ${s.id}: chunk "${id}" present in en but missing from gloss`);
      if (!koSet.ids.has(id))
        err("chunk-mismatch", `Sentence ${s.id}: chunk "${id}" present in en but missing from ko`);
    }
    for (const id of glossSet.ids)
      if (!enSet.ids.has(id))
        err("chunk-mismatch", `Sentence ${s.id}: chunk "${id}" present in gloss but missing from en`);
    for (const id of koSet.ids)
      if (!enSet.ids.has(id))
        err("chunk-mismatch", `Sentence ${s.id}: chunk "${id}" present in ko but missing from en`);

    const roleOf = new Map<string, string>();
    for (const { name, chunks } of idSets) {
      for (const c of chunks) {
        const prior = roleOf.get(c.id);
        if (prior === undefined) roleOf.set(c.id, c.role);
        else if (prior !== c.role)
          err(
            "chunk-role-mismatch",
            `Sentence ${s.id}: chunk "${c.id}" has role "${c.role}" in ${name} but "${prior}" elsewhere`,
          );
      }
    }
  }

  // ---- confusable groups must support a 4-option same-group quiz (§6.2) ----
  const groups = new Map<string, Set<string>>();
  for (const c of bundle.confusables) {
    if (!groups.has(c.group)) groups.set(c.group, new Set());
    groups.get(c.group)!.add(c.r);
  }
  for (const [group, roms] of groups) {
    if (roms.size < 4)
      err(
        "confusable-group-too-small",
        `Confusable group "${group}" has only ${roms.size} distinct roman values — a 4-option same-group quiz is impossible`,
      );
  }

  // ---- gap quiz needs 4 distinct real meanings overall ----
  const reals = new Set(bundle.gap.map((g) => g.real));
  if (bundle.gap.length > 0 && reals.size < 4)
    err(
      "gap-too-few-meanings",
      `Only ${reals.size} distinct gap "real" meanings — the guess-the-meaning quiz needs at least 4`,
    );

  // ---- recycling rule (CURRICULUM.md §4): blocks repeat, assemblies don't —
  // no two sentences may render identical Korean text ----
  const koTexts = new Map<string, string>();
  for (const s of bundle.sentences) {
    const text = s.ko.map((c) => c.t).filter(Boolean).join(" ");
    const prior = koTexts.get(text);
    if (prior)
      err(
        "dup-sentence-text",
        `Sentence ${s.id} renders the same Korean as ${prior} ("${text}") — every sentence must be a fresh combination`,
      );
    else koTexts.set(text, s.id);
  }

  // ---- learner-facing Korean and romanization share terminal punctuation ----
  const terminalMarks = ".?!";
  for (const s of bundle.sentences) {
    const ko = s.ko.map((c) => c.t).filter(Boolean).join(" ").trimEnd();
    const rom = (s.rom ?? "").trimEnd();
    if (!ko || !rom) continue;
    const koMark = ko.slice(-1);
    const romMark = rom.slice(-1);
    if (
      (terminalMarks.includes(koMark) && romMark !== koMark) ||
      (terminalMarks.includes(romMark) && !terminalMarks.includes(koMark))
    )
      err(
        "sentence-rom-terminal-mark",
        `Sentence ${s.id}: Korean ends in "${koMark}" but romanization ends in "${romMark}"`,
      );
  }

  // ---- typing drill: word Korean must be modern Hangul (composable) ----
  for (const w of bundle.words) {
    if (!HANGUL_ONLY.test(w.ko))
      err(
        "word-not-typeable",
        `Word "${w.id}" ko "${w.ko}" contains non-Hangul characters`,
      );
  }

  validateLessons(bundle, err);
  return errors;
}

type Bundle = ContentBundle;
type Err = (code: ContentError["code"], message: string) => void;
type BundleLesson = ReturnType<typeof splitLessons>[number];

const PREDICATE_POS = new Set(["verb", "adj"]);
/** 이에요 / 예요 glued onto a noun is a predicate too (CURRICULUM §2a). */
const COPULA = /(이에요|예요|입니다)[.?!]?$/;

/**
 * A lesson can say something with its own words (CURRICULUM §2a rule 2): it
 * has a predicate — a verb or adjective among its words, or a phrase whose
 * predicate is one (or the copula) — and at least one phrase that uses two or
 * more of its words. "Put it together" lessons teach no words, and `set`
 * lessons (greetings, numbers) are fixed phrases already; both are exempt.
 */
export function lessonBuildable(lesson: BundleLesson, bundle: Bundle): boolean {
  if (!lesson.wordIds.length || lesson.kind === "set") return true;
  const words = new Map(bundle.words.map(w => [w.id, w]));
  const phrases = (lesson.phraseIds ?? []).flatMap(id => bundle.phrases.filter(p => p.id === id));
  const own = new Set(lesson.wordIds);
  const predicate = lesson.wordIds.some(id => PREDICATE_POS.has(words.get(id)?.pos ?? ""))
    || phrases.some(p => COPULA.test(p.ko.at(-1) ?? "") || p.wordIds.some(id => PREDICATE_POS.has(words.get(id)?.pos ?? "")));
  return predicate && phrases.some(p => p.wordIds.filter(id => own.has(id)).length >= 2);
}

/** Lessons in modules without authored lessons that fail the cohesion rule:
 *  the re-grouping debt CURRICULUM §2a says stays measurable. */
export function lessonCohesionDebt(bundle: Bundle): { lessons: number; failing: number } {
  const lessons = bundle.modules.filter(m => !m.lessons?.length).flatMap(m => splitLessons(m));
  return { lessons: lessons.length, failing: lessons.filter(l => !lessonBuildable(l, bundle)).length };
}

function validateLessons(bundle: Bundle, err: Err) {
  const words = new Map(bundle.words.map(w => [w.id, w]));
  const modules = new Map(bundle.modules.map(m => [m.id, m]));
  const phrases = new Map(bundle.phrases.map(p => [p.id, p]));
  const sentences = new Map(bundle.sentences.map(s => [s.id, s]));
  const phraseHome = new Map<string, string>();

  for (const p of bundle.phrases) {
    if (p.ko.length < 2 || p.ko.length > 3)
      err("phrase-shape", `Phrase ${p.id} has ${p.ko.length} blocks — a phrase is 2–3 blocks`);
    const predicates = p.wordIds.filter(id => PREDICATE_POS.has(words.get(id)?.pos ?? ""));
    if (predicates.length > 1)
      err("phrase-shape", `Phrase ${p.id} has ${predicates.length} predicates (${predicates.join(", ")}) — a phrase has one at most`);
    for (const id of p.wordIds)
      if (!words.has(id)) err("missing-word", `Phrase ${p.id} references unknown word "${id}"`);
    if (!modules.has(p.moduleId)) err("missing-phrase", `Phrase ${p.id} names unknown module ${p.moduleId}`);
  }

  for (const m of bundle.modules) {
    if (!m.lessons?.length) continue;
    const lessons = splitLessons(m);
    // Authored lessons partition the module's words exactly.
    const taught = lessons.flatMap(l => l.wordIds);
    const listed = new Set(m.wordIds);
    if (taught.length !== listed.size || taught.some(id => !listed.has(id)) || new Set(taught).size !== taught.length)
      err("lesson-words-mismatch", `Module ${m.id}: authored lessons must teach each of its ${listed.size} words exactly once`);
    const lessonOf = new Map(taught.map(id => [id, lessons.findIndex(l => l.wordIds.includes(id))]));
    const tooLate = (wordId: string, k: number, where: string) => {
      const w = words.get(wordId);
      const home = w && modules.get(w.moduleId);
      if (!w || !home) return;
      if (home.order > m.order || (home.id === m.id && (lessonOf.get(wordId) ?? Infinity) > k))
        err("lesson-word-too-late", `${where} in ${m.id} lesson ${k + 1} uses "${wordId}" (${w.ko}), taught later`);
    };
    lessons.forEach((lesson, k) => {
      for (const pid of lesson.phraseIds ?? []) {
        const p = phrases.get(pid);
        if (!p) { err("missing-phrase", `Module ${m.id} lesson ${k + 1} lists unknown phrase "${pid}"`); continue; }
        if (phraseHome.has(pid)) err("orphan-phrase", `Phrase ${pid} is in two lessons (${phraseHome.get(pid)} and ${lesson.id})`);
        phraseHome.set(pid, lesson.id);
        p.wordIds.forEach(id => tooLate(id, k, `Phrase ${pid}`));
      }
      for (const sid of lesson.sentenceIds ?? []) {
        if (!m.sentenceIds.includes(sid)) err("lesson-sentence-not-in-module", `Module ${m.id} lesson ${k + 1} drills ${sid}, which is not one of its sentences`);
        sentences.get(sid)?.wordIds.forEach(id => tooLate(id, k, `Sentence ${sid}`));
      }
      if (!lesson.wordIds.length && !lesson.sentenceIds?.length)
        err("lesson-not-buildable", `Module ${m.id} lesson ${k + 1} teaches no words and drills no sentences`);
      if (!lessonBuildable(lesson, bundle))
        err("lesson-not-buildable", `Module ${m.id} lesson ${k + 1} "${lesson.title}" needs a verb or adjective (or a copula phrase) and a phrase using two of its words`);
    });
  }
  for (const p of bundle.phrases)
    if (!phraseHome.has(p.id)) err("orphan-phrase", `Phrase ${p.id} is in no lesson`);

  // One register per meaning before M19 (CURRICULUM §2a rule 4).
  const casual = modules.get("m19");
  for (const w of bundle.words) {
    if (!w.registerOf) continue;
    if (!words.has(w.registerOf)) { err("missing-word", `Word ${w.id} is a register of unknown word "${w.registerOf}"`); continue; }
    for (const m of bundle.modules) {
      if (casual && m.order >= casual.order) continue;
      for (const lesson of splitLessons(m))
        if (lesson.wordIds.includes(w.id) && lesson.wordIds.includes(w.registerOf))
          err("register-pair-in-lesson", `${lesson.id} teaches both ${w.id} and ${w.registerOf} — the casual one belongs in M19`);
    }
  }
}
