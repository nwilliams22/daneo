# CURRICULUM.md — the Daneo content map

> Companion to PROJECT.md (rules) and TASKS.md (log). This file defines the
> **content ceiling** and the **full module skeleton** so every authoring
> session knows exactly what "done" means. Decided with Nick 2026-08-02.

## 1. The ceiling — beginner to full fluency, still finite

Korean splits into closed and open inventories. We finish the closed ones and
anchor the open one to a **fixed, published list** so "full fluency" is still
a finishable target:

| Inventory | Size | Status |
|---|---|---|
| **Hangul letters** | 40 jamo, 11,172 possible blocks — fixed for decades | ✅ **Closed & done** — 38 confusables, full 2-beolsik keymap, composer handles all blocks |
| **Glue (particles + patterns)** | ~25 particles; ~90 patterns to TOPIK-I level, ~300 to full learner competency | Finite — Ring 1 completes the beginner set; Rings 2–3 the rest |
| **Vocabulary** | Open-ended (500k+ dictionary entries) — but the **NIKL learner list is a fixed 5,965 words** graded beginner/intermediate/advanced (stable since 2003) | Ceiling = the full NIKL list, reached in three rings (below) |
| **Slang / loanwords** | Drifts with the culture | Deliberately OUTSIDE the rings — one "living" appendix module, allowed to date itself |

### The three rings (Nick, 2026-08-02: aim for beginner → full fluency)

| Ring | Target | Words (cumulative) | Coverage | How it's authored |
|---|---|---|---|---|
| **1 — Beginner** | ≈ NIKL grade A / TOPIK I | ~1,000 | ~75% of everyday speech | Hand-authored modules M1–M26 below — richest treatment (full glue payloads, interlinear sentences) |
| **2 — Intermediate** | + NIKL grade B | ~3,100 | ~90%+ everyday, most media with effort | Pipeline-assisted: NIKL slice → drafted module → curated. Leaner format decided when Ring 1 nears done |
| **3 — Advanced** | + NIKL grade C | ~6,000 (the full list) | "Educated fluency" — native media, abstract topics | Same pipeline; glue by then is mostly done, vocabulary is the whole payload |

Beyond 6,000 is native-speaker tail — that's permanently the Explore
translator + discovered deck's job, not module content. **No constant
updates at any ring:** the source list is frozen, so each ring is done when
its last module ships.

### Source lists & licensing (verified 2026-08-02)

- **한국어 학습용 어휘** (NIKL 2003, 5,965 words, 3 grades) — free Excel/text
  download from korean.go.kr, **KOGL Type 1** (attribution; commercial OK, so
  Phase C safe). This is the rings' source of truth.
- **한국어기초사전 / Korean Learners' Dictionary** (krdict.korean.go.kr) —
  CC BY-SA, free open API (key registration), per-word level grades +
  example sentences; Python wrappers exist (`krdict.py`). The Ring 2–3
  pipeline's raw material for glosses/examples.
- Plan: when Ring 2 starts, import the NIKL list as a **reference data file**
  (not app content) + a coverage script that reports which list words the
  authored modules have shipped — progress toward the ring becomes
  measurable.

**Ring 1 budget:** M1+M2 hold 69 words. 24 more vocab modules averaging ~38
words ≈ 912 → **~980 Ring 1 words**, plus 3 vocab-free interludes and the
slang appendix. (Rings 2–3 at this density would be ~130 more modules — the
leaner format/pipeline decision is deliberately deferred until Ring 1 is
nearly done and we know what module authoring actually costs.)

## 2. Module map — Ring 1

Interludes (~) are readings with no vocab checklist, like the Hangul history
module. Grammar listed per module is the *new* glue it introduces; sentences
may only use same-or-earlier vocabulary (validator-enforced, as always).

### Band 0 — shipped, reordered 2026-12-14 *(§2a, BAD-845)*
| # | Module | Words | Glue |
|---|---|---|---|
| ~ | The Story of Hangul | — | — *(moved to the front 2026-08-02 — read the design story, then learn the letters)* |
| M1 | First Words That Work Together | 35 | 은/는, 이/가, 을/를, 에 · -아/어/해요 · 이에요/예요 |
| N1 | Numbers 1: 일 이 삼 | 15 | Sino numbers · 만-grouping · copula on prices |
| N2 | Numbers 2: 하나 둘 셋 | 22 | native numbers · counting frame · 몇 · hybrid clock |
| M2 | Today, Yesterday, and What You Do | 21 | 도, 에서, 하고 · past -았/었어요 |

## 2a. The opening path, reordered *(owner feedback 2026-12-13, BAD-842)*

After a week of daily use the owner reported three problems. Each is true of
the content as shipped, not just a feeling:

| Owner said | What the content actually does |
|---|---|
| "words that will not really be in sentences together" | A lesson is a **positional 6-word slice** of the module's `wordIds` (`splitLessons`), and M1's list is sorted by part of speech. So M1 lesson 1 is 저 나 친구 사람 이름 물 밥 — seven nouns and pronouns, no verb, nothing to say with them. The verbs arrive in lessons 3–4, the greetings last. |
| "I just got numbers in today's lesson … should have been sooner or in its own module" | Sino numbers 일–십 are the first 10 words of M2, *Numbers, Time, and Talking About Yesterday* — and **none of M2's 12 sentences uses a number**. Native numbers come four modules later in M5, mixed with weekdays and clock words. |
| "taught the formal and then the informal way" | M1 teaches 감사합니다 then 고마워요 and 저 then 나 in the same lesson run; M4 teaches 어머니/아버지 then 엄마/아빠 and 죄송합니다 then 미안해요, plus a 반말 preview — while M19 *Friends & Casual Speech* already exists as the casual module. |

### The rules (apply to every Ring 1 module; validator-enforced where marked)

1. **Lessons are authored, not sliced.** `modules.json` gains an explicit
   `lessons` list per module: `{ title, wordIds, phraseIds?, sentenceIds? }`.
   The title names the situation ("Drinks", "Going places"). Modules without
   the list keep today's positional slicing, so Rings 2–3 are untouched until
   they are reordered.
2. **A lesson is a buildable set.** 4–6 new words that combine on the spot:
   at least one verb or adjective, plus nouns it takes. *(validator: a word
   lesson must contain ≥1 `verb`/`adj` and ≥1 phrase using ≥2 of its words.)*
   Exception: a lesson of fixed set phrases (greetings), which are phrases
   already.
3. **Words → phrases → sentences, in that order.**
   - **Word lessons** end with **phrases**: a 2–3-block chunk built only from
     this lesson's and earlier words — 물을 마셔요, 커피 좋아해요, 집이 커요.
     A phrase has one content noun and one predicate at most.
   - Every 2–3 word lessons, a **"Put it together" lesson** with no new words
     combines them into full **sentences** (subject + object/place + verb):
     저는 친구하고 커피를 마셔요. The existing role/word-order exercise lives
     here, not in word lessons (coordinate with BAD-841, which reworks that
     exercise).
4. **One register per meaning in the core path.** The default is polite
   해요체 for verbs, with the fixed 합니다 courtesy formulas (안녕하세요,
   감사합니다, 죄송합니다). Where Korean has a friendlier alternative for the
   same meaning, the core path teaches only the polite one; the alternative
   is taught in **M19 *Friends & Casual Speech***, which already exists for
   exactly this and becomes the single home of informal forms. *(validator:
   no lesson before M19 contains both members of a register pair; pairs are
   tagged with `registerOf` in `words.json`.)*
   Moving to M19: 나, 고마워요, 안녕, 엄마, 아빠, 미안해요, and M4's 반말 preview.
   Only one sentence before M19 uses any of them (`s4_dad_cooks`, 아빠가
   요리해요 → rewrite with 아버지). Later modules already sit after M19.
5. **Numbers are their own modules, early, and each one is used at once.**
   See below.

### Numbers — two systems, two modules, both in the first week

Korean has two number systems and every learner confuses them if they meet
both together. They get separate modules, back to back, right after the
first-words module:

| Module | System | Words | Used straight away for |
|---|---|---|---|
| **N1 — Numbers 1: 일 이 삼** | Sino-Korean | 일–십, 백, 천, 만, 원, 얼마 | prices (삼천 원이에요, 얼마예요?), phone numbers, counting 1–99,999 |
| **N2 — Numbers 2: 하나 둘 셋** | native | 하나–열, 스물, 몇, counters 개/명/잔/병/권/살 | counting things and people (커피 두 잔, 친구 세 명), age (스무 살) |
| *(N2's last lesson)* | both | 시, 분, 반 | **clock time — native hours + Sino minutes** (세 시 삼십 분), the one place the systems meet, taught only once both are solid |

**Why Sino first:** it is the system beginners need first (prices, phone
numbers, dates and minutes), it is perfectly regular — learn 일–십 and 백/천/만
and every number to 99,999 is built from them — and it pays off immediately
with 원/얼마. **Why native second, with counters:** native numbers almost
never appear alone; they appear with a counter. Teaching them *with* the
counters gives them an immediate use, and keeping them out of N1's lessons
avoids 일-vs-하나 interference. 원/얼마/백/천/만 move **earlier** out of M9 and
the native numbers and counters out of M5; moving words earlier can never
break a later sentence, so M5 and M9 sentences stay valid as they are.

### The new opening (units → words → phrases → sentences)

Words come from today's M1, M2, M5 and M9; no new vocabulary is needed
except the copula 이에요/예요 brought forward from M4 as glue (every course
opens with 저는 ___이에요). Glue stays where M1/M2 introduce it.

| # | Lesson | New words | Phrases (examples) | Sentences |
|---|---|---|---|---|
| **M1 — First words that work together** |||||
| 1.1 | Hello | 안녕하세요, 감사합니다, 네, 아니요 | 네, 감사합니다 · 아니요, 감사합니다 | — |
| 1.2 | Who's who | 저, 이름, 친구, 사람, 한국 | 한국 사람 · 친구 이름 | — |
| 1.3 | Drinks | 물, 커피, 마시다, 좋아하다 | 물을 마셔요 · 커피 좋아해요 | — |
| 1.4 | Food | 밥, 음식, 먹다, 맛있다, 좋다 | 밥을 먹어요 · 음식이 맛있어요 | — |
| 1.5 | Put it together | — | — | 저는 한국 사람이에요 · 저는 커피를 좋아해요 · 친구가 물을 마셔요 · 밥이 맛있어요 |
| 1.6 | Going places | 집, 학교, 가게, 가다, 오다, 자다 | 학교에 가요 · 집에 와요 | — |
| 1.7 | Studying | 한국어, 책, 공부하다, 보다 | 한국어를 공부해요 · 책을 봐요 | — |
| 1.8 | Having and describing | 시간, 있다, 없다, 크다, 작다, 예쁘다 | 시간이 없어요 · 집이 커요 | — |
| 1.9 | Put it together | — | — | 친구가 학교에 가요 · 저는 학교에서 한국어를 공부해요 · 친구가 집에 와요 |
| **N1 — Numbers 1: 일 이 삼** (Sino) |||||
| N1.1 | One to five | 일, 이, 삼, 사, 오 | counting aloud 일 이 삼 · digits of a number | — |
| N1.2 | Six to ten | 육, 칠, 팔, 구, 십 | 십일 · 이십 · 구십구 | — |
| N1.3 | Money | 백, 천, 만, 원, 얼마 | 천 원 · 만 원 · 얼마예요? | — |
| N1.4 | Put it together | — | — | 커피가 삼천 원이에요 · 책이 얼마예요? · 전화번호가 … (phone numbers read digit by digit) |
| **N2 — Numbers 2: 하나 둘 셋** (native + counters) |||||
| N2.1 | One to five, things | 하나, 둘, 셋, 넷, 다섯, 개 | 한 개 · 두 개 (the 한/두/세/네 short forms taught here) | — |
| N2.2 | Six to twenty, people | 여섯–열, 스물, 명, 몇 | 친구 세 명 · 몇 명? | — |
| N2.3 | Cups, bottles, books, age | 잔, 병, 권, 살 | 커피 두 잔 · 물 한 병 · 스무 살 | — |
| N2.4 | Telling time | 시, 분, 반 | 세 시 · 삼십 분 · 두 시 반 | — |
| N2.5 | Put it together | — | — | 커피 두 잔 마셔요 · 저는 스무 살이에요 · 지금 세 시 삼십 분이에요 (지금 brought forward from M2) |
| **M2 — Today, yesterday, and what you do** (past tense) |||||
| 2.1 | When | 오늘, 어제, 내일, 지금, 아침, 저녁, 주말 | 오늘 아침 · 내일 저녁 | — |
| 2.2 | At the café | 카페, 빵, 우유, 차, 사다 | 빵을 사요 · 카페에서 | — |
| 2.3 | Free time | 영화, 음악, 듣다, 읽다, 만나다 | 영화를 봐요 · 음악을 들어요 | — |
| 2.4 | Work and study | 회사, 도서관, 식당, 일하다, 배우다 | 회사에서 일해요 · 도서관에서 | — |
| 2.5 | Put it together (past) | — | — | the 12 existing M2 sentences, unchanged |

Exact lesson membership is the content ticket's to finalise against the
validator; the table fixes the units, their order and the rule each follows.

**Built 2026-12-14 (BAD-845)** — `modules.json` `lessons`, `phrases.json`,
validator rules, Dexie v5 migration. Where the build differs from the table:
- **1.7 Studying** also holds 하다 (the one M1 word the table left out).
- **지금** moved from M2 into **N2.4 Telling time** (N2.5 uses it), so 2.1 is
  오늘 어제 내일 아침 저녁 주말.
- **몇** sits in **N2.3** ("How many? Cups, bottles, books, age"), keeping
  N2.2 at seven words.
- **The predicate in rule 2** may come from a phrase: a verb/adjective among
  the lesson's words, *or* a phrase ending in the copula or built on an earlier
  verb (1.2 Who's who → 한국 사람이에요; 2.1 When → 내일 저녁에 가요).
  `kind: "set"` lessons (1.1 Hello, N1.1, N1.2) are exempt.
- **M5** is retitled *Days, Times, and Making Plans* (its numbers left for N2).
- **Old M2 lesson 1 was 일–칠** (seven words), not 일–육; the fixture test
  (`tests/curriculum-migration.test.ts`) uses the real old layout, so N1.2
  has 육 and 칠 known.
- **Backups:** a backup without `curriculum: 5` is a pre-reorder backup;
  restore recomputes the same modules as the v5 upgrade.
Then M3 onward, with the M5 and M9 slots shrunk by the words N1/N2 took.

### Ring 1 beyond the opening

M3–M30 keep their themes and glue; their word lists are re-grouped into
authored lessons under the same rules (the "Food" module becomes Ordering /
Tastes / Cooking lessons, and so on). Rings 2–3 keep positional slicing
until each is re-grouped; the validator's cohesion rule runs on them as a
**warning** with a count, so the remaining debt is measurable.

*Done 2026-12-14 (BAD-846):* every Ring 1 module has authored lessons and
passes the cohesion rule as an error. M4's 반말 sentence (지금 가) moved to
M19 with the rest of the casual forms. Dexie **v6** recomputes lesson
progress for M3–M30 the same way v5 did for the opening, from the positional
slices recorded in `src/db/curriculumV6Legacy.json`; a v4 profile is
recomputed once, against its own pre-v5 layout. Backups carry
`curriculum: 6`; restoring a v5 or older backup recomputes what changed since.
Rings 2–3 come back when the owner reaches M30 or asks for them (BAD-303).

### Migration — nobody is reset

Everything a learner has is keyed by **word**, except lesson completion,
which is keyed by `moduleId:lesson:N` — and N now points at different words.
So:

- `knownWords`, `srsCards`, `drillResults`, XP and module tests are
  **never touched**: every word keeps its review schedule wherever it moved.
- A Dexie version bump **recomputes `lessonProgress`** for reordered
  modules: a new lesson is complete if every one of its words is known (the
  rule `migrateLegacyLessonProgress` already uses); a "Put it together"
  lesson is complete if its unit's word lessons are; stars carry over as the
  best stars of the old lessons that held those words.
- A lesson with some words known is not complete; the lesson builder already
  skips the Meet step for known words, so the learner only meets the new ones.
- A word that moved to M19 (e.g. 나, 고마워요) stays known and keeps its
  reviews; M19 just finds it already learned.
- An unfinished `lessonRun` for a lesson whose words changed is closed
  without granting or removing anything, so no one resumes a lesson whose
  steps no longer match.

**Owner-like fixture** (test of record): a profile one week in — all of old
M1 complete, old M2 lesson 1 (일–육) complete, reviews due across both.
After migration: M1 all complete, N1.1 complete, N1.2 partly known (육 known;
칠 팔 구 십 new), every SRS card and due date byte-identical, and the path's
next lesson is N1.2.

### Band 1 — the grammar engine (M3–M10) — ✅ shipped in full 2026-08-02
One substantial grammar payload each; themes chosen so the new glue has
natural sentences.

| # | Module (theme) | ~Words | New glue |
|---|---|---|---|
| M3 | Food & Eating | 38 | negation 안 / 못 · -고 싶어요 (want to) |
| M4 | People, Family & Being Polite | 39 | copula 이에요/예요/입니다 · 합니다-style · honorific -(으)시- (+ swap verbs 드시다/계시다) · 반말 preview *(Nick's register idea starts here)* |
| ~ | Spacing & Punctuation (띄어쓰기) | — | *(Nick's flagged idea — reading interlude)* |
| M5 | Counting Things & Telling Time | 36 | native numbers 하나–스물 · counters 개/명/마리/살 · 시/분 time |
| M6 | Places & Directions | 38 | position nouns 위/아래/앞/뒤/옆/안/밖 · (으)로 · 부터/까지 · 여기/거기/저기 |
| M7 | Describing Things & Feelings | 40 | connectives 그리고/그런데/하지만 · -지만 · 그래서 |
| M8 | Routines & the Future | 38 | future -(으)ㄹ 거예요 · progressive -고 있어요 |
| ~ | Why Korean Sounds Different Than It Reads | — | sound-change rules (연음, nasalization) — reading interlude |
| M9 | Requests, Offers & Shopping | 38 | -(으)세요 · -아/어 주세요 · -(으)ㄹ까요? · -(으)ㅂ시다 · 원/얼마 |
| M10 | Can, Must & Because | 36 | -(으)ㄹ 수 있다/없다 · -아/어야 돼요 · -(으)니까 / -아서 |

### Band 2 — thematic expansion (M11–M26)
~38–40 words each, exactly **one** light grammar point each — vocabulary is
the payload now.

| # | Theme | New glue |
|---|---|---|
| M11 | Weather & Seasons | ㅂ-irregular (덥다/춥다/맵다) |
| M12 | Getting Around (transport) | -(으)러 가다 (go in order to) |
| M13 | Home & Rooms | -기 전에 / -(으)ㄴ 후에 (before/after) |
| M14 | Body & Health | -지 마세요 (don't) |
| M15 | School & Studying | -기 시작하다 (start to) |
| M16 | Work & the Office | -아/어 보다 (try) |
| M17 | Hobbies & Sports | -는 것 (nominalizer) |
| M18 | Restaurants & Ordering | meal formulas (잘 먹겠습니다 family) as grammar-in-culture |
| M19 | Friends & Casual Speech | **반말 in full** — 안녕하세요 ↔ 안녕 pairs *(completes Nick's register idea)* |
| M20 | Phones, Internet & Messages | -(으)면 (if/when) |
| M21 | Clothes & Shopping II | -아/어 보이다 (looks/seems) |
| M22 | City & Nature | comparatives 더 / 제일 |
| M23 | Travel & Asking the Way | -(으)면 돼요 (it's fine if / just do X) |
| M24 | Opinions & Modifiers | noun-modifying -(으)ㄴ / -는 |
| M25 | Dates & Life Events | 년/월/일 dates · -(으)ㄹ 때 (when) |
| M26 | Korea & Culture (capstone) | -네요 (noticing) — and sentences that mine every prior module |

### Band 3 — the Ring 1 sweep (M27–M30) *(added 2026-08-10)*

Driven by data, not themes-first: the NIKL coverage report (`npm run
coverage:nikl`) surfaced 307 grade-A headwords the thematic modules never
had a home for, and a howtostudykorean.com survey confirmed several **glue
debts** — high-frequency machinery their beginner unit teaches that Ring 1
skipped. Each sweep module clears one coherent cluster of both. Same
authoring contract as Band 2.

| # | Theme | Payload (words) | New glue |
|---|---|---|---|
| M27 | The World and Its People | countries (미국/일본/중국/영국/독일/프랑스/러시아/캐나다/호주), compass 동/서/남/북쪽, 고향, spouses 남편/아내 + 부모님, street titles 아저씨/아줌마, roles 교수/환자/군인/경찰/주인, buildings 교회/극장/서점/우체국/대사관/기숙사, 여러분/말씀/분, 키/편지/반갑다/오랜만 | **에게/한테/께** (to-a-person — pays M8's 전화하다 IOU) · **-들** (plural) · the 어느-나라 kit |
| M28 | In and Out, Up and Down | the 가다/오다 compound-motion system (들어가다/들어오다/나오다/올라가다/내려가다/내려오다/다녀오다/가져오다/걸어가다…), hands verbs (들다/내다/가지다/잡다/넣다/놓다/팔다/안다/묻다/잃다/뛰다/날다/생기다/돕다/나다), inside-words 속/밑/가운데/끝, 잠/낮 | **-지 않다** (long negation — the missing third negation) |
| M29 | The 그렇다 Machine and the Little Words | bare determiners 이/그/저 + 모든/여러/아무/다른, adverbs 가장/매우/모두/함께/또/꼭/계속/갑자기/바로/언제나/참/잠깐, interjections 아/그래/아니/참, 나쁘다(!)/즐겁다, 걱정/생활 | **그렇다** + its connective children (그러나/그러면/그럼/그러니까/그렇지만/왜냐하면) · **때문에** |
| M30 | Counting II and the Household | native tens 서른–아흔 (ages 30+!), ordinals 첫째–, units 미터/센티미터/퍼센트/달러/개월/일주일 + counter 장, household 칼/식탁/수건/비누/치약/칫솔/휴지, fruit basket 수박/딸기/포도/오렌지, animals 닭/돼지, foods 갈비/냉면/사탕/초콜릿 + Konglish batch (샌드위치/햄버거/피자/콜라/테이블/라디오/슈퍼마켓), 흰색/장미/잎/가슴/손가락 | **만** (only) · **(이)랑 / 와·과** (and-with, casual + formal registers of M2's 하고) |

Remaining A-gaps after the sweep are pattern-artifacts (months, -어
languages, Sino tens, 하다-noun halves) tracked in the taught-as allowlist,
plus a small dated tail (공중전화, 볼펜) left to Ring 2.

### Appendix — living content (outside the core ceiling)
| # | Module | Notes |
|---|---|---|
| S1 | Slang & Texting *(Nick's flagged idea — ✅ shipped 2026-08-10, order 36, "Last refreshed: August 2026")* | 27 items + 5 gap items, 8 반말 sentences. The one module ALLOWED to date itself; refresh from translator discoveries (the md tells learners to run the three machines — 준말 / Konglish / compound — then confirm in Explore). Labeled "Appendix S1" in Learn (ids starting with s- get appendix labels, outside the Module/Reading numbering). |
| ~ | Interlude: 준말 — Korean Shrinks *(Nick, 2026-08-10, via HTSK — ✅ shipped 2026-08-10, order 34)* | The contraction system as a system: 것→거, 저는→전, 나는→난, 이것이→이게, 무엇→뭐, 요즈음→요즘, 그러면→그럼, 오래간만→오랜만 — the learner has met a dozen of these as one-off notes; this reading unifies the rule (Korean shrinks what it says often). Texting clips (ㅋㅋ/ㅇㅇ/ㄱㅅ) hand off to S1. |
| ~ | Interlude: Konglish — the Adaptation Machine *(Nick, 2026-08-10, via HTSK — ✅ shipped 2026-08-10, order 35)* | The scattered loanword notes, systematized: how English maps into Hangul phonology (f→ㅍ, z→ㅈ, th→ㅅ, final consonants get 으/이), clipped compounds (셀카, 에어컨, 아파트), made-in-Korea English (핸드폰, 원피스, 서비스), false friends (미팅, 컨닝, 화이팅). After this, new Konglish is decodable on sight. |
| S2 | The Written Register *(Nick's "archaic connectors" idea — ✅ shipped 2026-08-10, order 37: 15-word sign-decoding kit + 6 sign/headline sentences + 2 gap items)* | The connectives you READ but rarely say: 및, 또는, 즉, 그러므로, ~(으)며, ~고자 — signs, forms, news headlines, exam instructions. Ties to M29's 그러나 (the spoken/written register table). Old forms still alive in fixed phrases get a corner (하오체 on elevator buttons: 미시오/당기시오). |
| S3 | Hanja, the Cheat Code *(✅ shipped 2026-08-10, order 38, wordless decoder reading)* | The course teaches ~60 Sino roots by stealth (학/국/어/원/실/장/관/식/전/화/일/생…) — this appendix formalizes the decoder table: recognize the root, guess the word. Recognition only, no writing. HTSK runs a full hanja track; ours stays a lens on vocabulary already owned. |

**Ring 2 glue notes (HTSK survey, 2026-08-10):** their lower-intermediate
unit slots these before we do — passive/causative pairs (보이다/들리다 are
already vocab; the SYSTEM is Ring 2 glue), -아/어지다 (become), ~적/~스럽다
word-builders (자랑스럽다 already models the latter), indefinite compounds
(아무도/누구나/뭔가), quoting -다고. All noted for the Ring 2 format
decision — none block Ring 1.

## 2b. Ring 2 — the intermediate ring *(scoped with Nick 2026-08-10)*

**Target:** the 1,735 remaining NIKL grade-B headwords (58% Sino — S3's
decoder pays compound interest) + the intermediate glue (~40 patterns,
TOPIK II-low). ≈ **40 modules** at the trimmed contract below. Module ids
continue m31+ (Learn labels them Module 31+; a Ring 2 divider on the Learn
page is a small pending app task).

### The trimmed contract (Ring 2 modules)

Everything Ring 1 proved essential stays; the ceremony goes:

1. **Words** — ~44 (40–48 ok), full decode/cross-reference notes REQUIRED
   (the app's soul is non-negotiable).
2. **Sentences** — **8** three-layer entries (module tests need ≥4); ≥1 per
   glue point; blocks-never-assemblies + the dup-sentence validator remain
   course-wide law. No warm-up box, no practice-8 section.
3. **Markdown** — slim: intro → one concept part → `::vocab::` → glue →
   `::sentences::` → short what's-next.
4. **Gap items** — 0–3, only when genuine.
5. **Registration + green + TASKS log** — unchanged.

**M84 closeout exception:** M84 has 16 checklist words, below the usual
40–48, by design. Its authoring brief reserves this last Ring 2 module for
six Grade-A words left over from Ring 1, ten related Grade-C words, and four
previously unowned glue patterns. The small vocabulary leaves room to teach
those patterns in four full glue parts. Keep the eight-sentence requirement,
full word notes, and the other Ring 2 checks; do not pad this closer with
unrelated words merely to reach the usual count. The M84 lesson and
`reference/authoring/brief-m84.md` record the same intent.

### Band 4 — the grammar engine II (M31–M39, ordered)

Built on the B-list's abstract core (사회/경제/관계/경우/정도/방법 + the
grammar-verbs 대하다/위하다/통하다 + dependent nouns 데/뿐/가지).

| # | Theme | New glue |
|---|---|---|
| M31 | Korea on the Map (provinces, cities, 남산/한라산/덕수궁, world places — the B-list's own opener) | 마다 (every) |
| M32 | Society & the News | quoting -다고 하다 (+ 라고) |
| M33 | Saying & Asking II | -냐고/-자고/-아 달라고 · indirect -는지 |
| M34 | Thoughts & Seemings | -(으)ㄹ 것 같다 · -나 보다 |
| M35 | Becoming | -아/어지다 · -게 되다 |
| M36 | Done-To (the passive party: 보이다/들리다/열리다/닫히다) | passive 이/히/리/기 |
| M37 | Making-Do | causative 이/히/리/기/우 · -게 하다 |
| M38 | While & As Soon As | -(으)면서 · -자마자 · -는 동안 |
| M39 | Even If, Only If | -아/어도 · -아/어야 · 밖에+negative |

**M38 count correction (2026-09-30):** 40 checklist words: the original 39
plus 낮잠 (낮 + 잠, both M28) beside 늦잠 on the daily-rhythm shelf.
Eight sentences and three gap cards remain.

**M39 count correction (2026-09-30):** 40 checklist words: the original 38
plus 참을성 and 끈기 on the endurance shelf. Eight sentences and three gap
cards remain.

### Band 5 — themes II (~20 modules, order-free, one light glue each)

The concrete tail, revisiting Ring 1 territory a register deeper: Kitchen &
Cooking II (삶다/간장/-아 놓다), Body & Senses II (눈썹/털/처럼), Family &
Life II (손자/신랑/께서), Money & Work II ((이)나, 씩), Emotions II
(-잖아요/-거든요), School & Learning II (-기 위해), Media & Books, Nature &
Weather II, Health II, City & Streets II, Time II (-(으)ㄴ 지), Character
(-답다/-스럽다/-적), Sound & Music, Travel II, House II (대로)… — final
menu emerges from the slice file as authoring proceeds.

**M44 count correction (2026-09-30):** 40 checklist words: the original 36
plus 예습 moved forward from M155 and three decoded compounds (입학식,
졸업식, 대학원생). Eight sentences and three gap cards remain.

**M45 count correction (2026-09-30):** 40 checklist words: the original 32 plus five grade-C character words moved forward from M122 (성숙하다, 소극적), M125 (다정하다), M136 (신중하다), and M138 (책임감), plus three decoded compounds (매력적, 욕심쟁이, 여유롭다). The donor packs retain 34–35 words, inside the Ring 3 30–38 contract. Eight sentences and three gap cards remain.

**M46 count correction (2026-09-30):** 40 checklist words: the original 33
plus seven grade-C time words moved forward from M133 (생, 소요되다, 야간,
장기간) and M141 (한가하다, 그사이, 지금껏). M133 retains 32 words and M141
33, both within the Ring 3 30–38 contract. Word IDs and corpus coverage are unchanged.

**M49–M51 count correction (2026-09-30):** each now has 40 distinct
non-particle checklist words. M49 gains 비바람; M50 gains 가로등, 차창 and
인도; M51 gains 종소리, 연주, 음반 and 클래식. All eight are existing
grade-C entries with unchanged IDs, moved from later packs without garnish.
Donor counts: M129 34, M135 34, M139 35, M150 35, M153 35, M154 37;
all remain within Ring 3’s 30–38 range. Each target retains eight sentences.

**M52–M54 count correction (2026-09-30):** each now has 40 distinct
non-particle checklist words. M52 gains 입국, 출입국, 관광버스, 그저께 and
시외버스; M53 gains 진찰 and 독감; M54 gains 수도꼭지 and 습기. All nine
are existing grade-C entries with stable IDs. M154 retains 30 words and
M143 retains 34, within Ring 3's 30–38 range. Each target retains eight
sentences; existing garnish stays at one each in M52/M53 and zero in M54.

**M48 count correction (2026-09-30):** 40 checklist words: the original 33
plus seven media and book terms (극본, 배역, 작사가, 작곡가, 독후감, 연재,
편집). Each has a full word record and a cross-reference in the lesson.
These are thematic additions outside the original ranked slice; the slice
ledger remains unchanged. Eight sentences and three gap cards remain.

### Band 6 — the long tail (~10 packs)

Whatever resists theming, sliced by frequency rank with root-flavored
grouping where S3's tables apply. Garnish-free; notes still required.

**M55–M57 count correction (2026-09-30):** each now has 40 distinct
non-particle checklist words and eight sentences. Six small words move
from M113 to M55; five written verbs from M114 to M56; five measure/form
nouns from M112 to M57. All 16 retain stable IDs and NIKL grade-C coverage,
with no garnish. Donors retain M112 31, M113 30 and M114 31 words, within
the Ring 3 30–38 range; their sentences reuse the moved words as earlier vocabulary.

**M77 count correction (2026-09-30):** Moved four existing grade-C calendar
words (이다음, 주일, 초여름, 초저녁) from M149 into M77. M77 now has 30
checklist words and M149 retains 32, both within the 30–38 contract.
The source IDs and overall NIKL coverage are unchanged; M149 sentences may
reuse the words as earlier vocabulary.

**M58–M60 count correction (2026-09-30):** each pack now owns 40 distinct
non-particle checklist words, with 21 existing grade-C entries moved forward.
M58 adds production, technical, trading and military roles; M59 adds grain,
produce and soil words; M60 adds texture, color, transparency and a cord.
Donors retain M110 34, M111 34, M115 33, M116 35, M118 31, M120 32,
M126 34 and M153 33 — all within Ring 3’s 30–38 range. Stable IDs, existing
sentence inventories and full NIKL coverage are preserved.

**M61–M63 count correction (2026-09-30):** each pack owns 40 distinct
non-particle checklist words. Eighteen existing grade-C entries moved forward:
six verbs to M61, five adverbs to M62, and seven quality adjectives to M63.
M102 retains 30 words (from 37), M105 retains 30 (from 35), and M107 retains
30 (from 36), all within Ring 3's 30–38 contract; these donors have no further
capacity. Stable IDs, existing sentences and overall NIKL coverage are preserved.

**M64–M66 count correction (2026-09-30):** each pack owns 40 distinct
non-particle checklist words, with 27 existing grade-C words moved forward
and stable IDs preserved. M64 adds proof, reporting, limits and duties; M65
adds domestic positions and objects; M66 adds physical-action verbs. Current
donor counts: M104 30, M108 30, M112 30, M114 30, M116 30, M120 30,
M137 34, M140 34 and M148 34. All remain within Ring 3’s 30–38 range.
Existing sentences and NIKL coverage remain intact; donor sentences reuse
the transferred words as earlier vocabulary.

**M67–M69 count correction (2026-09-30):** each pack now owns 40 distinct
non-particle checklist words. M67 gains eleven feeling/state words, M68
eleven gaze/gesture words and M69 fifteen belief/gathering words. All 37
are existing grade-C entries with stable IDs and full decode notes; no
garnish or sentence payload changes. Current donor counts: M111 31, M121 33, M124 30, M130 33, M131 33, M133 31, M135 32, M138 34, M143 30, M144 33, M145 34, M146 33, M147 33.
All remain within Ring 3’s 30–38 range; M124 and M143 have no further
capacity. Earlier count notes above are historical snapshots.

**M70–M72 count correction (2026-09-30):** each now registers 40 distinct non-particle words. Twelve change and motion verbs moved from M123, M139 and M148 to M70; thirteen conversational expressions moved from M122, M142 and M144 to M71; ten laboratory, equipment and computing words moved from M99, M101 and M103 to M72. All 35 retain stable IDs, full notes and NIKL coverage; sentence payloads and the Ring 2 contract are unchanged. Latest donor counts: M99 30, M101 30, M103 33, M122 30, M123 30, M139 33, M142 30, M144 30 and M148 30. Only M103 and M139 retain capacity in this donor set (three each).

**M73–M75 count correction (2026-09-30):** each now owns 40 distinct non-particle checklist words. Twenty-seven existing grade-C entries moved forward with stable IDs: seven modifiers to M73, twelve fused verbs to M74, and eight noun/하다 partners to M75. Latest donor counts: M125 32, M127 30, M128 31, M129 30, M136 33, M150 33, M152 33 and M155 34. All donors remain within 30–38; M127 and M129 have no remaining capacity. Full notes explain later standalone bases directly. Sentence payloads, NIKL coverage and the Ring 2 contract are preserved. Earlier count notes are historical snapshots.

### Ring 2 glue checklist (~40 patterns)

Quoting -다고/-라고/-냐고/-자고/-달라고 · indirect -는지 · **-는데/-(으)ㄴ데**
· -아/어지다 · -게 되다 · passive/causative 이/히/리/기(/우) · -게 하다 ·
-(으)ㄹ 것 같다 · -나/-(으)ㄴ가 보다 · -겠- (full nuances) · -(으)려고 (하다)
· -기로 하다 · -기 위해(서) · -(으)면서 · -자마자 · -는 동안 · -(으)ㄴ 지 ·
-아/어도 · -아/어야 · -아/어 놓다/두다 · -아/어 버리다 (formalized) · 처럼 ·
만큼 · 마다 · 씩 · (이)나 · 밖에 · 대로 · 께서 · -잖아요 · -거든요 · -죠 ·
word-builders -적/-스럽다/-답다. (-는데 is deliberately in Band 4's M33–M34
territory — it garnishes wherever it first fits naturally.)

### Pipeline (decided: slice script + hand-author)

`npm run ring2:plan` (scripts/ring2-plan.ts) validates
`reference/ring2-slices.tsv` — the word→module assignment ledger, filled in
per-module at authoring time. The script reports: assigned/shipped/remaining
counts per band, the unassigned B-gap pool by rank, and errors (word
assigned twice, word already taught, word not on the list). Authoring flow
per module = the Band 3 sweep flow: pick ~44 from the pool (script shows
candidates), dup-grep, author at trimmed depth, validate, ship, log. No
external APIs; 기초사전 stays a human reference only (CC BY-SA — never copy
its examples).

## 2c. Ring 3 — the advanced ring *(scoped with Nick 2026-09-19)*

**Target:** the ~2,500 remaining NIKL grade-C headwords (72% carry hanja;
1,476 nouns / 625 verbs / 164 adverbs / 156 adjectives / 27 dependent
nouns) + the advanced glue (~55 patterns, TOPIK II-high) that Ring 2 never
touched — a grep of every shipped md found only 듯이, 만하다 and 덕분에
mentioned, and only as word notes. The top of the C-list is the written
register (과정/현실/구조/가치/기업/선거…) and its own dependent nouns
(채/듯/바/셈/나름/마련) and grammar-verbs (인하다/비하다/불구하다/당하다)
ARE the glue, so Ring 3 opens with a grammar band the way Ring 2 did.
Module ids continue m85+.

### The contract (decided: Band 6 as-is)

Same pack contract as Band 6 — ~34 words (30–38 ok), 8 sentences, full
house-depth notes, garnish-free, 0–3 gap items, slim md — for both bands.
No new tooling: `verify-draft.py`, `lint_language.py`, `tools/`,
`merge-draft.py` and SHARED-BRIEF all apply unchanged. Band 7 modules
carry 3–5 glue parts each (the Band 4 shape); Band 8 packs carry none.

**Confirmed by Nick 2026-09-27:** the contract stands unchanged for every
remaining grade-C pack. It was scoped on 2026-08-10 as the Ring 2 trimmed
contract (§2b) and has governed M31 through M132 without a renegotiation;
the question of reopening it for the remaining packs was put to Nick and
answered *keep the format*. Do not vary the pack shape without a new
decision from him.

### Band 7 — the grammar engine III (M85–M96, ordered) — ✅ shipped in full 2026-09-20

Twelve ordered modules on the top ~400 C-words by rank (the essay and
newsroom core). Themes and glue are the working plan; exact slices are cut
at reserve time into `reference/ring3-slices.tsv`.

| # | Theme (word seeds) | New glue |
|---|---|---|
| M85 | The Written Voice — the prose adverbs and connectors (따라서 그리하여 더욱 다만 일단 달리 결코 실제로 과연 아울러 앞서 널리 아예 비로소 그야말로 참으로 워낙 문득 다소 대체로 대개 상당히 사실상 서서히) + prose pronouns 그녀/그이/자네 | -(으)며 · -(으)므로 · -(으)나 · -고서/-고도 |
| M86 | Cause & Grounds (원인 근거 탓 바탕 영향 작용 인하다 비하다 불구하다 비롯하다 대책 방안 여건 사정 형편 처지 실정 반응 요구) | -(으)로 인해 · 에 비해 · 에도 불구하고 · -는 바람에 · -(으)ㄴ 탓에/덕분에 |
| M87 | Seeming & Worth — the dependent nouns (듯 듯하다 만하다 셈 나름 마련 바 여기다 여겨지다 뜻하다 판단하다 평가 인식하다 의식 관점 시각 견해 논리 상식 의문 진실 진리) | -(으)ㄹ 듯하다/-듯이 · -(으)ㄹ 만하다 · -(으)ㄴ/는 셈이다 · -(으)ㄹ 법하다 · -기 마련이다 |
| M88 | The Retrospective — time lived through (겪다 거치다 깨닫다 살아오다 살아가다 이래 직후 시기 시점 초기 중세 흐름 과정 단계 전환 회복 위기 운명 인연 삶) | -던 · -더니 · -았/었더니 · -더라고요 · -던데 |
| M89 | Degree & Extent (수준 규모 범위 평균 단위 대형 대규모 상당하다 엄청나다 거대하다 위대하다 뛰어나다 못지않다 불과하다 드물다 흔하다 풍부하다 증가하다 줄어들다 균형) | -(으)ㄹ수록 · -(으)ㄹ 정도로/-(으)ㄹ 만큼 · -(으)ㄹ 뿐(만 아니라) · 조차/마저 · -(이)야말로 |
| M90 | State & Society (기업 선거 의원 국회 장관 정당 후보 위원 위원장 주민 집단 조직 기관 기구 민주주의 민주화 민간 법률 법원 판결 재판 규정 권리 통제 지배하다 시위 범죄 폭력) | -고자 · -에 따라 · -에 의해 · -(으)ㄴ 결과 |
| M91 | Process & Structure (과정 구조 형태 형식 방식 구성 구성하다 구성되다 형성 형성되다 기능 절차 틀 토대 핵심 초점 본질 근본 근본적 기본적 요소 체계 영역 부문 분야) | -(으)ㄴ/는 바 · -다시피 · -(으)ㄹ 겸 · -는 김에 · -느라고 |
| M92 | Existence & Matter (삶 생명 존재 존재하다 우주 인류 물질 물체 목숨 현실 현상 정신 육체 심장 호흡 대기 기후 자원 태아 출산 자녀 신경 감각) | -(으)ㄹ 따름이다 · -기는 하다 · -기는커녕 · -(으)ㄴ/는 데다가 · -(으)ㄴ 나머지 |
| M93 | The Analyst's Verbs (드러나다 지니다 갖추다 다루다 이끌다 파악하다 제시하다 지적하다 인정하다 분석 밝혀지다 살피다 지켜보다 알아보다 주장 비판 우려 전망 예상되다 강조) | -(으)ㄹ 테니까/-(으)ㄹ 텐데 · -(으)ㄹ걸요 · -길래 · -(으)ㄹ까 봐 · -(으)ㄹ 리가 없다 |
| M94 | Motion & Mishap — the native verb shelf (잇다 걸치다 대다 삼다 두르다 감추다 매달리다 무너지다 흩어지다 흔들리다 빠져나가다 퍼지다 넘기다 거두다 저지르다 때리다 치르다 익히다 들이다 덧붙이다 둘러싸다 외치다 비치다 비추다 띄다 빛나다 실리다 이러다 그러다 일어서다) | -(으)ㄴ 채 · -다가 · -다 보니/-다 보면 · -(으)ㄹ 뻔하다 · -고 말다 · -아/어 대다 · -기 일쑤다 |
| M95 | Concession & Choice (반면 갈등 경쟁 경쟁력 협력 대응 극복하다 거부하다 제외하다 통합 개선 개방 공개 참여 지원 투자 부담 아무런 온갖 어찌 도대체) | -더라도 · -(으)ㄹ지라도/-(으)ㄹ망정 · -든지 · 대신에/반면에 · -는 한 · -기만 하면 |
| M96 | Culture, Stage & Press (연극 극 희곡 신화 철학 문화재 감독 연기자 매체 보도 화제 기록 비극 소재 제작 출신 학자 지식인 필자 스승 제자 용어 미 신분 세계관 이데올로기) | -(으)ㄴ/는 만큼 (grounds) · -기보다는 (preferred account) · -다는 점에서 (respect/criterion); earlier owners indexed separately |

**Shipped ownership correction (2026-10-03):** 당하다-passives, originally
planned for M90, are taught in [M86 Part 2](src/content/modules/module-86.md#part-2--the-glue-four-verbs-in-preposition-like-frames),
as recorded in [M96's Band 7 glue index](src/content/modules/module-96.md#band-7-glue-index--earlier-owners).
M90 teaches the four glue parts listed above. This records the existing
lesson ownership only; it does not re-slice M86 or change the Band 7 contract.

### Band 8 — the long tail (M97–M155, order-free) — ✅ shipped in full 2026-09-30

Everything left after Band 7, sliced by frequency rank with root-flavored
grouping (S3's tables), exactly Band 6: garnish-free, no glue parts, notes
still required. Batches of 2–3 packs via the drafter pipeline. The
unranked proper nouns (고구려/금강산/대학로…, POS 고) were taught as
headwords in the final places pack, M155.

**Band 8 complete through M155 (2026-09-30):** M118 *Collection Day*, M119
*Verbs of Doing and Undoing*, M120 *The Native Nouns, and the Adverbs of
Manner*, M121 *Names on Forms and Stages*, M122 *Attempts, Stops and
Institutions*, M123 *Change, Return and Human Measure*, M124 *Routes, Resolve
and Weather*, M125 *Evidence, Venues and Motion*, M126 *Daily Measures
and Public Choices*, M127 *Broadcasts, Boundaries and Returns*, M128
*Keeping, Including and Preserving*, M129 *Recognition, Checks and New
Beginnings*, M130 *Waiting, Holding and Letting Go*, M131 *Change, Certainty
and Careful Work*, M132 *Public Measures and Private Hopes*, M133 *Time, Light and Crossed
Paths*, M134 *Portraits, Resolve and Helping Hands*, M135 *Rankings, Beginnings and Generations*, M136 *Signs, Rules and First Impressions*,
M137 *Renewal, Work and Fairness*, M138 *Routes, Measures and Responsibility*,
M139 *Plans, Materials and Changing Days*, M140 *Care, Access and Shared Lives*,
M141 *Applications, Memory and New Starts*, M142 *Costs, Conditions and Evening Routes*,
M143 *Night Work, Family and Small Things*, M144 *Applications, Places and Working Lives*, M145 *Exhibitions, Advice and Everyday Care*,
M146 *Fresh Starts, Welcome and Looking Back*, M147 *Shared Ground, Small Details and Change*,
M148 *Movement, Household and the Weather*, M149 *Care, Change and Days of Learning*,
M150 *Private Lives and Public Rituals*, M151 *Everyday Care and Shared Spaces*,
M152 *Repairs, Seasons and Working Lives*, M153 *Meals, Places and Family Connections*,
M154 *Family, Travel and Everyday Places*, and M155 *Learning, Food and Named Places*.
The packs keep the vocabulary-first shape with no new glue; M133–M154
each have eight aligned sentences and two gap cards after their sentence-count
correction (2026-10-03). M155 has eight aligned sentences and two gap cards
after its sentence-count correction (2026-09-30).
The final two packs originally closed the last 75 grade-C headwords, including the
proper-name tail. After the 2026-09-30 moves of 예습 to M44 and 클래식
to M51, M154 retains 37 checklist words and M155 retains 36; overall NIKL
coverage is unchanged.

**Ring 3 complete (2026-09-30):** Band 7 and Band 8 are closed. NIKL grade C
is **100.0% (2,655/2,655; 0 missing)**; grades A and B remain 100.0%.
`npm run ring3:plan` reports a clean ledger, 0 assigned-not-yet-shipped and
0 unassigned. Phase B can now be revisited under the separate decision in §7.

### Ring 3 glue checklist (~55 patterns)

-(으)며 · -(으)므로 · -(으)나 · -고서/-고도 · -(으)로 인해 · 에 비해 ·
에도 불구하고 · -는 바람에 · -느라고 · -(으)ㄴ 탓에/덕분에 · -(으)ㄴ 나머지
· -(으)ㄹ 듯하다/-듯이 · -(으)ㄹ 만하다 · -(으)ㄴ/는 셈이다 · -(으)ㄹ 법하다
· -기 마련이다 · -(으)ㄹ 리가 없다 · -던 · -더니 · -았/었더니 · -더라고요 ·
-던데 · -(으)ㄹ수록 · -(으)ㄹ 정도로 · -(으)ㄹ 만큼 · -(으)ㄹ 뿐(만 아니라)
· 조차 · 마저 · -(이)야말로 · -고자 · -에 따라 · -에 의해 · -(으)ㄴ 결과 ·
당하다 · -(으)ㄴ/는 바 · -다시피 · -(으)ㄹ 겸 · -는 김에 · -(으)ㄹ 따름이다
· -기는 하다 · -기는커녕 · -(으)ㄴ/는 데다가 · -(으)ㄹ 테니까/텐데 ·
-(으)ㄹ걸요 · -길래 · -(으)ㄹ까 봐 · -(으)ㄴ 채 · -다가 · -다 보니/-다 보면
· -(으)ㄹ 뻔하다 · -고 말다 · -아/어 대다 · -기 일쑤다 · -더라도 ·
-(으)ㄹ지라도/-(으)ㄹ망정 · -든지 · 대신에/반면에 · -는 한 · -기만 하면
· -(으)ㄴ/는 만큼 (grounds) · -기보다는 · -다는 점에서.

### Pipeline (unchanged, new ledger)

`npm run ring3:plan` (the same scripts/ring2-plan.ts with `--ring 3`)
validates `reference/ring3-slices.tsv` and reports the grade-C pool; grade
A/B rows are flagged as lower-ring debt. Flow per batch = Band 6's:
reserve slices + write `brief-mNN.md` (owners verified with `tools/lookup.py`
and `tools/iou.py`, quotes checked) → commit → parallel drafters → review
(`verify-draft.py`, `tools/quotes.py`) → `merge-draft.py` → index.ts →
validate → one commit per module → push → delete drafts.

## 2d. Mastery levels — every item stays in lessons until mastered *(owner 2026-12-14, BAD-854)*

Every word, phrase, sentence role and look-alike letter a lesson teaches has a
level. It keeps coming back in lessons ("carry-over") until it is mastered;
after that it comes back only as a refresher, through the normal due reviews
(BAD-840). Code: `src/lib/mastery.ts` (levels), `planExtras` and
`practiceNext` in `src/lib/lessons.ts` (budget). Tests: `tests/mastery.test.ts`,
`tests/mastery-sim.test.ts`.

**One data source.** Levels are computed from `drillResults` — the same rows
`src/lib/struggled.ts` (BAD-851/852) reads — plus the review card for items
taught before levels existed. Nothing extra is stored, so levels and struggled
cannot disagree.

### The levels

| Level | Name | Shown as |
| --- | --- | --- |
| 0 | Not started | nothing |
| 1 | New | 1 of 4 rising bars filled |
| 2 | Learning | 2 of 4 |
| 3 | Familiar | 3 of 4 |
| 4 | Strong | 4 of 4 |
| 5 | Mastered | a square seal with a tick, like a name stamp |

The indicator (`src/components/MasteryMeter.tsx`) is Daneo's own: the level
reads from how many bars are filled and from the seal's shape, and the name is
written beside it (or is the accessible name in tight rows), so it never relies
on colour. It shows on every exercise card, in the end-of-lesson "Levels" list
(with ↑/↓ for items that moved), and in each module's word and phrase list.

### What moves an item

- Each **local calendar day** on which the item is answered counts once. A day
  with only right answers moves it **up one level**; a day with any wrong answer
  moves it **down one, never below 1**. A miss slows an item; it never wipes it.
- So a level rises at most once a day, and **mastery takes at least five
  separate days** (seven through lessons alone, because of the rests below).
- A **word** must also be right in **two kinds of exercise** (recognise, recall,
  listen, type) before it reaches Mastered. Carried words are asked in the first
  type they have not been right in yet, so this happens on the way. Phrases,
  roles and letters have one exercise each, so one is enough.
- A **struggled** item (BAD-852) stops at Strong until it is proven (right on two
  later days). Struggled items are the slowest growers and keep their own,
  earlier slots in every lesson.
- A word's meaning and typing answers are one item.
- **Phrases** now log a drill result and get a phrase review card when built, so
  they have levels like words (BAD-852 noted they had none). The phrase card is
  kept off the Review screen; phrases come back as build steps in lessons.

### Carry-over and rests

An unmastered item rests after it was last practised before a lesson carries it
again: New and Learning come back the next day, Familiar after two days, Strong
after three. Lowest level first, then longest rested.

### The lesson budget

A new-word lesson keeps the **12 extra steps** it had before BAD-854, so it is no
longer than today's lessons. In order: up to **6 struggled**, then **3 due
reviews kept**, then up to **6 carried**, then more due reviews up to the BAD-840
quota.

When **24 or more** items are waiting (struggled, or carried and rested), the
next lesson is a **practice lesson**: no new words, **30 answered steps** (the
median lesson is 33) — up to 12 struggled, 6 due kept, then carry-over, then any
due left. At most **two practice lessons in a row**, then new words come anyway,
so a learner who keeps missing still moves on, more slowly. That is how "many
unmastered → fewer new words, not longer lessons" works.

**No duplicates.** Each item (a word counts once whatever the exercise) is
asked at most once per lesson outside its own retries: an item both carried and
due is asked once, and it counts as both.

### Existing learners

Nobody is reset. Rows from before levels carry no exercise type; for those, the
item's review card counts too: FSRS stability of **21 days or more = Mastered**,
**7 or more = at least Strong**. These "legacy" items are **not carried over** —
they keep coming back through due reviews as before — so the next lessons get no
flood of old words. Tested with an owner-like profile (10 days in, about 50 due).

### Two simulated weeks (`MASTERY_SIM_OUT=out.txt npx vitest run tests/mastery-sim.test.ts`)

| Learner | Steps per lesson (mean) | New words in 14 days | Unmastered on day 14 | Mastered on day 14 |
| --- | --- | --- | --- | --- |
| Good, 3 lessons/day | 33 (was 37) | 93 (was 166) | 86 (was 320) | 91 (was 3) |
| Average, 2/day | 37 (was 41) | 63 (was 115) | 71 (was 217) | 46 (was 3) |
| Struggling, 2/day | 41 (was 46) | 56 (was 115) | 67 (was 218) | 39 (was 2) |

Lessons get slightly shorter, new words keep coming (more slowly for a weaker
learner), and the unmastered pile levels off instead of growing every day.

## 3. Glue coverage checklist — Ring 1 (the beginner set)

Complete when the map above ships: all case/topic particles (은/는, 이/가,
을/를, 에, 에서, 도, 하고, (이)랑*, 와/과*, 의*, (으)로, 부터, 까지, 만*, 보다*
— *introduced inside Band 2 themes where natural); the noun copula
(이에요/예요/입니다 — landed in M4, an addition to the original map);
politeness registers
(해요체 ✅, 합니다체, 반말); tenses (present ✅, past ✅, future, progressive);
negation (안, 못, -지 마세요); desire/ability/obligation (-고 싶다, -(으)ㄹ 수
있다, -아/어야 되다); connectives & clause linkers (그리고, 그런데, 하지만,
그래서, -지만, -(으)니까, -아서, -(으)면, -(으)ㄹ 때); requests (-(으)세요,
-아/어 주세요, -(으)ㄹ까요?, -(으)ㅂ시다); irregulars (ㄷ ✅, ㅂ, 르 — 르 lands
in Band 2 where a 르-verb first appears); modifiers (-(으)ㄴ/-는) and the
nominalizer (-는 것). ≈ 90 patterns — TOPIK-I-level competency.

## 4. Per-module authoring contract

Every vocab module ships, in one session-sized unit:

1. **Words** — ~36–40 in `words.json` (`moduleId` set), all typeable
   Hangul. Particles are `pos: "particle"`: in Ring 1 they sit outside the
   checklist (markdown and gloss teach them); from Ring 2 on the module's
   `wordIds` lists them so a lesson teaches them. `validate:content` enforces
   both (BAD-863).
2. **Sentences** — 10–14 three-layer entries using only same-or-earlier
   vocab; at least one per new grammar point; dropped-subject `t: ""` where
   natural Korean drops it.
3. **Markdown** — module-N.md in the M1/M2 voice: intro → Part 1 concept →
   `::vocab::` → glue → `::sentences::` → practice 8 → what's-next.
4. **Recycling — blocks, never assemblies** *(Nick, 2026-08-02)* — each
   module reinforces its predecessor, but always in NOVEL surface forms, so
   recall is generative rather than recitation:
   - the markdown opens with a **Warm-up box**: 3 prompts buildable from
     the previous module's blocks — but combinations the learner has
     **never seen written**, proving transfer, not memory;
   - **≥3 sentences** carry the *previous* module's glue or signature vocab
     as their visible payload — again in fresh combinations;
   - **no sentence appears twice anywhere in the course** — enforced by the
     validator (`dup-sentence-text`). Phrase-level overlap between sentences
     is acceptable when the natural sentence wants it (Nick, 2026-08-09) —
     the more unique the better, but don't contort content to dodge a shared
     phrase. Fixed formulas (잘 먹겠습니다, 어서 오세요…) are exempt
     entirely: those are memorized verbatim by design;
   - practice keeps 1–2 cumulative items; vocab notes cross-reference
     decomposable earlier parts (the standing convention, now required).
   The FSRS queue handles item-level retention; this keeps the content
   itself spiraling — same machinery, never the same sentence.
5. **Gap items** — 2–5 where the theme genuinely produces literal/real gaps
   (don't force it).
6. **Confusables** — only if a truly new letter contrast appears (the set is
   essentially complete; expect ~zero).
7. **Registration** — modules.json (next `order`), content/index.ts markdown
   map.
8. **Green** — `validate:content`, full test suite, build;
   `npm run visual:pass -- <module ids>` green with the PNGs in `.visual-pass/`
   actually looked at; TASKS.md log entry. A failing run is not a pass.
   **`npm run build` is the only gate that typechecks** — `npm test` and
   `validate:content` both stay green through a type error, which is how a
   broken `tsc -b` shipped on 2026-10-05 and went unnoticed.
9. **Green on GitHub, not just on this box** — after pushing, confirm the
   Actions run for *your* commit concluded `success`
   (`gh run list --limit 3`). A local pass is not evidence about `main`: on
   2026-10-05 eleven consecutive pushes ran red for 3h10m because every
   engineer checked locally and nobody checked the pushed run. **If you push
   and leave, you have not finished.** If your commit broke it, fix it now;
   if you inherited a red `main`, say so on your ticket rather than pushing
   past it.

Interludes are the same minus words/sentences/gap items.

## 5. Sequencing rules

- A module may assume ALL earlier modules (the validator enforces the word
  half of this; the author enforces the glue half — don't use a pattern
  before its module).
- Band 1 order is load-bearing (grammar builds on grammar). Band 2 modules
  are deliberately independent — they can ship in any order after M10, so
  authoring sessions can follow interest.
- The slang appendix can ship anytime after M19 (it leans on 반말).
- *(BAD-842)* Lessons are buildable sets; words → phrases → sentences;
  numbers live only in N1/N2; informal forms live only in M19 and after.
  See §2a.
