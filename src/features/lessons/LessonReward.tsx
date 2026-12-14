import { useLiveQuery } from "dexie-react-hooks";
import { useEffect, useState } from "react";
import { Link } from "react-router";
import { confusableById, sentenceById, wordById } from "../../content";
import { db } from "../../db/db";
import { lessonMisses } from "../../lib/lessons";
import { studyStreak } from "../../lib/today";
import type { LessonRun } from "../../types";

/** First-try accuracy: each distinct step counts once, by its first answer. */
export function lessonAccuracy(run: LessonRun): number {
  const first = new Map<string, boolean>();
  for (const a of run.answers) if (!first.has(a.stepId)) first.set(a.stepId, a.correct);
  if (!first.size) return 100;
  return Math.round([...first.values()].filter(Boolean).length / first.size * 100);
}

export function formatLessonTime(ms: number): string {
  const s = Math.max(0, Math.round(ms / 1000));
  return s < 60 ? `${s}s` : `${Math.floor(s / 60)}m ${String(s % 60).padStart(2, "0")}s`;
}

/** What the end screen says will come back (BAD-852): every item missed at
 *  least once in this run, since one right retry is not proof it is learned.
 *  Build steps (phrases, sentences) have no review card, so they are not
 *  listed as coming back. */
export function comingBack(run: LessonRun): { key: string; ko: string; en?: string }[] {
  const seen = new Set<string>();
  return lessonMisses(run).flatMap(({ kind, itemId }) => {
    if (kind === "build") return [];
    const word = kind === "word" || kind === "typing" ? wordById.get(itemId) : undefined;
    const label = word ? { ko: word.ko, en: word.en }
      : kind === "role" ? (s => s && { ko: s.ko.map(c => c.t).filter(Boolean).join(" ") })(sentenceById.get(itemId))
      : kind === "confusable" ? (g => g && { ko: g.c, en: g.r })(confusableById.get(itemId)) : undefined;
    if (!label || seen.has(label.ko)) return [];
    seen.add(label.ko);
    return [{ key: `${kind}:${itemId}`, ...label }];
  });
}

const reducedMotion = () => !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/** End-of-lesson summary (BAD-630): XP counts up, then accuracy, time, words
 *  and the daily streak, with a short burst and the completion sound
 *  (played by the lesson player). */
export default function LessonReward({ run, bestCombo = 0 }: { run: LessonRun; bestCombo?: number }) {
  const [xp, setXp] = useState(0);
  useEffect(() => {
    if (reducedMotion()) { setXp(run.xp); return; }
    let started: number | undefined;
    let frame: number;
    const tick = (now: number) => {
      started ??= now;
      const fraction = Math.max(0, Math.min(1, (now - started) / 900));
      setXp(Math.round(run.xp * (1 - (1 - fraction) ** 3)));
      if (fraction < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [run.xp]);
  const streak = useLiveQuery(async () => {
    const [results, runs] = await Promise.all([db.drillResults.toArray(), db.lessonRuns.toArray()]);
    return studyStreak([...results, ...runs.flatMap(r => r.finishedAt === undefined ? [] : [{ at: r.finishedAt }])]);
  }, []);
  const stars = run.stars ?? (run.answers.every(a => a.correct) ? 2 : 1);
  const perfect = run.answers.every(a => a.correct);
  const back = comingBack(run);
  const missedWords = new Set(lessonMisses(run).filter(m => m.kind === "word" || m.kind === "typing").map(m => m.itemId));
  const accuracy = lessonAccuracy(run);
  const stats: [string, string][] = [
    ["Accuracy", `${accuracy}%`],
    ["Time", formatLessonTime((run.finishedAt ?? Date.now()) - run.startedAt)],
    // Words missed in this run are still being learned (BAD-852), and the
    // list below names them, so they are not counted here.
    [run.hardMode ? "Words practised" : "Words learned", String(run.hardMode ? run.wordIds.length
      : run.wordIds.filter(id => !missedWords.has(id)).length)],
    ["Day streak", streak === undefined ? "–" : `${streak} ${streak === 1 ? "day" : "days"}`],
  ];
  return <section aria-label="Lesson complete" className="lesson-summary relative flex flex-1 flex-col py-6 text-center">
    <div className="question-prompt">
      <div className="relative">
        <div aria-hidden className="celebration">{Array.from({ length: 14 }, (_, i) => <span key={i} style={{ ["--i" as string]: i }} />)}</div>
        <p aria-label={`${stars} stars`} className="reward-stars text-6xl text-jade">{"★".repeat(stars)}</p>
      </div>
      <h2 className="mt-4 font-serif text-3xl">{perfect ? "Perfect lesson!" : "Lesson complete"}</h2>
      <p aria-label={`${run.xp} XP earned`} className="mt-3 font-serif text-4xl text-jade"><span aria-hidden>+{xp} XP</span></p>
      <dl className="mx-auto mt-6 grid w-full max-w-sm grid-cols-2 gap-3">
        {stats.map(([label, value], i) => <div key={label} className="summary-stat rounded-2xl bg-card px-3 py-3 shadow-panel" style={{ ["--i" as string]: i }}>
          <dt className="text-[11px] font-semibold tracking-[0.14em] text-muted uppercase">{label}</dt>
          <dd className="mt-1 text-xl font-bold">{value}</dd>
        </div>)}
      </dl>
      {bestCombo >= 3 && <p className="mt-4 text-sm text-jade">Best run: {bestCombo} correct in a row</p>}
      {back.length ? <div aria-label="Coming back" className="mx-auto my-4 w-full max-w-sm rounded-2xl bg-card px-4 py-3 text-left shadow-panel">
        <p className="text-sm font-semibold">Still learning: these come back in your next lessons</p>
        <ul className="mt-2 flex flex-wrap gap-2">{back.map(b => <li key={b.key} className="rounded-xl border border-line px-2 py-1 text-sm">
          <span className="font-korean">{b.ko}</span>{b.en && <span className="text-muted"> · {b.en}</span>}</li>)}</ul>
        <p className="mt-2 text-xs text-muted">They stay on your Review page until you get them right on two more days.</p>
      </div>
        : <p className="mx-auto my-4 max-w-sm text-sm text-muted">{run.hardMode && stars === 3 ? "Listening and typing practice complete. Third star earned!" : "Words that need more practice will come back in review."}</p>}
    </div>
    <Link to={`/learn/${run.moduleId}`} className="mt-4 block min-h-14 rounded-2xl bg-teal py-4 text-base font-bold text-on-accent">Continue</Link>
    <Link to="/" className="mt-2 inline-block min-h-12 py-3 text-teal underline">Today</Link>
  </section>;
}
