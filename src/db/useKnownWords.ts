import { useMemo } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "./db";
import { knownSet } from "../lib/gating";
import { learnedWords } from "../lib/struggled";

/** Live set of known word ids; undefined while the first query loads. */
export function useKnownWords(): Set<string> | undefined {
  const rows = useLiveQuery(() => db.knownWords.toArray(), []);
  return useMemo(() => (rows ? knownSet(rows) : undefined), [rows]);
}

/** Known words minus those still struggled with (BAD-852), for progress
 *  counts and bars. Gate content on useKnownWords, never on this. */
export function useLearnedWords(): Set<string> | undefined {
  const known = useKnownWords();
  const results = useLiveQuery(() => db.drillResults.toArray(), []);
  return useMemo(() => (known && results ? learnedWords(known, results) : undefined), [known, results]);
}
