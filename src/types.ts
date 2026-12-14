// Data model — PROJECT.md §4, with additive fields noted in TASKS.md.

// Shared primitives
export type Role = "subject" | "object" | "place" | "verb" | "other";
export type FontFace = "gothic" | "myeongjo" | "hand";
export type DrillKind =
  | "confusable"
  | "anatomy"
  | "gap"
  | "font"
  | "typing"
  | "word" // vocab meaning MCQ — introduced with module tests (2026-08-10)
  | "role" // label a sentence's subject/object/place/verb (2026-08-29)
  | "phrase"; // put a phrase's blocks in order, in lessons only (BAD-854)

/** The kind of exercise an answer came from (BAD-854): mastery needs a word
 *  right in two of them. Recognise = Korean → meaning; recall = meaning →
 *  Korean; listen = by ear; type = typed or built from letters or syllables;
 *  build = a phrase's blocks put in order. */
export type MasteryFormat = "recognise" | "recall" | "listen" | "type" | "build";

export interface Word {
  id: string; // "w_mul"
  ko: string; // 물
  rom: string; // mul
  en: string; // water
  pos: "noun" | "pronoun" | "determiner" | "verb" | "adj" | "adverb" | "connective" | "particle" | "phrase";
  moduleId: string; // which module introduces it
  notes?: string;
  /** Casual member of a register pair: the id of the polite word with the
   *  same meaning. Only the polite one is taught before M19 (CURRICULUM §2a). */
  registerOf?: string;
}

/** A 2–3 block chunk built from one lesson's words and earlier ones
 *  (CURRICULUM §2a): 물을 마셔요. Word lessons end with their phrases. */
export interface Phrase {
  id: string;
  moduleId: string;
  ko: string[]; // the blocks, in order; joined with spaces
  rom: string;
  en: string;
  wordIds: string[];
}

/** An authored lesson (CURRICULUM §2a). No words = a "Put it together"
 *  lesson that drills full sentences. `set` marks fixed set phrases and
 *  closed sets such as numbers, which the cohesion rule exempts. */
export interface AuthoredLesson {
  title: string;
  wordIds: string[];
  phraseIds?: string[];
  sentenceIds?: string[];
  kind?: "set";
}

export interface Chunk {
  id: string;
  t: string; // empty string = droppable (understood-from-context) chunk
  role: Role;
}

export interface Sentence {
  id: string;
  en: Chunk[]; // natural English order
  gloss: Chunk[]; // Korean order, particles as suffixes
  ko: Chunk[]; // Korean, aligned by chunk id
  rom?: string; // full-sentence romanization (secondary, hideable)
  wordIds: string[]; // MUST all be in learner's known set to be shown
  note: string;
}

export interface ConfusableItem {
  id: string;
  c: string;
  r: string;
  group: "compound" | "vowel" | "consonant" | "tense";
  note: string; // the distinguishing feature
}

export interface GapItem {
  // literal-vs-real
  id: string;
  ko: string;
  rom: string;
  lit: string;
  real: string;
  note: string;
  cat: "structure" | "phrase" | "concept";
}

export interface Module {
  id: string;
  title: string;
  order: number;
  ring?: number; // CURRICULUM.md ring (1 beginner / 2 intermediate / 3 advanced); absent = 1
  contentMd: string; // path to markdown
  wordIds: string[]; // vocab unlocked on completion
  sentenceIds: string[];
  /** Authored lessons; without them lessons are positional 6-word slices. */
  lessons?: AuthoredLesson[];
}

// Cross-font reader content
export interface FontFaceInfo {
  key: FontFace;
  ko: string; // 고딕
  en: string; // Gothic
  use: string; // apps · screens · signage
}

export interface FontLetterRow {
  id: string;
  c: string;
  r: string;
  note: string; // what changes across faces
}

// Learner state (Dexie)
export interface KnownWord {
  wordId: string;
  learnedAt: number;
}

export interface DrillResult {
  id?: number; // auto-increment
  itemId: string;
  kind: DrillKind;
  correct: boolean;
  at: number;
  face?: FontFace; // set when the prompt rendered in a non-default face
  /** The exercise type (BAD-854). Absent on rows from before mastery levels. */
  format?: MasteryFormat;
}

export interface SrsCard {
  // Phase A.2 — scheduled by FSRS (src/lib/srs.ts). The §4 base fields keep
  // their meaning: interval = scheduled days, ease = FSRS difficulty,
  // due = epoch ms. The optional fields are FSRS state, additive per the
  // TASKS.md convention; absent values default to a brand-new card.
  itemId: string;
  kind: DrillKind;
  interval: number;
  ease: number;
  due: number;
  lapses: number;
  stability?: number;
  elapsedDays?: number;
  reps?: number;
  learningSteps?: number;
  state?: 0 | 1 | 2 | 3; // New | Learning | Review | Relearning
  lastReview?: number;
}

// Translator contract (Phase A.3 — schema ships early so client code stays typed)
export interface TranslationResult {
  direction: "en-to-ko" | "ko-to-en";
  korean: string;
  romanization: string;
  natural_english: string;
  gloss: { chunk: string; gloss: string; role: Role }[];
  particles: { particle: string; job: string }[];
  literal_gap: string;
  cultural_note: string;
}

export interface SavedTranslation {
  id?: number;
  savedAt: number;
  result: TranslationResult;
}

// Module-test outcomes (one row per module; best score sticks)
/** One item a module test caught, named by the SRS card it grades through. */
export interface TestMiss {
  kind: DrillKind;
  itemId: string;
}

export interface ModuleTestResult {
  moduleId: string;
  bestPct: number; // 0–100, highest score ever
  lastPct: number; // most recent attempt
  attempts: number;
  at: number; // when the last attempt finished
  // What the last attempt caught (2026-10-25). Optional: rows written before
  // misses were tracked have none, so no Dexie migration is needed. Items
  // leave the list as they come back correct anywhere in the app.
  misses?: TestMiss[];
}

// Settings persisted by the zustand store (also embedded in export backups)
export interface PersistedSettings {
  romanizationVisible: boolean;
  theme: "system" | "light" | "dark";
  audioEnabled: boolean;
  speechRate: number;
  dailyGoal?: 20 | 50 | 100;
  onboardingDone: boolean;
  hangulDone: boolean;
  /** "Ready to drop romanization?" milestones already answered (BAD-613);
   *  see lib/romanizationPrompt.ts. Optional so older backups still import. */
  romanizationPromptStage?: number;
  /** Answer and lesson-complete sounds (BAD-630). Optional so older backups
   *  import; missing means on. Separate from `audioEnabled` (Korean speech). */
  soundEffects?: boolean;
  /** Spelling of every English string (BAD-630). Missing means US. */
  englishVariant?: "us" | "uk";
  /** Korean voice picked in Settings (BAD-843). Missing or null means the
   *  best installed voice; a name no longer installed falls back the same way. */
  koreanVoice?: string | null;
}

// How much learner state exists right now — what "Reset all progress" names
// before it erases anything.
export interface ProgressCounts {
  knownWords: number;
  drillResults: number;
  srsCards: number;
  moduleTests: number;
  savedTranslations: number;
}

export interface ExportSnapshot {
  version: 1;
  exportedAt: number;
  /** Lesson layout of `lessonProgress` (CURRICULUM_VERSION). Missing means a
   *  backup from before the reordered opening (BAD-845). */
  curriculum?: number;
  settings: PersistedSettings;
  tables: {
    knownWords: KnownWord[];
    drillResults: DrillResult[];
    srsCards: SrsCard[];
    savedTranslations: SavedTranslation[];
    lessonRuns?: LessonRun[];
    lessonProgress?: LessonProgress[];
    xpEvents?: XpEvent[];
    moduleTests?: ModuleTestResult[]; // optional — pre-test backups still import
  };
}

export interface Lesson {
  id: string;
  moduleId: string;
  title: string;
  wordIds: string[];
  phraseIds?: string[];
  /** Sentences a "Put it together" lesson drills. */
  sentenceIds?: string[];
  kind?: "set";
}
export type LessonPhase = "Meet" | "Recognise" | "Recall" | "Build" | "Use it" | "Mix-in";
export interface LessonStep {
  id: string;
  phase: LessonPhase;
  kind: "meet" | "meaning" | "listenMeaning" | "pick" | "listenPick" | "typing" | "role" | "pairs" | "tiles" | "jamo" | "confusable"
    /** A phrase's introduction card (itemId = phrase id); no answer. */
    | "phraseMeet"
    /** Put a phrase's or a sentence's blocks in order (itemId = phrase or sentence id). */
    | "build";
  itemId: string;
  optionIds: string[];
  glyphId?: string;
  glyphOptionIds?: string[];
  tileDistractors?: string[];
  /** Build only: extra blocks that are not part of the answer. */
  blockDistractors?: string[];
  /** Lettering style for the step's Korean. Absent means the default Gothic. */
  face?: LessonFace;
  /** Pairs only: the Korean tiles drawn in `face` (words already practised). */
  faceWordIds?: string[];
  /** Part of a new word's introduction: its Meet card and the quick drills
   *  straight after it (BAD-630). Absent on the mixed review. */
  intro?: boolean;
  /** A due review from the learner's queue, mixed into the lesson (BAD-840).
   *  Answering it moves that item's review card, exactly as Review does. */
  review?: boolean;
  /** A review step brought back because the learner struggled with it and
   *  has not proven it yet (BAD-852), whether or not its card is due. */
  struggled?: boolean;
  /** Carried over (BAD-854): not mastered yet, so it comes back in lessons
   *  until it is. Answering it counts towards its level like any answer. */
  carry?: boolean;
}
/** Lesson lettering styles: the three content faces plus a heavy signage face. */
export type LessonFace = FontFace | "sign";
export interface LessonAnswer {
  stepId: string;
  correct: boolean;
  /** Match the pairs: the Korean words the learner paired wrongly (BAD-852).
   *  Absent on runs saved before BAD-852. */
  missedItemIds?: string[];
}
export interface LessonRun {
  id: string;
  lessonId: string;
  moduleId: string;
  wordIds: string[];
  steps: LessonStep[];
  cursor: number;
  answers: LessonAnswer[];
  xp: number;
  startedAt: number;
  finishedAt?: number;
  hardMode?: boolean;
  stars?: number;
  /** Closed by a curriculum change because its lesson now teaches other
   *  words (BAD-845). Nothing was granted or removed. */
  closed?: "curriculum";
}
export interface LessonProgress {
  lessonId: string;
  moduleId: string;
  stars: number;
  attempts: number;
  at: number;
}
export interface XpEvent { id: string; amount: number; at: number }
