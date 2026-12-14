import { Link, useSearchParams } from "react-router";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "../../db/db";
import PageHeader from "../../components/PageHeader";
import { PROOF_DAYS, struggledItems, struggleKey } from "../../lib/struggled";
import { moduleLabels } from "../../lib/moduleLabel";
import { dueNow, formatDueIn, nextDueAt } from "../../lib/srs";
import {
  confusableById,
  sentenceById,
  wordById,
  fontLetterById,
  moduleById,
  modulesOrdered,
} from "../../content";
import MissedBlock from "../learn/MissedBlock";
import { useGapPool, type GapPool } from "../drills/gap/useGapPool";
import type { DrillKind } from "../../types";
import { phraseFor } from "../../lib/lessons";

const LABELS = moduleLabels(modulesOrdered);

/** Chips shown on the page; the count in the heading is the full list. */
const SHOWN = 40;

/** The Korean and the gloss shown for one item, or null when its content is
 *  gone (a removed word or discovery). */
function resolveItem(
  kind: DrillKind,
  id: string,
  gapPool: GapPool,
): { big: string; small: string } | null {
  switch (kind) {
    case "confusable": {
      const c = confusableById.get(id);
      return c ? { big: c.c, small: c.r } : null;
    }
    case "anatomy":
    case "role": {
      const s = sentenceById.get(id);
      return s
        ? {
            big: s.ko.map((c) => c.t).filter(Boolean).join(" "),
            small: s.en.map((c) => c.t).filter(Boolean).join(" "),
          }
        : null;
    }
    case "gap": {
      const g = gapPool.byId.get(id);
      return g ? { big: g.ko, small: g.real } : null;
    }
    case "font": {
      const l = fontLetterById.get(id);
      return l ? { big: l.c, small: l.r } : null;
    }
    case "typing":
    case "word": {
      const w = wordById.get(id);
      return w ? { big: w.ko, small: w.en } : null;
    }
    case "phrase": {
      const p = phraseFor(id);
      return p ? { big: p.ko.join(" "), small: p.en } : null;
    }
  }
}

/** `/review?module=m1` — where the module test's "waiting in Review" link
 *  lands (Nick, 2026-10-25). The queue below holds these items among
 *  everything else; this names them and starts a pass over just them. */
function FromModuleTest() {
  const [params] = useSearchParams();
  const moduleId = params.get("module");
  const module = moduleId ? moduleById.get(moduleId) : undefined;
  const result = useLiveQuery(
    () => (moduleId ? db.moduleTests.get(moduleId) : undefined),
    [moduleId],
  );
  if (!module || !result?.misses?.length) return null;
  // The short course label ("Module 1"), not the module's prose title.
  const label = LABELS[module.id] ?? module.title;
  return (
    <div className="mb-4">
      <MissedBlock
        misses={result.misses}
        moduleId={module.id}
        title={`From your ${label} test`}
        ctaLabel="Practise these now"
        queueLink={false}
        note="They sit in the queue below with everything else; this is a pass over just these."
      />
    </div>
  );
}

/** The Phase A.2 daily-queue banner: due count + entry into the session. */
function DueQueuePanel() {
  const cards = useLiveQuery(() => db.srsCards.toArray(), []);
  if (!cards) return null;

  const due = dueNow(cards);
  const next = nextDueAt(cards);

  return (
    <div className="mb-4 rounded-panel bg-card shadow-panel px-4 py-3.5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <div className="text-[11px] font-semibold tracking-[0.15em] text-teal uppercase">
            Daily review
          </div>
          {due.length > 0 ? (
            <div className="mt-1 text-sm">
              <b>{due.length}</b> item{due.length === 1 ? "" : "s"} due — all
              drills, one pass.
            </div>
          ) : (
            <div className="mt-1 text-sm text-muted">
              All caught up.
              {next !== undefined && (
                <span> Next review {formatDueIn(next)}.</span>
              )}
              {next === undefined && cards.length === 0 && (
                <span> Drill anything and it enters the schedule.</span>
              )}
            </div>
          )}
        </div>
        {due.length > 0 && (
          <Link
            to="/review/session"
            className="shrink-0 rounded-full bg-teal px-4 py-2 text-sm font-bold text-on-accent transition-opacity hover:opacity-90"
          >
            Start review
          </Link>
        )}
      </div>
    </div>
  );
}

/** "Struggled with" (BAD-851): everything the learner got wrong and has not
 *  yet proven, on the shared rule in `lib/struggled`. A correct retry in the
 *  same lesson does not clear an item; right answers on two later days do. */
function StruggledSection({ gapPool }: { gapPool: GapPool }) {
  const results = useLiveQuery(() => db.drillResults.toArray(), []);
  const cards = useLiveQuery(() => db.srsCards.toArray(), []);
  if (!results || !cards) return null;

  // One chip per thing the learner sees: a word missed both as a meaning
  // question and in typing is one word, with its misses added together.
  const byShown = new Map<string, { key: string; big: string; small: string; misses: number }>();
  for (const s of struggledItems(results)) {
    const r = resolveItem(s.kind, s.itemId, gapPool);
    if (!r) continue;
    const shown = `${r.big}\u0000${r.small}`;
    const prev = byShown.get(shown);
    if (prev) prev.misses += s.misses;
    else byShown.set(shown, { ...r, key: struggleKey(s), misses: s.misses });
  }
  const items = [...byShown.values()].sort((a, b) => b.misses - a.misses);
  const dueCount = dueNow(cards).length;

  return (
    <section aria-labelledby="struggled-heading" className="rounded-panel bg-card shadow-panel px-4 py-3.5">
      <div className="flex items-center justify-between gap-3">
        <h2
          id="struggled-heading"
          className="text-[11px] font-semibold tracking-[0.15em] text-clay uppercase"
        >
          Struggled with{items.length > 0 && ` · ${items.length}`}
        </h2>
        {items.length > 0 && (
          <Link
            to="/review/struggled"
            className="inline-flex shrink-0 items-center justify-center rounded-full bg-teal px-3.5 py-1.5 text-xs font-bold text-on-accent transition-opacity hover:opacity-90"
          >
            Practise these
          </Link>
        )}
      </div>
      {items.length === 0 ? (
        <p className="mt-1.5 text-[13px] leading-relaxed text-muted">
          {dueCount > 0
            ? `No wrong answers waiting. That is separate from your daily review: ${dueCount} item${dueCount === 1 ? " is" : "s are"} still due above.`
            : "No wrong answers waiting. Anything you get wrong in a lesson, drill or test shows up here."}
        </p>
      ) : (
        <>
          <p className="mt-1 text-[12.5px] leading-relaxed text-muted">
            Things you got wrong, most-missed first. Each one stays here until
            you answer it right on {PROOF_DAYS} separate later days.
          </p>
          <ul className="mt-2.5 flex flex-wrap gap-2">
            {items.slice(0, SHOWN).map((m) => (
              <li
                key={m.key}
                className="flex items-baseline gap-1.5 rounded-xl bg-fill px-2.5 py-1.5"
              >
                <span className="font-korean text-lg leading-none">{m.big}</span>
                <span className="text-xs text-muted">{m.small}</span>
                {m.misses > 1 && (
                  <span className="text-[11px] font-semibold text-clay">×{m.misses}</span>
                )}
              </li>
            ))}
          </ul>
          {items.length > SHOWN && (
            <p className="mt-2 text-xs text-muted">
              and {items.length - SHOWN} more
            </p>
          )}
        </>
      )}
    </section>
  );
}

export default function ReviewPage() {
  const gapPool = useGapPool();
  if (!gapPool) return null;

  return (
    <div>
      <PageHeader
        eyebrow="한국어 · Review"
        title="Review"
        blurb="Two things live here. Daily review brings items back when they are due. Struggled with lists what you got wrong, until you prove you know it."
      />

      <FromModuleTest />
      <DueQueuePanel />
      <StruggledSection gapPool={gapPool} />

      <p className="mt-5 text-center text-[11.5px] leading-relaxed text-muted">
        Wrong answers reschedule to come back within minutes; correct answers
        push items days, then weeks, out.
      </p>
    </div>
  );
}
