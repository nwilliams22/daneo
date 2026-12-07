import { createContext, useContext, useLayoutEffect, useRef, useState, type ReactNode } from "react";

/** True inside a lesson (BAD-630): answer feedback becomes a sheet that
 *  slides up from the bottom, green or red, with one big Continue button in
 *  the thumb zone. Elsewhere (review, module tests, drills) feedback stays
 *  inline under the question, as before. */
export const FeedbackSheetContext = createContext(false);
export const useFeedbackSheet = () => useContext(FeedbackSheetContext);

export function NextButton({ onClick, label }: { onClick: () => void; label?: string }) {
  const sheet = useFeedbackSheet();
  return (
    <button
      onClick={onClick}
      className={sheet
        ? "mt-3 min-h-14 w-full rounded-2xl bg-teal py-3.5 text-base font-bold text-on-accent shadow-panel"
        : "mt-3.5 w-full rounded-xl bg-teal py-3 text-sm font-bold text-on-accent"}
    >
      {label ?? (sheet ? "Continue" : "Next")} <span className="keyboard-hint font-normal opacity-70">(Enter)</span>
    </button>
  );
}

/** Wraps everything a question shows after it is answered, Next button
 *  included. Inline it is a plain container; in a lesson it is the sheet. */
export function AnswerFeedback({ correct, children, className = "" }: { correct: boolean; children: ReactNode; className?: string }) {
  const sheet = useFeedbackSheet();
  const panel = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState(0);
  useLayoutEffect(() => {
    if (!sheet || !panel.current) return;
    const el = panel.current;
    const measure = () => setHeight(el.offsetHeight);
    measure();
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure);
    observer?.observe(el);
    return () => observer?.disconnect();
  }, [sheet]);
  if (!sheet) return <div className={className}>{children}</div>;
  return <>
    {/* Keeps the question scrollable above the sheet instead of under it. */}
    <div aria-hidden style={{ height }} />
    <div ref={panel} role="status" data-feedback={correct ? "correct" : "wrong"}
      className={`answer-sheet fixed inset-x-0 bottom-0 z-40 border-t-2 px-4 pt-4 ${correct ? "answer-sheet-correct" : "answer-sheet-wrong"}`}>
      <div className="mx-auto max-w-read">
        <p className={`flex items-center gap-2 font-serif text-2xl font-semibold ${correct ? "text-jade" : "text-teal"}`}>
          <span aria-hidden className="answer-sheet-mark">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
              {correct ? <path d="M5 12.5l4.5 4.5L19 7.5" /> : <path d="M6.5 6.5l11 11M17.5 6.5l-11 11" />}
            </svg>
          </span>
          {correct ? "Correct!" : "Not quite"}
        </p>
        <div className="mt-2 max-h-[45vh] overflow-y-auto">{children}</div>
      </div>
    </div>
  </>;
}
