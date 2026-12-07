import { useLiveQuery } from "dexie-react-hooks";
import { useEffect, useState } from "react";
import { Link } from "react-router";
import { db } from "../../db/db";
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
  const accuracy = lessonAccuracy(run);
  const stats: [string, string][] = [
    ["Accuracy", `${accuracy}%`],
    ["Time", formatLessonTime((run.finishedAt ?? Date.now()) - run.startedAt)],
    [run.hardMode ? "Words practised" : "Words learned", String(run.wordIds.length)],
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
      <p className="mx-auto my-4 max-w-sm text-sm text-muted">{run.hardMode ? "Listening and typing practice complete. Third star earned!" : "Words that need more practice will come back in review."}</p>
    </div>
    <Link to={`/learn/${run.moduleId}`} className="mt-4 block min-h-14 rounded-2xl bg-teal py-4 text-base font-bold text-on-accent">Continue</Link>
    <Link to="/" className="mt-2 inline-block min-h-12 py-3 text-teal underline">Today</Link>
  </section>;
}
