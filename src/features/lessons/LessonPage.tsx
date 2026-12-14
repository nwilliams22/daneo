import { useLiveQuery } from "dexie-react-hooks";
import { useEffect, useRef, useState } from "react";
import { Link, Navigate, useParams } from "react-router";
import { confusables, allSentences, moduleById, modulesOrdered, sentenceById, wordById } from "../../content";
import { db } from "../../db/db";
import { answerLesson, finishLesson, startLesson } from "../../db/lessons";
import { struggledItems } from "../../lib/struggled";
import { masteryLevels } from "../../lib/mastery";
import { useItemMastery } from "../../db/useMastery";
import MasteryMeter from "../../components/MasteryMeter";
import type { DrillKind } from "../../types";
import { buildBlocks, buildHardLessonSteps, buildLessonSteps, buildPrompt, isIntroCard, isTogetherLesson, phraseFor, PRACTICE_LESSON_ID, splitLessons, type Lesson, type LessonRun, type LessonStep } from "../../lib/lessons";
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
import { FeedbackSheetContext } from "../drills/engine/AnswerFeedback";
import { playSfx, preloadSfx } from "../../audio/sfx";
import { BlockBuildQuestion, JamoTilesQuestion, MatchPairsQuestion, PhraseCard, SyllableTilesQuestion } from "./ExerciseQuestions";

/** What the Meet card's button does next, said on the button (BAD-630):
 *  "Next word" while introducing, "Practise 친구" when that word's drills
 *  follow, "Start practice" when the mixed review follows. */
export type MeetNext = { kind: "word" } | { kind: "drill"; ko: string } | { kind: "practice" };
export const meetButtonLabel = (next: MeetNext | undefined) =>
  !next || next.kind === "practice" ? "Start practice" : next.kind === "word" ? "Next word" : `Practise ${next.ko}`;

export function WordStep({ step, onAnswer, onNext, retryMistakes = true, hardMode = false, meetNext, intro }: {
  hardMode?: boolean;
  retryMistakes?: boolean; step: LessonStep; onAnswer: (correct: boolean, missedIds?: string[]) => void; onNext: () => void;
  meetNext?: MeetNext;
  /** "n of N" for a Meet card during the introductions. */
  intro?: { index: number; total: number };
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
  if (step.kind === "meet") return <div className="meet-card flex flex-col text-center">
    <div className="question-prompt">
      {intro && <p className="text-xs font-semibold tracking-[0.18em] text-teal uppercase">New word {intro.index} of {intro.total}</p>}
      <div className="mt-4 flex items-center justify-center gap-3 font-korean text-6xl font-semibold leading-tight">{word.ko}<AudioButton text={word.ko} /></div>
      <Rom text={word.rom} className="mt-3 block text-lg" />
      <p className="mt-5 text-2xl">{word.en}</p>
      {word.notes && <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-muted">{word.notes}</p>}
    </div>
    <NextButton label={meetButtonLabel(meetNext)} onClick={onNext} />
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
        : <div className={pickKorean ? "text-3xl" : `${lessonFaceFont(step.face)} ${lessonFaceSize(step.face, "prompt")}`}>{pickKorean ? word.en : word.ko}</div>}
      {listening && !audio && <p className="mt-2 text-xs text-muted">Audio is unavailable. Practise by reading.</p>}
      <p className="mt-3 text-sm text-muted">{pickKorean ? "Choose the Korean word." : "Choose the meaning."}</p>
    </div>}
    options={options.map(w => pickKorean ? { id: w.id, label: w.ko, korean: true, fontClass: `${lessonFaceFont(step.face)} ${lessonFaceSize(step.face, "tile")}` } : { id: w.id, label: w.en })}
    answerId={word.id}
    explain={<>{word.ko} means {word.en}.</>}
    explainWrong={id => {
      const picked = wordById.get(id)!;
      return <WhyWrong picked={{ title: `${picked.ko} means ${picked.en}`, body: <Rom text={picked.rom} /> }}
        answer={{ title: `${word.ko} means ${word.en}`, body: retryMistakes ? "You'll see this again. Take your time." : "Review this word before trying the check again." }} />;
    }}
    onAnswer={onAnswer} onNext={onNext}
  />;
}

function PhraseMeetStep({ id, onNext }: { id: string; onNext: () => void }) {
  const phrase = phraseFor(id)!;
  return <PhraseCard ko={phrase.ko.join(" ")} rom={phrase.rom} en={phrase.en} onNext={onNext} />;
}

function BuildStep({ step, onAnswer, onNext }: { step: LessonStep; onAnswer: (correct: boolean) => void; onNext: () => void }) {
  const prompt = buildPrompt(step.itemId, allSentences)!;
  return <BlockBuildQuestion kind={phraseFor(step.itemId) ? "phrase" : "sentence"} en={prompt.en} ko={prompt.ko} rom={prompt.rom}
    blocks={buildBlocks(step.itemId, allSentences)!} distractors={step.blockDistractors ?? []} onAnswer={onAnswer} onNext={onNext} />;
}

/** What the learner is doing right now, said above the question. */
function stepHeading(run: LessonRun, step: LessonStep): { text: string; retry?: boolean } {
  if (run.answers.some(a => a.stepId === step.id)) return { text: "Let's try that again", retry: true };
  const word = wordById.get(step.itemId);
  if (step.kind === "meet") return { text: "Introducing new words" };
  if (step.kind === "phraseMeet") return { text: "Words into phrases" };
  if (step.kind === "build" && !step.review) return { text: phraseFor(step.itemId) ? "Words into phrases" : "Put it together" };
  if (step.kind === "role" && !step.review) return { text: "Who does what?" };
  if (step.intro && word) return { text: `Practise ${word.ko}` };
  if (step.review && step.struggled) return { text: "Review · still learning" };
  if (step.carry) return { text: "Not mastered yet" };
  if (step.review) return { text: "Review · due now" };
  if (step.phase === "Mix-in") return { text: "Review an earlier word" };
  if (run.hardMode) return { text: "Listening and typing" };
  return { text: "Mixed practice" };
}

/** The item a step's mastery level belongs to (BAD-854). Match the pairs
 *  covers several words and a sentence build has no level, so none. */
export function stepMasteryItem(step: LessonStep): { kind: DrillKind; itemId: string } | undefined {
  if (isIntroCard(step) || step.kind === "pairs") return undefined;
  if (step.kind === "build") return phraseFor(step.itemId) ? { kind: "phrase", itemId: step.itemId } : undefined;
  if (step.kind === "role") return { kind: "role", itemId: step.itemId };
  if (step.kind === "confusable") return step.glyphId ? { kind: "confusable", itemId: step.glyphId } : undefined;
  return { kind: "word", itemId: step.itemId };
}

/** The current item's level above the question, and the change once it is
 *  answered: a level moves once a day, on the day's first answer. */
function StepMastery({ step }: { step: LessonStep }) {
  const item = stepMasteryItem(step);
  const mastery = useItemMastery(item?.kind, item?.itemId);
  const [first, setFirst] = useState<number>();
  const level = mastery?.level ?? 0;
  useEffect(() => { if (mastery !== undefined && first === undefined) setFirst(level); }, [mastery, first, level]);
  if (!item || mastery === undefined || first === undefined) return null;
  const change = level - first;
  return <span className="flex items-center gap-2">
    <MasteryMeter level={level} size="sm" />
    {change !== 0 && <span role="status" className={`mastery-change text-[11px] font-bold ${change > 0 ? "text-jade" : "text-clay"}`}>
      {change > 0 ? "↑ up a level" : "↓ down a level"}</span>}
  </span>;
}

/** Consecutive correct answers at the end of the run so far. */
function trailingCombo(answers: LessonRun["answers"]): number {
  let n = 0;
  for (let i = answers.length - 1; i >= 0 && answers[i]!.correct; i--) n++;
  return n;
}

function LessonPlayer({ lesson, module }: { lesson: Lesson; module: Module }) {
  const [run, setRun] = useState<LessonRun>();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  /** The current step's answer, before Continue: fills the bar and the combo at once. */
  const [pending, setPending] = useState<boolean>();
  const [combo, setCombo] = useState(0);
  const [bestCombo, setBestCombo] = useState(0);
  const saving = useRef<Promise<LessonRun> | null>(null);
  const moving = useRef(false);
  // A lesson is a full-screen task: the phone tab bar goes while it runs, so
  // the answer area and Continue sit at the bottom, in the thumb zone.
  useEffect(() => {
    document.body.classList.add("lesson-active");
    return () => document.body.classList.remove("lesson-active");
  }, []);
  const start = async () => {
    if (moving.current) return;
    moving.current = true; setBusy(true); setError("");
    preloadSfx();
    try {
      const [rows, cards, prior, results] = await Promise.all([db.knownWords.toArray(), db.srsCards.toArray(), db.lessonProgress.get(lesson.id), db.drillResults.toArray()]);
      const known = new Set(rows.map(r => r.wordId));
      const practice = lesson.id === PRACTICE_LESSON_ID;
      const started = await startLesson({ id: crypto.randomUUID(), lessonId: lesson.id, moduleId: module.id,
        // A "Put it together" lesson has no words to replay through listening
        // and typing, so a repeat run builds its sentences again.
        wordIds: lesson.wordIds, hardMode: !!prior && !isTogetherLesson(lesson) && !practice,
        steps: prior && !isTogetherLesson(lesson) && !practice ? buildHardLessonSteps(lesson, wordById, known)
          : buildLessonSteps(lesson, module, wordById, allSentences, known, cards, Date.now(), struggledItems(results),
            { levels: masteryLevels(results, cards), practice }),
        cursor: 0, answers: [], xp: 0, startedAt: Date.now() });
      setCombo(trailingCombo(started.answers));
      setRun(started);
    } catch (e) { setError(String(e)); }
    finally { moving.current = false; setBusy(false); }
  };
  const answer = (correct: boolean, missedIds?: string[]) => {
    if (!run || saving.current) return;
    saving.current = answerLesson(run.id, run.cursor, correct, missedIds);
    // Observe failures immediately even if the learner hasn't pressed Next yet.
    void saving.current.catch(e => setError(String(e)));
    setPending(correct);
    const nextCombo = correct ? combo + 1 : 0;
    setCombo(nextCombo);
    setBestCombo(b => Math.max(b, nextCombo));
    // Match pairs plays its own sound per pair as it goes.
    if (run.steps[run.cursor]?.kind !== "pairs") void playSfx(correct ? "correct" : "incorrect");
    // Every fifth in a row gets a small sparkle after the answer sound.
    if (correct && nextCombo >= 5 && nextCombo % 5 === 0) setTimeout(() => void playSfx("streak"), 320);
  };
  const next = async () => {
    if (!run || moving.current) return;
    moving.current = true; setBusy(true); setError("");
    try {
      const current = run.steps[run.cursor];
      let nextRun = saving.current ? await saving.current : current && isIntroCard(current)
        ? await answerLesson(run.id, run.cursor, true) : run;
      if (nextRun.cursor === nextRun.steps.length) {
        nextRun = await finishLesson(run.id);
        void playSfx("complete");
        if (nextRun.answers.every(a => a.correct)) setTimeout(() => void playSfx("streak"), 1500);
      }
      saving.current = null;
      setPending(undefined);
      setRun(nextRun);
    } catch (e) {
      saving.current = null;
      setError(`${String(e)} Return to the module and resume to retry safely.`);
    } finally { moving.current = false; setBusy(false); }
  };
  const step = run?.steps[run.cursor];
  if (run?.finishedAt !== undefined) return <div className="lesson-screen mx-auto flex max-w-read flex-col"><LessonReward run={run} bestCombo={bestCombo} /></div>;
  const practice = lesson.id === PRACTICE_LESSON_ID;
  const home = practice ? "/today" : `/learn/${module.id}`;
  if (!run || !step) return <div className="mx-auto max-w-read pb-6">
    <Link className="inline-block py-3 text-sm text-muted" to={home}>{practice ? "← Today" : "← Back to module"}</Link>
    <h1 className="my-3 font-serif text-2xl">{lesson.title}</h1>
    {error && <p role="alert" className="my-3 text-clay">{error}</p>}
    {!run ? <>
      {practice ? <>
        <p className="text-lg">No new words this time. A full lesson of words and phrases you have met but not mastered yet, plus anything you found hard and reviews that are due.</p>
        <p className="my-4 text-muted">Each one grows a level on the first day you get it right, and is mastered after five such days. New words come back once fewer are waiting.</p>
      </> : isTogetherLesson(lesson) ? <>
        <p className="text-lg">No new words. Build {lesson.sentenceIds!.length} sentences from the words you just learned, then say who does what.</p>
        <p className="my-4 text-muted">Reviews that are due, and words you found hard, are mixed in along the way. A missed step comes back up to twice; anything still hard comes back in your next lessons.</p>
      </> : <>
        <p className="font-korean text-2xl leading-loose">{lesson.wordIds.map(id => wordById.get(id)?.ko).join(" · ")}</p>
        <p className="my-4 text-muted">Meet each word and practise it straight away, then mix them all together{lesson.phraseIds?.length ? ", then put them into short phrases" : ""}. Reviews that are due, and words you found hard, are mixed in along the way. Finished lessons use listening and typing for a third star. A missed step comes back up to twice; anything still hard comes back in your next lessons.</p>
      </>}
      <button disabled={busy} onClick={() => void start()} className="w-full rounded-xl bg-teal px-4 py-3 font-bold text-on-accent">Start or resume lesson</button>
      {!practice && <Link className="mt-4 inline-block py-3 text-sm underline" to={`/learn/${module.id}?tab=guide`}>Read the module guide</Link>}
    </> : <NextButton label="Finish lesson" onClick={() => void next()} />}
  </div>;

  const introMeets = run.steps.filter(s => s.kind === "meet");
  const meetIndex = step.kind === "meet" ? introMeets.indexOf(step) + 1 : 0;
  const after = run.steps[run.cursor + 1];
  const meetNext: MeetNext | undefined = step.kind !== "meet" ? undefined
    : after?.kind === "meet" ? { kind: "word" }
    : after?.intro && after.itemId === step.itemId ? { kind: "drill", ko: wordById.get(step.itemId)!.ko }
    : { kind: "practice" };
  const done = run.cursor + (pending ? 1 : 0);
  const heading = stepHeading(run, step);
  return <div className="lesson-screen mx-auto flex max-w-read flex-col">
    <div className="flex items-center gap-3 py-2">
      <Link aria-label="Leave lesson" className="flex items-center justify-center text-2xl leading-none text-muted" to={home}>×</Link>
      <div role="progressbar" aria-label="Lesson progress" aria-valuemin={0} aria-valuemax={run.steps.length} aria-valuenow={done}
        className="h-3 flex-1 overflow-hidden rounded-full bg-fill">
        <div className="lesson-progress-fill h-full rounded-full bg-jade" style={{ width: `${Math.round(done / run.steps.length * 1000) / 10}%` }} />
      </div>
      <span aria-label={`${run.xp} XP`} className="w-14 text-right text-xs font-semibold text-muted">{run.xp} XP</span>
    </div>
    <div className="flex min-h-8 items-center justify-between gap-2">
      <p className={`text-xs font-semibold tracking-[0.14em] uppercase ${heading.retry ? "lesson-retry rounded-full bg-clay/15 px-2.5 py-1 text-clay" : "text-muted"}`}>
        {heading.retry && <span aria-hidden>↻ </span>}{heading.text}
      </p>
      <span className="flex items-center gap-2">
      <StepMastery key={`${run.cursor}:${step.id}`} step={step} />
      {combo >= 3 && <span key={combo} aria-label={`${combo} correct in a row`} className="combo-badge rounded-full bg-jade/15 px-2.5 py-1 text-xs font-bold text-jade">{combo} in a row</span>}
      </span>
    </div>
    {error && <p role="alert" className="my-3 text-clay">{error}</p>}
    <FeedbackSheetContext.Provider value>
      <div aria-busy={busy} key={`${run.id}:${run.cursor}`} className="lesson-stage">
        {step.kind === "role" ? <RoleLabelQuestion sentence={sentenceById.get(step.itemId)!} onAnswer={answer} onNext={() => void next()} />
          : step.kind === "phraseMeet" ? <PhraseMeetStep id={step.itemId} onNext={() => void next()} />
          : step.kind === "build" ? <BuildStep step={step} onAnswer={answer} onNext={() => void next()} />
          : <WordStep step={step} hardMode={run.hardMode} onAnswer={answer} onNext={() => void next()}
            meetNext={meetNext} intro={meetIndex ? { index: meetIndex, total: introMeets.length } : undefined} />}
      </div>
    </FeedbackSheetContext.Provider>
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

/** A practice lesson (BAD-854): no new words, a full lesson of items still
 *  growing towards mastery. Offered instead of the next new lesson when
 *  enough is waiting (lib/lessons practiceNext). It sits in the module the
 *  learner is on, for its distractors and fill-ins. */
export function PracticePage() {
  const progress = useLiveQuery(() => db.lessonProgress.toArray(), []);
  if (!progress) return null;
  const path = modulesOrdered.flatMap(splitLessons);
  const next = path.find(l => !progress.some(p => p.lessonId === l.id)) ?? path.at(-1)!;
  const module = moduleById.get(next.moduleId)!;
  const lesson: Lesson = { id: PRACTICE_LESSON_ID, moduleId: module.id, title: "Practice lesson", wordIds: [] };
  return <LessonPlayer key="practice" lesson={lesson} module={module} />;
}
