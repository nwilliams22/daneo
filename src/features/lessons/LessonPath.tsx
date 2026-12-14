import { useState } from "react";
import { Link } from "react-router";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "../../db/db";
import { completeLessonCheck } from "../../db/lessons";
import { logDrillResult } from "../../db/repo";
import { wordById } from "../../content";
import { buildLessonCheck, isTogetherLesson, splitLessons, type Lesson } from "../../lib/lessons";
import type { Module } from "../../types";
import { WordStep } from "./LessonPage";
import { usePracticeNext } from "../../db/useMastery";

function LessonCheck({ lesson, known, onClose }: { lesson: Lesson; known: Set<string>; onClose: () => void }) {
  const [steps] = useState(() => buildLessonCheck(lesson, wordById, known));
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<boolean[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [passed, setPassed] = useState<boolean>();
  const step = steps[index];
  const next = async () => {
    if (busy || answers.length !== index + 1) return;
    setBusy(true); setError("");
    try {
      await logDrillResult({ kind: "word", itemId: step!.itemId, correct: answers[index]! });
      if (index === steps.length - 1) setPassed(await completeLessonCheck(lesson, answers));
      setIndex(index + 1);
    } catch (e) { setError(String(e)); }
    finally { setBusy(false); }
  };
  return <section aria-label={`${lesson.title} check`} className="my-5 rounded-panel bg-card p-5 shadow-panel">
    <button className="min-h-12 text-muted underline" onClick={onClose}>← Lesson path</button>
    <h2 className="my-3 font-serif text-xl">{lesson.title} · Test me</h2>
    {error && <p role="alert">{error}</p>}
    {step ? <>
      <p className="mb-5 text-sm text-muted">Question {index + 1} of 6 · Get at least 5 right to pass.</p>
      <fieldset disabled={busy}>
        <WordStep key={step.id} step={step} retryMistakes={false} onAnswer={correct => setAnswers(prior => prior.length === index ? [...prior, correct] : prior)} onNext={() => void next()} />
      </fieldset>
    </> : <div role="status">
      <p className="text-xl">{answers.filter(Boolean).length}/6 · {passed ? "Lesson complete ★" : "Keep practising"}</p>
      <p className="my-3 text-muted">{passed ? "These words are learned. Return to your lesson path." : "Take the lesson, then try the check again."}</p>
      <button className="min-h-12 rounded-xl bg-teal px-5 font-bold text-on-accent" onClick={onClose}>Back to lessons</button>
    </div>}
  </section>;
}

export default function LessonPath({ module }: { module: Module }) {
  const progress = useLiveQuery(() => db.lessonProgress.where("moduleId").equals(module.id).toArray(), [module.id]);
  const knownRows = useLiveQuery(() => db.knownWords.toArray(), []);
  const [checking, setChecking] = useState<Lesson>();
  const practice = usePracticeNext();
  const lessons = splitLessons(module);
  if (!progress || !knownRows) return <p role="status">Loading lessons…</p>;
  if (checking) return <LessonCheck key={checking.id} lesson={checking} known={new Set(knownRows.map(r => r.wordId))} onClose={() => setChecking(undefined)} />;
  const current = lessons.findIndex(lesson => !progress.some(p => p.lessonId === lesson.id));
  return <ol aria-label="Lesson path" className="my-5 ml-3 border-l-2 border-line">
    {lessons.map((lesson, i) => {
      const done = progress.find(p => p.lessonId === lesson.id);
      const locked = !done && current !== i;
      return <li key={lesson.id} className="relative mb-6 pl-6">
        <span aria-hidden className={`absolute -left-2.5 top-1 h-4 w-4 rounded-full border-2 border-paper ${locked ? "bg-line" : done ? "bg-jade" : "bg-teal"}`} />
        <div className="flex items-center justify-between gap-3"><h2 className="font-serif text-xl">{lesson.title}</h2>
          <span className="text-jade">{done ? `${"★".repeat(done.stars)} Done` : locked ? "Locked" : "Current"}</span></div>
        {isTogetherLesson(lesson)
          ? <p className="my-2 text-muted">No new words · {lesson.sentenceIds!.length} sentences</p>
          : <p className="my-2 font-korean text-lg text-muted">{lesson.wordIds.slice(0, 4).map(id => wordById.get(id)?.ko).join(" · ")}{lesson.wordIds.length > 4 ? " …" : ""}</p>}
        {i === 0 && <Link className="inline-block min-h-12 py-3 text-teal underline" to={`/learn/${module.id}?tab=guide`}>Read the Guide</Link>}
        {!done && !locked && practice?.next && <div className="my-3 rounded-xl border border-teal/40 px-4 py-3">
          <p className="text-sm">{practice.waiting} words and phrases are waiting to grow a level. A practice lesson first: no new words.</p>
          <Link to="/practice" className="mt-2 block min-h-12 rounded-xl bg-teal px-4 py-3 text-center font-bold text-on-accent">Practice lesson</Link>
        </div>}
        {!locked && <Link to={`/learn/${module.id}/lessons/${i + 1}`} className={done || !practice?.next
          ? "block min-h-12 rounded-xl bg-teal px-4 py-3 text-center font-bold text-on-accent"
          : "block min-h-12 py-3 text-center text-teal underline"}>{done ? "Practise again" : practice?.next ? "Start this lesson anyway" : "Start"}</Link>}
        {!isTogetherLesson(lesson) && <button onClick={() => setChecking(lesson)} className="min-h-12 py-3 text-left text-sm font-semibold text-teal underline">I know these — test me</button>}
      </li>;
    })}
  </ol>;
}
