import { useEffect, useState } from "react";
import { Link } from "react-router";
import type { LessonRun } from "../../types";

export default function LessonReward({ run }: { run: LessonRun }) {
  const [xp, setXp] = useState(0);
  useEffect(() => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      setXp(run.xp);
      return;
    }
    let started: number | undefined;
    let frame: number;
    const tick = (now: number) => {
      started ??= now;
      const fraction = Math.max(0, Math.min(1, (now - started) / 800));
      setXp(Math.round(run.xp * fraction));
      if (fraction < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [run.xp]);
  const stars = run.stars ?? (run.answers.every(a => a.correct) ? 2 : 1);
  return <section aria-label="Lesson complete" className="py-6 text-center">
    <p aria-label={`${stars} stars`} className="reward-stars text-5xl text-jade">{"★".repeat(stars)}</p>
    <h2 className="mt-4 font-serif text-2xl">Lesson complete</h2>
    <p aria-label={`${run.xp} XP earned`} className="mt-3 font-serif text-3xl text-jade"><span aria-hidden>{xp} XP earned</span></p>
    <p className="my-3 text-muted">{run.hardMode ? "Listening and typing practice complete. Third star earned!" : `${run.wordIds.length} words learned. Words that need more practice will return in review.`}</p>
    <Link to={`/learn/${run.moduleId}`} className="mt-4 block min-h-12 rounded-xl bg-teal py-3 font-bold text-on-accent">Back to module</Link>
    <Link to="/" className="mt-3 inline-block min-h-12 py-3 text-teal underline">Today</Link>
  </section>;
}
