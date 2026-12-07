/** US / UK English for every English string the app shows (BAD-630).
 *
 *  The owner reads US English, so US is the default. Source strings and the
 *  course content were written in British spelling, and British keeps one
 *  distinction US does not: "practise" (verb) vs "practice" (noun). A
 *  British → US conversion is therefore lossless, and a US → British one is
 *  not. So:
 *
 *  - Write new UI strings in **British** spelling ("Practise these again").
 *    `toEnglish(text, "us")` turns them into US ("Practice these again").
 *  - Content that already uses US spelling ("recognize") is turned into
 *    British for the UK setting, but only through pairs that have one British
 *    form; "practice" and "license" are left alone in that direction.
 *
 *  `EnglishText` (components/EnglishText.tsx) runs this over every text node
 *  and label in the document, so a string cannot bypass it by accident.
 *  Strings that leave the DOM (notifications, confirm dialogs) call
 *  `toEnglish` directly. */

export type EnglishVariant = "us" | "uk";

/** British stem → US stem. Matched on whole words with any of the listed
 *  endings, case kept. Only spellings, never vocabulary ("mum" stays). */
const UK_TO_US_STEMS: [uk: string, us: string][] = [
  // -ise → -ize (an explicit list: "exercise", "surprise", "advise" are the same in both)
  ...["recognis", "realis", "organis", "memoris", "summaris", "customis", "personalis",
    "finalis", "apologis", "categoris", "prioritis", "minimis", "maximis", "optimis",
    "emphasis", "criticis", "standardis", "normalis", "visualis", "romanis", "capitalis",
    "familiaris", "characteris", "authoris", "specialis", "utilis", "sympathis", "harmonis",
    "symbolis", "localis", "initialis", "synchronis", "materialis", "modernis", "neutralis",
    "stabilis", "socialis", "itemis", "colonis", "legalis", "fertilis", "hospitalis",
    "mobilis", "immunis", "patronis", "sterilis", "urbanis", "westernis", "globalis",
    "visualis", "theoris", "hypothesis", "agonis", "fantasis", "terroris", "vandalis",
    "scrutinis", "jeopardis", "plagiaris", "deputis", "economis", "equalis", "energis",
    "fossilis", "glamoris", "computeris", "digitalis", "categoris", "mesmeris", "trivialis",
    "subsidis", "publicis", "privatis", "rationalis", "revolutionis", "commercialis"]
    .map((stem): [string, string] => [stem, stem.replace(/is$/, "iz")]),
  ["analys", "analyz"], ["paralys", "paralyz"], ["catalys", "catalyz"],
  // -our → -or
  ...["colour", "favour", "honour", "behaviour", "neighbour", "labour", "rumour", "humour",
    "harbour", "vapour", "flavour", "armour", "savour", "endeavour", "odour", "vigour",
    "rigour", "parlour", "glamour", "tumour", "clamour", "splendour", "valour", "candour",
    "fervour", "saviour"].map((stem): [string, string] => [stem, stem.replace(/our$/, "or")]),
  // -re → -er
  ["centre", "center"], ["theatre", "theater"], ["metre", "meter"], ["litre", "liter"],
  ["fibre", "fiber"], ["sombre", "somber"], ["kilometre", "kilometer"], ["centimetre", "centimeter"],
  ["millimetre", "millimeter"], ["calibre", "caliber"], ["spectre", "specter"], ["lustre", "luster"],
  ["sabre", "saber"], ["meagre", "meager"],
  // -ence → -ense (nouns only differ in UK; US uses -ense for both)
  ["licence", "license"], ["defence", "defense"], ["offence", "offense"], ["pretence", "pretense"],
  // doubled l
  ["cancelled", "canceled"], ["cancelling", "canceling"], ["travelled", "traveled"],
  ["travelling", "traveling"], ["traveller", "traveler"], ["labelled", "labeled"],
  ["labelling", "labeling"], ["modelled", "modeled"], ["modelling", "modeling"],
  ["signalled", "signaled"], ["signalling", "signaling"], ["fuelled", "fueled"],
  ["fuelling", "fueling"], ["levelled", "leveled"], ["levelling", "leveling"],
  ["marvellous", "marvelous"], ["jewellery", "jewelry"], ["quarrelled", "quarreled"],
  ["counsellor", "counselor"], ["dialled", "dialed"], ["totalled", "totaled"],
  ["focussed", "focused"], ["focussing", "focusing"], ["enrolment", "enrollment"],
  ["fulfilment", "fulfillment"], ["skilful", "skillful"], ["wilful", "willful"],
  // assorted
  ["practis", "practic"], ["grey", "gray"], ["programme", "program"], ["catalogue", "catalog"],
  ["dialogue", "dialog"], ["judgement", "judgment"], ["learnt", "learned"], ["spelt", "spelled"],
  ["cheque", "check"], ["tyre", "tire"], ["aluminium", "aluminum"], ["maths", "math"],
  ["aeroplane", "airplane"], ["pyjama", "pajama"], ["plough", "plow"], ["mould", "mold"],
  ["moustache", "mustache"], ["sceptic", "skeptic"], ["storey", "story"], ["ageing", "aging"],
  ["whilst", "while"], ["amongst", "among"], ["oestrogen", "estrogen"], ["paediatric", "pediatric"],
  ["anaesthe", "anesthe"], ["encyclopaedia", "encyclopedia"], ["manoeuvr", "maneuver"],
];

/** US stem → British stem for the UK setting. Only pairs with a single
 *  British form: never "practice"/"license" (noun and verb differ), never
 *  "program" (computer programs are "program" in Britain too), never "check",
 *  "tire" or "story", which are other words in British English. */
const US_TO_UK_SKIP = new Set(["practic", "license", "program", "check", "tire", "story",
  "learned", "spelled", "while", "among", "math", "dialog", "meter"]);
const US_TO_UK_STEMS = UK_TO_US_STEMS
  .filter(([, us]) => !US_TO_UK_SKIP.has(us))
  .map(([uk, us]): [string, string] => [us, uk]);

/** Word endings a stem may carry: recognis|e, recognis|ed, colour|s, colour|ful… */
const SUFFIX = "(?:e|es|ed|d|ing|er|ers|ation|ations|s|ful|fully|ite|ites|able|ably|less|ly|ist|ists|hood|hoods|y|ies)?";

function compile(pairs: [string, string][]) {
  const map = new Map(pairs.map(([from, to]) => [from.toLowerCase(), to]));
  // Longest first so "kilometre" wins over "metre".
  const alternatives = [...map.keys()].sort((a, b) => b.length - a.length)
    .map(s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  const pattern = new RegExp(`\\b(${alternatives.join("|")})(${SUFFIX})\\b`, "gi");
  return { map, pattern };
}

const TO_US = compile(UK_TO_US_STEMS);
const TO_UK = compile(US_TO_UK_STEMS);

function matchCase(source: string, replacement: string): string {
  if (source === source.toUpperCase() && source.length > 1) return replacement.toUpperCase();
  if (source[0] === source[0]!.toUpperCase()) return replacement[0]!.toUpperCase() + replacement.slice(1);
  return replacement;
}

/** Words the stem rule would mangle; left exactly as written. */
const KEEP = new Set(["emphasis", "hypothesis", "analyses", "analyser"]);

/** Return `text` in the requested spelling. Pure and idempotent. */
export function toEnglish(text: string, variant: EnglishVariant): string {
  if (!text || !/[A-Za-z]/.test(text)) return text;
  const { map, pattern } = variant === "us" ? TO_US : TO_UK;
  return text.replace(pattern, (whole: string, stem: string, suffix: string) => {
    if (KEEP.has(whole.toLowerCase())) return whole;
    const target = map.get(stem.toLowerCase());
    if (!target) return whole;
    // practis|e → practic|e, practis|ing → practic|ing; centre|d → center|ed.
    let rest = suffix;
    if (variant === "us" && target.endsWith("er") && stem.toLowerCase().endsWith("re") && rest === "d") rest = "ed";
    if (variant === "uk" && target.endsWith("re") && stem.toLowerCase().endsWith("er")) {
      if (rest === "ed") rest = "d";
      if (rest === "ing") return whole; // "centering" has no clean British form; leave it
    }
    return matchCase(whole, target + rest);
  });
}

/** The current reader's variant, readable outside React (notifications,
 *  confirm dialogs). Set by EnglishText from the settings store. */
let current: EnglishVariant = "us";
export function setEnglishVariant(variant: EnglishVariant) { current = variant; }
export function englishVariant(): EnglishVariant { return current; }
/** `toEnglish` in the reader's chosen spelling. */
export const en = (text: string) => toEnglish(text, current);
