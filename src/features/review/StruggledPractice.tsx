import { useEffect, useState } from "react";
import { Link } from "react-router";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "../../db/db";
import { PROOF_DAYS, struggledItems } from "../../lib/struggled";
import { useGapPool } from "../drills/gap/useGapPool";
import PageHeader from "../../components/PageHeader";
import {
  ReviewSession,
  buildQuestion,
  type Question,
  type SessionChrome,
} from "./ReviewSession";

// BAD-851: "Practise these" on the Review page's Struggled-with list. One
// pass over exactly those items, most-missed first, in the daily review's
// question UX. Answers log through logDrillResult like everywhere else.

/** One pass stays short enough to finish; the rest wait for the next pass. */
export const STRUGGLED_PASS = 20;

const CHROME: SessionChrome = {
  eyebrow: "한국어 · Review",
  title: "Struggled With",
  blurb: "What you got wrong, most-missed first.",
  backTo: "/review",
  backLabel: "Review",
  doneEyebrow: "한국어 · Review",
  doneTitle: "Practice Complete",
  doneNote: `Right answers today count once. Each item leaves the list after you answer it right on ${PROOF_DAYS} separate days, so come back tomorrow.`,
};

export default function StruggledPracticeRoute() {
  const results = useLiveQuery(() => db.drillResults.toArray(), []);
  const gapPool = useGapPool();
  // Freeze on first load: answering must not reorder the pass under the learner.
  const [queue, setQueue] = useState<Question[] | null>(null);
  useEffect(() => {
    if (queue === null && results && gapPool)
      setQueue(
        struggledItems(results)
          .map((s) => buildQuestion(s.kind, s.itemId, gapPool))
          .filter((q): q is Question => q !== null)
          .slice(0, STRUGGLED_PASS),
      );
  }, [queue, results, gapPool]);

  if (!queue) return null;
  if (queue.length === 0)
    return (
      <div>
        <PageHeader eyebrow="한국어 · Review" title="Struggled With" />
        <div className="rounded-panel bg-card shadow-panel px-6 py-10 text-center">
          <div className="text-sm font-semibold">No wrong answers waiting</div>
          <p className="mx-auto mt-1.5 max-w-xs text-[13px] leading-relaxed text-muted">
            Anything you get wrong in a lesson, drill or test shows up here.
          </p>
          <Link
            to="/review"
            className="mt-4 inline-block text-[13px] font-semibold text-teal underline underline-offset-2"
          >
            ← Back to Review
          </Link>
        </div>
      </div>
    );
  return <ReviewSession queue={queue} chrome={CHROME} />;
}
