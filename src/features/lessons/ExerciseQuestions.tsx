import { useRef, useState } from "react";
import type { Word } from "../../types";
import { shuffle } from "../../lib/rng";
import { NextButton } from "../drills/engine/questions";
import { useDrillKeys } from "../drills/engine/useDrillKeys";
import WhyWrong from "../drills/engine/WhyWrong";

type AnswerProps = { onAnswer: (correct: boolean) => void; onNext: () => void };
const tileClass = "min-h-12 rounded-xl border border-line px-3 py-3 disabled:opacity-40";

export function MatchPairsQuestion({ words, onAnswer, onNext }: AnswerProps & { words: Word[] }) {
  const [english] = useState(() => shuffle(words));
  const [selected, setSelected] = useState<string>();
  const [matched, setMatched] = useState<string[]>([]);
  const [wrong, setWrong] = useState<{ korean: Word; english: Word }>();
  const missed = useRef(false);
  const submitted = useRef(false);
  const done = matched.length === words.length;
  const chooseEnglish = (word: Word) => {
    if (!selected || submitted.current || matched.includes(word.id)) return;
    const korean = words.find(w => w.id === selected)!;
    if (selected !== word.id) {
      missed.current = true;
      setWrong({ korean, english: word });
      setSelected(undefined);
      return;
    }
    const next = [...matched, selected];
    setMatched(next); setSelected(undefined); setWrong(undefined);
    if (next.length === words.length) {
      submitted.current = true;
      onAnswer(!missed.current);
    }
  };
  // Native Tab/Enter reaches all five rows; number keys select the first four
  // remaining choices in the active column.
  useDrillKeys({ onNumber: done ? undefined : n => {
    if (selected) { const w = english.filter(w => !matched.includes(w.id))[n - 1]; if (w) chooseEnglish(w); }
    else { const w = words.filter(w => !matched.includes(w.id))[n - 1]; if (w) setSelected(w.id); }
  }, onEnter: done ? onNext : undefined });
  return <section aria-label="Match pairs">
    <h2 className="mb-2 text-xl">Match the pairs</h2>
    <p className="mb-4 text-sm text-muted">Choose a Korean word, then its meaning. {matched.length} / {words.length} matched.</p>
    <div className="grid grid-cols-2 gap-3">
      <div className="flex flex-col gap-2">{words.map(w => <button key={w.id} disabled={matched.includes(w.id)}
        aria-pressed={selected === w.id} onClick={() => setSelected(w.id)}
        className={`${tileClass} font-korean text-[26px] ${selected === w.id ? "border-teal bg-panel" : ""}`}>{w.ko}</button>)}</div>
      <div className="flex flex-col gap-2">{english.map(w => <button key={w.id} disabled={matched.includes(w.id)}
        onClick={() => chooseEnglish(w)} className={tileClass}>{w.en}</button>)}</div>
    </div>
    <div aria-live="polite">{wrong && <WhyWrong picked={{ title: wrong.english.en, body: `${wrong.english.ko} means ${wrong.english.en}.` }}
      answer={{ title: wrong.korean.ko, body: `${wrong.korean.ko} means ${wrong.korean.en}. Both tiles stay available. Try again.` }} />}
      {done && <p className="mt-4 text-jade">All pairs matched.{missed.current ? " Practise these again at the end." : ""}</p>}</div>
    {done && <NextButton onClick={onNext} />}
  </section>;
}

export function SyllableTilesQuestion({ word, distractors, onAnswer, onNext }: AnswerProps & { word: Word; distractors: string[] }) {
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
    <h2 className="text-xl">Spell with syllable tiles</h2>
    <p className="my-4">{word.en}</p>
    <p className="text-sm text-muted">Choose the tiles in order. Extra tiles are not needed. Tap a placed tile to remove it.</p>
    <div aria-label="Your word" className="my-4 flex min-h-16 flex-wrap gap-2 border-b border-line pb-3">
      {placed.map((id, index) => <button key={id} disabled={correct !== undefined} aria-label={`Remove ${tiles[id]!.text}`}
        onClick={() => setPlaced(placed.filter((_, i) => i !== index))} className={`${tileClass} font-korean text-[26px]`}>{tiles[id]!.text}</button>)}
    </div>
    <div aria-label="Available tiles" className="flex flex-wrap gap-2">{tiles.map(t => <button key={t.id}
      disabled={correct !== undefined || placed.includes(t.id)} onClick={() => choose(t.id)}
      className={`${tileClass} font-korean text-[26px]`}>{t.text === " " ? "Space" : t.text}</button>)}</div>
    {correct === undefined ? <button disabled={!placed.length} onClick={check}
      className="mt-4 min-h-12 w-full rounded-xl bg-teal py-3 font-bold text-on-accent disabled:opacity-40">Check</button>
      : <><div aria-live="polite">{correct ? <p className="mt-4 text-jade">Correct — {word.ko}</p> : <WhyWrong
        picked={{ title: answer, body: "These syllables do not spell the requested word in this order." }}
        answer={{ title: word.ko, body: `${word.ko} means ${word.en}. This step will return at the end.` }} />}</div><NextButton onClick={onNext} /></>}
  </section>;
}
