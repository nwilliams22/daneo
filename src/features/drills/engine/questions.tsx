import { useEffect, useReducer, useRef, useState } from "react";
import type { Word } from "../../../types";
import AudioButton from "../../../components/AudioButton";
import Rom from "../../../components/Rom";
import QuizOptions, {
  type QuizColumns,
  type QuizOptionView,
} from "./QuizOptions";
import WhyWrong from "./WhyWrong";
import { AnswerFeedback, NextButton, useFeedbackSheet } from "./AnswerFeedback";
import { useDrillKeys } from "./useDrillKeys";
import TypingFeedback from "../typing/TypingFeedback";
import KoreanKeyboard from "../typing/KoreanKeyboard";
import {
  composerReduce,
  renderComposer,
  EMPTY_COMPOSER,
} from "../../../lib/hangul/composer";
import { jamoForKey } from "../../../lib/hangul/keymap";

// Shared question components — extracted from ReviewSession so the module
// tests (2026-08-10) render the exact same question UX as the daily review.

export { NextButton };

/** Shared why-wrong builder for the two glyph→sound kinds (confusable and
 *  cross-font rows have the same c / r / note shape). */
export const glyphExplainWrong =
  <T extends { id: string; c: string; r: string; note: string }>(
    options: T[],
    item: T,
  ) =>
  (pickedId: string) => {
    const p = options.find((o) => o.id === pickedId);
    return p ? (
      <WhyWrong
        picked={{
          title: (
            <>
              <span className="font-korean">{p.c}</span> is {p.r}
            </>
          ),
          body: p.note,
        }}
        answer={{
          title: (
            <>
              <span className="font-korean">{item.c}</span> is {item.r}
            </>
          ),
          body: item.note,
        }}
      />
    ) : null;
  };

/** Shared 4-choice question: prompt above, options below, explanation +
 *  Next after a pick. Keyed by question so per-item state resets itself. */
export function ChoiceQuestion({
  prompt,
  options,
  answerId,
  explain,
  explainWrong,
  columns = 2,
  nextLabel,
  onAnswer,
  onNext,
}: {
  prompt: React.ReactNode;
  options: QuizOptionView[];
  answerId: string;
  explain: React.ReactNode;
  /** Both-sides feedback for a wrong pick ("why was I wrong") — falls back
   *  to `explain` when absent or when the pick can't be resolved. */
  explainWrong?: (pickedId: string) => React.ReactNode;
  columns?: QuizColumns;
  nextLabel?: string;
  onAnswer: (correct: boolean) => void;
  onNext: () => void;
}) {
  const [picked, setPicked] = useState<string | null>(null);
  const feedback = useRef<HTMLDivElement>(null);
  const pick = (id: string) => {
    if (picked) return;
    setPicked(id);
    onAnswer(id === answerId);
  };
  // The correction and the Next button appear below the options, so on a long
  // question they can open off-screen and the learner has to go looking for
  // them (Nick, 2026-10-26). `block: "nearest"` scrolls the least amount that
  // makes them visible, and does nothing at all when they already are — so a
  // short question does not twitch. Optional-called because jsdom has no
  // scrollIntoView.
  useEffect(() => {
    if (picked)
      feedback.current?.scrollIntoView?.({
        block: "nearest",
        behavior: "smooth",
      });
  }, [picked]);
  useDrillKeys({
    onNumber: !picked
      ? (n) => {
          const o = options[n - 1];
          if (o) pick(o.id);
        }
      : undefined,
    onEnter: picked ? onNext : undefined,
  });
  return (
    <div>
      <div className="question-prompt">{prompt}</div>
      <QuizOptions
        options={options}
        pickedId={picked}
        answerId={answerId}
        onPick={pick}
        columns={columns}
      />
      {picked && (
        <div ref={feedback}>
          <AnswerFeedback correct={picked === answerId} className="mt-3.5 border-t border-line pt-3">
            {(picked !== answerId && explainWrong?.(picked)) || (
              <div className="text-[13.5px] leading-relaxed text-muted">
                {explain}
              </div>
            )}
            <NextButton onClick={onNext} label={nextLabel} />
          </AnswerFeedback>
        </div>
      )}
    </div>
  );
}

/** Production practice for word cards: type the Korean, in-app composition. */
export function TypingQuestion({
  word,
  onAnswer,
  onNext,
}: {
  word: Word;
  onAnswer: (correct: boolean) => void;
  onNext: () => void;
}) {
  const [state, dispatch] = useReducer(composerReduce, EMPTY_COMPOSER);
  const [shift, setShift] = useState(false);
  const [answered, setAnswered] = useState<boolean | null>(null);
  const sheet = useFeedbackSheet();
  const typed = renderComposer(state);

  const submit = () => {
    if (answered !== null || typed.length === 0) return;
    const ok = typed === word.ko;
    setAnswered(ok);
    onAnswer(ok);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.target instanceof Element && e.target.closest("input, textarea, [contenteditable]")) return;
      if (e.key === "Enter") {
        e.preventDefault();
        if (answered !== null) onNext();
        else submit();
        return;
      }
      if (answered !== null) return;
      if (e.key === "Backspace") {
        e.preventDefault();
        dispatch({ type: "backspace" });
        return;
      }
      if (e.key === " ") {
        e.preventDefault();
        dispatch({ type: "space" });
        return;
      }
      const jamo = jamoForKey(e.code, e.shiftKey);
      if (jamo) {
        e.preventDefault();
        dispatch({ type: "jamo", jamo });
      }
    };
    const onPaste = (e: ClipboardEvent) => {
      // Leave native inputs elsewhere on the page to their own paste behavior.
      if (e.target instanceof Element && e.target.closest("input, textarea, [contenteditable]")) return;
      if (answered !== null) return;
      const text = e.clipboardData?.getData("text/plain");
      if (!text) return;
      e.preventDefault();
      dispatch({ type: "paste", text });
    };
    window.addEventListener("paste", onPaste);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("paste", onPaste);
    };
  });

  return (
    <div>
      <div className="question-prompt text-center">
        <div className="text-[11px] tracking-[0.2em] text-muted uppercase">
          Type this word
        </div>
        <div className="mt-1 flex items-center justify-center gap-1.5 text-xl font-bold">
          {word.en}
          <AudioButton text={word.ko} />
        </div>
        <Rom text={word.rom} className="mt-0.5 block" />
      </div>

      <div
        className={`mx-auto mt-4 flex min-h-16 max-w-sm items-center justify-center rounded-xl border-[1.5px] bg-paper px-4 py-3 ${
          answered === null
            ? "border-line"
            : answered
              ? "border-teal"
              : "border-clay"
        }`}
      >
        <span className="font-korean text-[34px] leading-tight tracking-wide">
          {typed}
          {answered === null && (
            <span className="ml-0.5 inline-block h-8 w-px animate-pulse bg-muted align-middle" />
          )}
        </span>
      </div>

      {answered === null ? (
        <button
          onClick={submit}
          disabled={typed.length === 0}
          className={`mt-3.5 w-full rounded-xl py-3 text-sm font-bold text-on-accent transition-opacity ${
            typed.length > 0 ? "bg-teal hover:opacity-90" : "bg-teal/35"
          }`}
        >
          Check <span className="keyboard-hint font-normal opacity-70">(Enter)</span>
        </button>
      ) : answered ? (
        <AnswerFeedback correct className="mt-3.5 text-center">
          {sheet ? <p className="text-[15px]"><span className="font-korean text-xl">{word.ko}</span> — {word.en}</p>
            : <div className="text-sm font-bold text-jade">Correct!</div>}
          <NextButton onClick={onNext} />
        </AnswerFeedback>
      ) : (
        <AnswerFeedback correct={false}>
          <TypingFeedback
            typed={typed}
            ko={word.ko}
            rom={word.rom}
            onNext={onNext}
          />
        </AnswerFeedback>
      )}

      <KoreanKeyboard
        shift={shift}
        onShift={setShift}
        onJamo={(j) => dispatch({ type: "jamo", jamo: j })}
        onBackspace={() => dispatch({ type: "backspace" })}
        onSpace={() => dispatch({ type: "space" })}
        disabled={answered !== null}
      />
    </div>
  );
}

/** Word-meaning MCQ (the "word" drill kind): 물 → which meaning? Shared by
 *  the module tests and the review queue. */
export function WordMeaningQuestion({
  word,
  options,
  nextLabel,
  onAnswer,
  onNext,
}: {
  word: Word;
  options: Word[];
  nextLabel?: string;
  onAnswer: (correct: boolean) => void;
  onNext: () => void;
}) {
  return (
    <ChoiceQuestion
      prompt={
        <div className="text-center">
          <div className="flex items-center justify-center gap-1 font-korean text-[34px] font-semibold">
            {word.ko}
            <AudioButton text={word.ko} />
          </div>
          <Rom text={word.rom} className="mt-0.5 block" />
          <div className="mt-2.5 mb-3.5 text-[12.5px] text-muted">
            What does it mean? <span className="keyboard-hint text-[11px]">(keys 1–4)</span>
          </div>
        </div>
      }
      options={options.map((o) => ({ id: o.id, label: o.en }))}
      answerId={word.id}
      explain={
        <>
          <span className="font-korean text-ink">{word.ko}</span> is{" "}
          <b className="text-ink">{word.en}</b>
          {word.notes ? <> — {word.notes}</> : null}
        </>
      }
      explainWrong={(pickedId) => {
        const p = options.find((o) => o.id === pickedId);
        return p ? (
          <WhyWrong
            picked={{
              title: (
                <>
                  “{p.en}” is <span className="font-korean">{p.ko}</span>
                </>
              ),
              body: p.notes ?? <Rom text={p.rom} />,
            }}
            answer={{
              title: (
                <>
                  <span className="font-korean">{word.ko}</span> means “
                  {word.en}”
                </>
              ),
              body: word.notes ?? <Rom text={word.rom} />,
            }}
          />
        ) : null;
      }}
      nextLabel={nextLabel}
      onAnswer={onAnswer}
      onNext={onNext}
    />
  );
}
