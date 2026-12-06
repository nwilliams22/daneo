import { useLiveQuery } from "dexie-react-hooks";
import { useEffect, useRef, useState } from "react";
import { Link, Navigate, useParams } from "react-router";
import { confusables, allSentences, moduleById, sentenceById, wordById } from "../../content";
import { db } from "../../db/db";
import { answerLesson, finishLesson, startLesson } from "../../db/lessons";
import { buildHardLessonSteps, buildLessonSteps, splitLessons, type Lesson, type LessonRun, type LessonStep } from "../../lib/lessons";
import type { Module, Word } from "../../types";
import { useKoreanTTS } from "../../audio/useKoreanTTS";
import AudioButton from "../../components/AudioButton";
import Rom from "../../components/Rom";
import { ChoiceQuestion, glyphExplainWrong, NextButton, TypingQuestion } from "../drills/engine/questions";
import { useDrillKeys } from "../drills/engine/useDrillKeys";
import WhyWrong from "../drills/engine/WhyWrong";
import RoleLabelQuestion from "../drills/anatomy/RoleLabelQuestion";

import { lessonFaceFont, lessonFaceSize } from "../drills/engine/faceFont";
import LessonReward from "./LessonReward";
import { JamoTilesQuestion, MatchPairsQuestion, SyllableTilesQuestion } from "./ExerciseQuestions";

export function WordStep({ step, onAnswer, onNext, retryMistakes = true, hardMode = false }: {
  hardMode?: boolean;
  retryMistakes?: boolean; step: LessonStep; onAnswer: (correct: boolean) => void; onNext: () => void;
}) {
  const word = wordById.get(step.itemId)!;
  const { enabled, status, speak, stop } = useKoreanTTS();
  const listening = step.kind === "listenMeaning" || step.kind === "listenPick";
  const audio = enabled && status === "ready";
  useEffect(() => {
    if (audio && (step.kind === "meet" || listening)) speak(word.ko);
    return stop;
  }, [audio, step.kind, listening, word.ko, speak, stop]);
  useDrillKeys({ onEnter: step.kind === "meet" ? onNext : undefined });
  if (step.kind === "meet") return <div className="text-center">
    <div className="flex items-center justify-center gap-3 font-korean text-4xl">{word.ko}<AudioButton text={word.ko} /></div>
    <Rom text={word.rom} className="mt-2 block" />
    <p className="my-4 text-xl">{word.en}</p>
    <NextButton label="Ready to practise" onClick={onNext} />
  </div>;
  if (hardMode && listening && !audio) return <><p className="mb-4 text-sm text-muted">Audio is unavailable. Type this word instead.</p><TypingQuestion word={word} onAnswer={onAnswer} onNext={onNext} /></>;
  if (step.kind === "typing") return <TypingQuestion word={word} onAnswer={onAnswer} onNext={onNext} />;
  if (step.kind === "pairs") return <MatchPairsQuestion words={step.optionIds.map(id => wordById.get(id)!)} face={step.face} faceWordIds={step.faceWordIds} onAnswer={onAnswer} onNext={onNext} />;
  if (step.kind === "tiles") return <SyllableTilesQuestion word={word} distractors={step.tileDistractors ?? []} face={step.face} onAnswer={onAnswer} onNext={onNext} />;
  if (step.kind === "jamo") return <JamoTilesQuestion word={word} distractors={step.tileDistractors ?? []} face={step.face} onAnswer={onAnswer} onNext={onNext} />;
  if (step.kind === "confusable") {
    const glyph = confusables.find(c => c.id === step.glyphId)!;
    const choices = confusables.filter(c => step.glyphOptionIds?.includes(c.id));
    const ordered = step.glyphOptionIds!.map(id => choices.find(c => c.id === id)!);
    return <ChoiceQuestion prompt={<div className="mb-5 text-center"><p className={`${lessonFaceFont(step.face)} ${lessonFaceSize(step.face, "prompt")}`}>{word.ko}</p>
      <p className="my-3">Look closely at <span className="font-korean text-[34px]">{glyph.c}</span>. Which sound is it?</p></div>}
      options={ordered.map(c => ({ id: c.id, label: c.r }))} answerId={glyph.id}
      explain={glyph.note} explainWrong={glyphExplainWrong(ordered, glyph)} onAnswer={onAnswer} onNext={onNext} />;
  }
  const pickKorean = step.kind === "pick" || step.kind === "listenPick";
  const options = step.optionIds.map(id => wordById.get(id)).filter((w): w is Word => !!w);
  return <ChoiceQuestion
    prompt={<div className="mb-5 text-center">
      {listening && audio ? <div className="flex items-center justify-center gap-3">Listen to the word <AudioButton text={word.ko} /></div>
        : <div className={pickKorean ? "text-xl" : `${lessonFaceFont(step.face)} ${lessonFaceSize(step.face, "prompt")}`}>{pickKorean ? word.en : word.ko}</div>}
      {listening && !audio && <p className="mt-2 text-xs text-muted">Audio is unavailable. Practise by reading.</p>}
      <p className="mt-3 text-sm text-muted">{pickKorean ? "Choose the Korean word." : "Choose the meaning."}</p>
    </div>}
    options={options.map(w => pickKorean ? { id: w.id, label: w.ko, korean: true, fontClass: `${lessonFaceFont(step.face)} ${lessonFaceSize(step.face, "tile")}` } : { id: w.id, label: w.en })}
    answerId={word.id}
    explain={<>{word.ko} means {word.en}.</>}
    explainWrong={id => {
      const picked = wordById.get(id)!;
      return <WhyWrong picked={{ title: `${picked.ko} means ${picked.en}`, body: <Rom text={picked.rom} /> }}
        answer={{ title: `${word.ko} means ${word.en}`, body: retryMistakes ? "This step will return at the end. Take your time." : "Review this word before trying the check again." }} />;
    }}
    onAnswer={onAnswer} onNext={onNext}
  />;
}

function LessonPlayer({ lesson, module }: { lesson: Lesson; module: Module }) {
  const [run, setRun] = useState<LessonRun>();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const saving = useRef<Promise<LessonRun> | null>(null);
  const moving = useRef(false);
  const start = async () => {
    if (moving.current) return;
    moving.current = true; setBusy(true); setError("");
    try {
      const [rows, cards, prior] = await Promise.all([db.knownWords.toArray(), db.srsCards.toArray(), db.lessonProgress.get(lesson.id)]);
      const known = new Set(rows.map(r => r.wordId));
      setRun(await startLesson({ id: crypto.randomUUID(), lessonId: lesson.id, moduleId: module.id,
        wordIds: lesson.wordIds, hardMode: !!prior, steps: prior ? buildHardLessonSteps(lesson, wordById, known) : buildLessonSteps(lesson, module, wordById, allSentences, known, cards),
        cursor: 0, answers: [], xp: 0, startedAt: Date.now() }));
    } catch (e) { setError(String(e)); }
    finally { moving.current = false; setBusy(false); }
  };
  const answer = (correct: boolean) => {
    if (!run || saving.current) return;
    saving.current = answerLesson(run.id, run.cursor, correct);
    // Observe failures immediately even if the learner hasn't pressed Next yet.
    void saving.current.catch(e => setError(String(e)));
  };
  const next = async () => {
    if (!run || moving.current) return;
    moving.current = true; setBusy(true); setError("");
    try {
      let nextRun = saving.current ? await saving.current : run.steps[run.cursor]?.kind === "meet"
        ? await answerLesson(run.id, run.cursor, true) : run;
      if (nextRun.cursor === nextRun.steps.length) nextRun = await finishLesson(run.id);
      saving.current = null;
      setRun(nextRun);
    } catch (e) {
      saving.current = null;
      setError(`${String(e)} Return to the module and resume to retry safely.`);
    } finally { moving.current = false; setBusy(false); }
  };
  const step = run?.steps[run.cursor];
  return <div className="mx-auto max-w-read pb-6">
    <Link className="inline-block py-3 text-sm text-muted" to={`/learn/${module.id}`}>← Back to module</Link>
    <h1 className="my-3 font-serif text-2xl">{lesson.title}</h1>
    {error && <p role="alert" className="my-3 text-clay">{error}</p>}
    {!run ? <>
      <p className="font-korean text-2xl leading-loose">{lesson.wordIds.map(id => wordById.get(id)?.ko).join(" · ")}</p>
      <p className="my-4 text-muted">Meet the words, then practise. Finished lessons use listening and typing for a third star. Missed steps return until you get them right.</p>
      <button disabled={busy} onClick={() => void start()} className="w-full rounded-xl bg-teal px-4 py-3 font-bold text-on-accent">Start or resume lesson</button>
      <Link className="mt-4 inline-block py-3 text-sm underline" to={`/learn/${module.id}?tab=guide`}>Read the module guide</Link>
    </> : run.finishedAt !== undefined ? <LessonReward run={run} /> : step ? <>
      <div className="mb-2 flex justify-between text-sm text-muted"><span>{step.phase}</span><span>{run.cursor + 1} / {run.steps.length} · {run.xp} XP</span></div>
      <progress aria-label="Lesson progress" className="mb-6 h-2 w-full accent-jade" value={run.cursor} max={run.steps.length} />
      <div aria-busy={busy} key={`${run.id}:${run.cursor}`}>
        {step.kind === "role" ? <RoleLabelQuestion sentence={sentenceById.get(step.itemId)!} onAnswer={answer} onNext={() => void next()} />
          : <WordStep step={step} hardMode={run.hardMode} onAnswer={answer} onNext={() => void next()} />}
      </div>
    </> : <NextButton label="Finish lesson" onClick={() => void next()} />}
  </div>;
}

export default function LessonPage() {
  const { moduleId, lessonNumber } = useParams();
  const progress = useLiveQuery(() => db.lessonProgress.where("moduleId").equals(moduleId ?? "").toArray(), [moduleId]);
  const module = moduleById.get(moduleId ?? "");
  const lesson = module && splitLessons(module)[Number(lessonNumber) - 1];
  if (!module || !lesson) return <Navigate to="/learn" replace />;
  if (!progress) return null;
  const lessons = splitLessons(module);
  const current = lessons.find(l => !progress.some(p => p.lessonId === l.id));
  if (current?.id !== lesson.id && !progress.some(p => p.lessonId === lesson.id)) return <Navigate to={`/learn/${module.id}`} replace />;
  return <LessonPlayer key={lesson.id} lesson={lesson} module={module} />;
}
