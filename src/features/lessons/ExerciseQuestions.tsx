import { useEffect, useRef, useState } from "react";
import { playSfx } from "../../audio/sfx";
import type { LessonFace, Word } from "../../types";
import { composerReduce, EMPTY_COMPOSER, renderComposer } from "../../lib/hangul/composer";
import { wordJamo } from "../../lib/lessons";
import AudioButton from "../../components/AudioButton";
import Rom from "../../components/Rom";
import { lessonFaceFont, lessonFaceSize } from "../drills/engine/faceFont";
import { shuffle } from "../../lib/rng";
import { NextButton } from "../drills/engine/questions";
import { useDrillKeys } from "../drills/engine/useDrillKeys";
import WhyWrong from "../drills/engine/WhyWrong";
import { AnswerFeedback } from "../drills/engine/AnswerFeedback";
import { useKoreanTTS } from "../../audio/useKoreanTTS";

type AnswerProps = { onAnswer: (correct: boolean) => void; onNext: () => void };
const tileClass = "min-h-12 rounded-xl border border-line px-3 py-3 disabled:opacity-40";

/** Match pairs (owner addition to BAD-630): a wrong pair never reveals the
 *  right one. Both tiles flash red and shake, the wrong-answer sound plays and
 *  the selection clears, so the learner keeps recalling. A right pair flashes
 *  green with the success sound, then locks. Any miss marks the step wrong, so
 *  it counts against accuracy and returns at the end of the lesson. Reduced
 *  motion keeps the colours and drops the shake (index.css). */
/** `onAnswer`'s second argument lists the Korean words the learner paired
 *  wrongly (BAD-852): only those count as missed, not the whole step. */
export function MatchPairsQuestion({ words, face, faceWordIds = [], onAnswer, onNext }: Omit<AnswerProps, "onAnswer"> & {
  onAnswer: (correct: boolean, missedIds: string[]) => void; words: Word[]; face?: LessonFace; faceWordIds?: string[] }) {
  const [english] = useState(() => shuffle(words));
  const [selected, setSelected] = useState<string>();
  const [matched, setMatched] = useState<string[]>([]);
  const [flash, setFlash] = useState<{ ko: string; en: string; kind: "right" | "wrong"; n: number }>();
  const [missedIds, setMissedIds] = useState<string[]>([]);
  const misses = missedIds.length;
  const flashTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const submitted = useRef(false);
  const done = matched.length === words.length;
  useEffect(() => () => clearTimeout(flashTimer.current), []);
  const show = (ko: string, en: string, kind: "right" | "wrong") => {
    clearTimeout(flashTimer.current);
    setFlash(f => ({ ko, en, kind, n: (f?.n ?? 0) + 1 }));
    flashTimer.current = setTimeout(() => setFlash(undefined), 450);
  };
  const chooseEnglish = (word: Word) => {
    if (!selected || submitted.current || matched.includes(word.id)) return;
    if (selected !== word.id) {
      setMissedIds(m => [...m, selected]);
      show(selected, word.id, "wrong");
      setSelected(undefined);
      void playSfx("incorrect");
      return;
    }
    const next = [...matched, selected];
    show(selected, word.id, "right");
    setMatched(next); setSelected(undefined);
    void playSfx("correct");
    if (next.length === words.length) {
      submitted.current = true;
      onAnswer(misses === 0, [...new Set(missedIds)]);
    }
  };
  // Native Tab/Enter reaches all five rows; number keys select the first four
  // remaining choices in the active column.
  useDrillKeys({ onNumber: done ? undefined : n => {
    if (selected) { const w = english.filter(w => !matched.includes(w.id))[n - 1]; if (w) chooseEnglish(w); }
    else { const w = words.filter(w => !matched.includes(w.id))[n - 1]; if (w) setSelected(w.id); }
  }, onEnter: done ? onNext : undefined });
  const flashClass = (column: "ko" | "en", id: string) =>
    flash && flash[column] === id ? `pair-${flash.kind}` : "";
  return <section aria-label="Match pairs">
    <div className="question-prompt text-center"><h2 className="mb-2 text-xl">Match the pairs</h2>
    <p className="mb-4 text-sm text-muted">Choose a Korean word, then its meaning. {matched.length} / {words.length} matched.</p></div>
    <div className="grid grid-cols-2 gap-3">
      <div className="flex flex-col gap-2">{words.map(w => <button key={`${w.id}:${flash?.ko === w.id ? flash.n : 0}`} disabled={matched.includes(w.id)}
        aria-pressed={selected === w.id} data-pair={flash?.ko === w.id ? flash.kind : undefined} onClick={() => setSelected(w.id)}
        className={`${tileClass} pair-tile ${lessonFaceFont(faceWordIds.includes(w.id) ? face : undefined)} ${lessonFaceSize(faceWordIds.includes(w.id) ? face : undefined, "tile")} ${selected === w.id ? "border-teal bg-panel" : ""} ${flashClass("ko", w.id)}`}>{w.ko}</button>)}</div>
      <div className="flex flex-col gap-2">{english.map(w => <button key={`${w.id}:${flash?.en === w.id ? flash.n : 0}`} disabled={matched.includes(w.id)}
        data-pair={flash?.en === w.id ? flash.kind : undefined}
        onClick={() => chooseEnglish(w)} className={`${tileClass} pair-tile ${flashClass("en", w.id)}`}>{w.en}</button>)}</div>
    </div>
    <p aria-live="polite" className="sr-only">{flash ? flash.kind === "right" ? "Matched." : "Not a pair. Try again." : ""}</p>
    {done && <AnswerFeedback correct={misses === 0}>
      <p className={`mt-4 ${misses ? "text-ink" : "text-jade"}`}>All pairs matched{misses ? ` with ${misses} wrong ${misses === 1 ? "try" : "tries"}. Practise these again at the end.` : "."}</p>
      <NextButton onClick={onNext} /></AnswerFeedback>}
  </section>;
}

export function SyllableTilesQuestion({ word, distractors, face, onAnswer, onNext }: AnswerProps & { word: Word; distractors: string[]; face?: LessonFace }) {
  const font = `${lessonFaceFont(face)} ${lessonFaceSize(face, "tile")}`;
  const [tiles] = useState(() => shuffle([...word.ko.normalize("NFC"), ...distractors]).map((text, id) => ({ text, id })));
  const [placed, setPlaced] = useState<number[]>([]);
  const [correct, setCorrect] = useState<boolean>();
  const submitted = useRef(false);
  const answer = placed.map(id => tiles[id]!.text).join("");
  const choose = (id: number) => { if (!submitted.current && !placed.includes(id)) setPlaced([...placed, id]); };
  const check = () => {
    if (submitted.current || !placed.length) return;
    submitted.current = true;
    const right = answer === word.ko.normalize("NFC");
    setCorrect(right); onAnswer(right);
  };
  useDrillKeys({ onNumber: correct === undefined ? n => { const t = tiles.filter(t => !placed.includes(t.id))[n - 1]; if (t) choose(t.id); } : undefined,
    onBackspace: correct === undefined ? () => setPlaced(placed.slice(0, -1)) : undefined,
    onEnter: correct === undefined ? () => {
      const focused = document.activeElement;
      if (focused instanceof HTMLButtonElement) focused.click(); else check();
    } : onNext });
  return <section aria-label="Syllable tiles">
    <div className="question-prompt text-center"><h2 className="text-sm font-semibold tracking-[0.14em] text-muted uppercase">Build the word from syllables</h2>
    <p className="my-4 text-3xl">{word.en}</p>
    <p className="text-sm text-muted">Choose the tiles in order. Extra tiles are not needed. Tap a placed tile to remove it.</p></div>
    <div aria-label="Your word" className="my-4 flex min-h-16 flex-wrap gap-2 border-b border-line pb-3">
      {placed.map((id, index) => <button key={id} disabled={correct !== undefined} aria-label={`Remove ${tiles[id]!.text}`}
        onClick={() => setPlaced(placed.filter((_, i) => i !== index))} className={`${tileClass} ${font}`}>{tiles[id]!.text}</button>)}
    </div>
    <div aria-label="Available tiles" className="flex flex-wrap gap-2">{tiles.map(t => <button key={t.id}
      disabled={correct !== undefined || placed.includes(t.id)} onClick={() => choose(t.id)}
      className={`${tileClass} ${font}`}>{t.text === " " ? "Space" : t.text}</button>)}</div>
    {correct === undefined ? <button disabled={!placed.length} onClick={check}
      className="mt-4 min-h-12 w-full rounded-xl bg-teal py-3 font-bold text-on-accent disabled:opacity-40">Check</button>
      : <AnswerFeedback correct={correct}><div aria-live="polite">{correct ? <p className="mt-4 text-jade"><span className="font-korean">{word.ko}</span> — {word.en}</p> : <WhyWrong
        picked={{ title: answer, body: "These syllables do not spell the requested word in this order." }}
        answer={{ title: word.ko, body: `${word.ko} means ${word.en}. This step will return at the end.` }} />}</div><NextButton onClick={onNext} /></AnswerFeedback>}
  </section>;
}

/** Build a word from its letters (BAD-609). Tapping letter tiles feeds the
 *  same composer as the in-app keyboard, so ㅇ + ㅣ + ㄹ shows 일 as it forms.
 *  This tests construction; the syllable-tile step tests recognition. */
export function JamoTilesQuestion({ word, distractors, face, onAnswer, onNext }: AnswerProps & { word: Word; distractors: string[]; face?: LessonFace }) {
  const target = word.ko.normalize("NFC");
  const [tiles] = useState(() => shuffle([...wordJamo(target), ...distractors]).map((text, id) => ({ text, id })));
  const [placed, setPlaced] = useState<number[]>([]);
  const [correct, setCorrect] = useState<boolean>();
  const submitted = useRef(false);
  const built = renderComposer(placed.reduce((state, id) => composerReduce(state, { type: "jamo", jamo: tiles[id]!.text }), EMPTY_COMPOSER));
  const font = lessonFaceFont(face);
  const letter = `${font} ${lessonFaceSize(face, "letter")}`;
  const choose = (id: number) => { if (!submitted.current && !placed.includes(id)) setPlaced([...placed, id]); };
  const check = () => {
    if (submitted.current || !placed.length) return;
    submitted.current = true;
    const right = built === target;
    setCorrect(right); onAnswer(right);
  };
  useDrillKeys({ onNumber: correct === undefined ? n => { const t = tiles.filter(t => !placed.includes(t.id))[n - 1]; if (t) choose(t.id); } : undefined,
    onBackspace: correct === undefined ? () => setPlaced(placed.slice(0, -1)) : undefined,
    onEnter: correct === undefined ? () => {
      const focused = document.activeElement;
      if (focused instanceof HTMLButtonElement) focused.click(); else check();
    } : onNext });
  const spelled = wordJamo(target).join(" + ");
  return <section aria-label="Letter tiles">
    <div className="question-prompt text-center"><h2 className="text-sm font-semibold tracking-[0.14em] text-muted uppercase">Build it from letters</h2>
    <div className="my-4 flex items-center justify-center gap-3"><span className="text-3xl">{word.en}</span><Rom text={word.rom} /><AudioButton text={word.ko} /></div>
    <p className="text-sm text-muted">Tap the letters in order: first consonant, vowel, then any final consonant. Two tiles are not needed. Tap a placed letter to remove it.</p>
    <p aria-label="Built word" aria-live="polite" className={`my-3 min-h-14 text-center ${font} ${face === "hand" ? "text-[56px]" : "text-[46px]"}`}>{built}</p></div>
    <div aria-label="Your letters" className="mb-4 flex min-h-14 flex-wrap gap-2 border-b border-line pb-3">
      {placed.map((id, index) => <button key={id} disabled={correct !== undefined} aria-label={`Remove ${tiles[id]!.text}`}
        onClick={() => setPlaced(placed.filter((_, i) => i !== index))} className={`${tileClass} min-w-12 ${letter}`}>{tiles[id]!.text}</button>)}
    </div>
    <div aria-label="Available letters" className="flex flex-wrap gap-2">{tiles.map(t => <button key={t.id}
      disabled={correct !== undefined || placed.includes(t.id)} onClick={() => choose(t.id)}
      className={`${tileClass} min-w-12 ${letter}`}>{t.text}</button>)}</div>
    {correct === undefined ? <button disabled={!placed.length} onClick={check}
      className="mt-4 min-h-12 w-full rounded-xl bg-teal py-3 font-bold text-on-accent disabled:opacity-40">Check</button>
      : <AnswerFeedback correct={correct}><div aria-live="polite">{correct ? <p className="mt-4 text-jade">{spelled} → <span className="font-korean">{word.ko}</span></p> : <WhyWrong
        picked={{ title: built || "—", body: "These letters do not build the requested word in this order." }}
        answer={{ title: word.ko, body: `${spelled} → ${word.ko}, which means ${word.en}. This step will return at the end.` }} />}</div><NextButton onClick={onNext} /></AnswerFeedback>}
  </section>;
}

/** A phrase's introduction (CURRICULUM §2a): the blocks, their sound and
 *  their meaning. No answer; the build step straight after drills it. */
export function PhraseCard({ ko, rom, en, onNext }: { ko: string; rom: string; en: string; onNext: () => void }) {
  const { enabled, status, speak, stop } = useKoreanTTS();
  useEffect(() => {
    if (enabled && status === "ready") speak(ko);
    return stop;
  }, [enabled, status, ko, speak, stop]);
  useDrillKeys({ onEnter: onNext });
  return <div className="meet-card flex flex-col text-center">
    <div className="question-prompt">
      <p className="text-xs font-semibold tracking-[0.18em] text-teal uppercase">New phrase</p>
      <div className="mt-4 flex items-center justify-center gap-3 font-korean text-5xl font-semibold leading-tight">{ko}<AudioButton text={ko} /></div>
      <Rom text={rom} className="mt-3 block text-lg" />
      <p className="mt-5 text-2xl">{en}</p>
      <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-muted">Built only from words you know. Next, you put it together yourself.</p>
    </div>
    <NextButton label="Build it" onClick={onNext} />
  </div>;
}

/** Put a phrase's or a sentence's blocks in Korean order (CURRICULUM §2a).
 *  One extra block from elsewhere in the lesson is not needed. */
export function BlockBuildQuestion({ kind, en, ko, rom, blocks, distractors, onAnswer, onNext }: AnswerProps & {
  kind: "phrase" | "sentence"; en: string; ko: string; rom?: string; blocks: string[]; distractors: string[];
}) {
  const [tiles] = useState(() => {
    const all = [...blocks, ...distractors];
    let order = shuffle(all);
    // Never offer the tiles already in the answer's order.
    for (let i = 0; i < 6 && order.slice(0, blocks.length).join(" ") === blocks.join(" "); i++) order = shuffle(all);
    return order.map((text, id) => ({ text, id }));
  });
  const [placed, setPlaced] = useState<number[]>([]);
  const [correct, setCorrect] = useState<boolean>();
  const submitted = useRef(false);
  const answer = placed.map(id => tiles[id]!.text).join(" ");
  const choose = (id: number) => { if (!submitted.current && !placed.includes(id)) setPlaced([...placed, id]); };
  const check = () => {
    if (submitted.current || !placed.length) return;
    submitted.current = true;
    const right = answer === blocks.join(" ");
    setCorrect(right); onAnswer(right);
  };
  useDrillKeys({ onNumber: correct === undefined ? n => { const t = tiles.filter(t => !placed.includes(t.id))[n - 1]; if (t) choose(t.id); } : undefined,
    onBackspace: correct === undefined ? () => setPlaced(placed.slice(0, -1)) : undefined,
    onEnter: correct === undefined ? () => {
      const focused = document.activeElement;
      if (focused instanceof HTMLButtonElement) focused.click(); else check();
    } : onNext });
  return <section aria-label={kind === "phrase" ? "Build the phrase" : "Build the sentence"}>
    <div className="question-prompt text-center"><h2 className="text-sm font-semibold tracking-[0.14em] text-muted uppercase">{kind === "phrase" ? "Build the phrase" : "Build the sentence"}</h2>
    <p className="my-4 text-3xl">{en}</p>
    <p className="text-sm text-muted">Put the Korean blocks in order. One block is not needed. Tap a placed block to remove it.</p></div>
    <div aria-label="Your answer" className="my-4 flex min-h-16 flex-wrap gap-2 border-b border-line pb-3">
      {placed.map((id, index) => <button key={id} disabled={correct !== undefined} aria-label={`Remove ${tiles[id]!.text}`}
        onClick={() => setPlaced(placed.filter((_, i) => i !== index))} className={`${tileClass} font-korean text-xl`}>{tiles[id]!.text}</button>)}
    </div>
    <div aria-label="Available blocks" className="flex flex-wrap gap-2">{tiles.map(t => <button key={t.id}
      disabled={correct !== undefined || placed.includes(t.id)} onClick={() => choose(t.id)}
      className={`${tileClass} font-korean text-xl`}>{t.text}</button>)}</div>
    {correct === undefined ? <button disabled={!placed.length} onClick={check}
      className="mt-4 min-h-12 w-full rounded-xl bg-teal py-3 font-bold text-on-accent disabled:opacity-40">Check</button>
      : <AnswerFeedback correct={correct}><div aria-live="polite">{correct
        ? <div className="mt-4 text-jade"><p className="flex items-center gap-2"><span className="font-korean text-xl">{ko}</span><AudioButton text={ko} /></p>{rom && <Rom text={rom} />}</div>
        : <WhyWrong picked={{ title: answer || "—", body: "These blocks are not in Korean order, or one of them does not belong." }}
          answer={{ title: ko, body: `${ko} means "${en}". Korean puts the verb last. This step will return at the end.` }} />}</div><NextButton onClick={onNext} /></AnswerFeedback>}
  </section>;
}
