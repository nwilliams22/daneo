import { useSettings } from "../../state/settings";
import {
  shouldAskToDropRomanization,
  stageAfterSnooze,
} from "../../lib/romanizationPrompt";
import type { DrillResult } from "../../types";

/** "Ready to drop romanization?" — asked at a milestone, never while it is
 *  already off (BAD-613). The rule lives in lib/romanizationPrompt.ts. */
export default function RomanizationPrompt({
  knownWords,
  results,
}: {
  knownWords: number;
  results: readonly DrillResult[];
}) {
  const romanizationVisible = useSettings((s) => s.romanizationVisible);
  const onboardingDone = useSettings((s) => s.onboardingDone);
  const stage = useSettings((s) => s.romanizationPromptStage ?? 0);
  const snooze = useSettings((s) => s.snoozeRomanizationPrompt);
  const drop = useSettings((s) => s.dropRomanization);

  if (
    !shouldAskToDropRomanization({
      romanizationVisible,
      onboardingDone,
      stage,
      knownWords,
      results,
    })
  )
    return null;

  return (
    <section
      aria-labelledby="drop-rom-title"
      className="mb-7 rounded-panel bg-card px-5 py-4 shadow-panel"
    >
      <h2 id="drop-rom-title" className="font-serif text-lg font-bold">
        Ready to drop romanization?
      </h2>
      <p className="mt-1 text-sm leading-relaxed text-muted">
        You know {knownWords} words and you read them in Hangul. Romanization
        is training wheels: without it, your eyes learn to read the letters
        faster. You can turn it back on at any time in Settings.
      </p>
      <div className="mt-4 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={drop}
          className="rounded-xl bg-teal px-5 py-2.5 text-sm font-bold text-on-accent"
        >
          Turn it off
        </button>
        <button
          type="button"
          onClick={() => snooze(stageAfterSnooze(stage, knownWords))}
          className="rounded-xl border border-line px-5 py-2.5 text-sm font-semibold"
        >
          Not yet
        </button>
      </div>
    </section>
  );
}
