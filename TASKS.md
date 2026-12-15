# TASKS.md — Daneo build checklist

> **Lesson rewards (2026-12-04):** XP appears in module headers and animated finish screens. Today links directly to the next unfinished lesson and shows a daily goal (20/50/100 XP, default 50). Completed lessons replay with listening and typing for a third star; best stars and XP survive backups.

> **Lesson path (2026-12-04):** Modules open to Lessons, with Guide and read-only Word list sections. Six-question checks replace manual word ticks. Existing fully learned lessons migrate to one star; review history is preserved.

> Companion to PROJECT.md. Check items off as completed; add discovered work under the matching phase with a date stamp. Append a session log entry at the bottom after each Claude Code session.

> **Where state lives (clarified 2026-09-26).** The per-module content record is
> **CURRICULUM.md** (§2 Ring 1 · §2b Ring 2 · §2c Ring 3) — it is the live tracker and it
> is current. This file holds the **app** checklist, the phase gates, discovered work, and
> the session log. Between 2026-08-24 and 2026-09-20 the content sections below fell behind
> the tree (the checklist stopped at M39, the session log at M66) while authoring ran to
> M117; the summary lines were brought back in line with the tree on 2026-09-26 rather than
> re-listing eighty modules that CURRICULUM.md already carries. **Verified coverage on
> 2026-09-30 (`npm run coverage:nikl`): grade A 100.0% · grade B 100.0% · grade C 100.0%
> (2,655/2,655; 0 missing) · overall 100.0% of 5,543 — 164 module files on `main`.**

> **App status (2026-10-05):** The first release excludes the AI translator, Ask Daneo and model controls at build time (`import.meta.env.DEV`), while Explore keeps saved discoveries and explains the absence. Phase B no longer waits for Phase D. Phase D remains available in development; ~~the production pin, real model download and packaged offline verification remain open~~ — **closed 2026-10-22: Nick stopped the engine programme, so there is no production pin, no model download and no packaged offline verification to do.** Phase D is not shipped and will not be unless he reopens it. The documentation closeout and component reactivation gates are in `reference/desktop-closeout.md`; release-one packaging is independent.

> **Training v2 (2026-10-05):** 250 independently reviewed training rows finalized (100 gap, 60 polite register, 45 gloss, 45 semantic), plus 40 separately frozen development rows. Manifest hashes and approval are committed with mechanical exclusion of all 96 reservations, v1 training and the other split. Two bounded QLoRA comparisons completed; LR 0.0001 / epoch 2 selected on development loss (0.2103), exported as Q8_0, and loaded successfully in the unchanged native worker with a schema-valid reply. Independent artifact review and independent sealed-set re-score passed provenance and confirmed the recorded v2 counts: base 2/10 and scaled fine-tune 3/10 against ≥9/10. Fine-tune register is 10/10 vs base 8/10 on v2; literal gap remains 3/10 for both, with 0/7 applicable fine-tune items passing. On the separate 60-item fresh set, literal gap is 1/15 for both and register is 6/15 vs 5/15, so target improvement did not generalize. v2 is spent; model pin remains null. See `reference/eval/v2-results.md`, `reference/eval/v2-independent-review.md`, `reference/training/development-v2-freeze.md` and `reference/training/v2-results.md`.

> **Engine verdict (2026-10-05):** option A — more training data on the proven pipeline — is **measured and declined**, so the training chain is closed with **no production pin**. Five candidate scores, nothing above 4/10 against ≥9/10; spent are prompting, a repaired prompt, code-extracted fields, a 27-row fine-tune and a 250-row fine-tune. The rubric is unchanged and a paid or cloud engine stays out of scope. **Nick answered on BAD-240: try a different model family (option C).** The licence precondition is settled without a decision from him — Mi:dm 2.0 Mini (KT, MIT, 2.3B, `LlamaForCausalLM`) and A.X 4.0 Light (SKT, Apache-2.0, 7B) are both Korean-specialised and commercially usable, so EXAONE and Kanana are held rather than needed, and selling Daneo stays possible. **Nick clarified on 2026-10-05 that the model's identity does not matter — free, local and small enough for a language app are the constraints** — which demotes A.X 4.0 Light (7B, ~4.7GB) to a fallback behind in-envelope candidates and does not revive a larger parameter class; see `PLAN-local-model.md` §*Clarification — 2026-10-05*. All 96 reserved rows are burned, so a new gate set is frozen before anything is scored and candidates are screened on a development split first. Chain: BAD-244 (new gate set, Chani) ∥ BAD-245 (family screen, Duncan) → BAD-246 (one gate run, Duncan, re-scored by Thufir) → **BAD-247 (verdict terminus, Bad Dong)**; BAD-213 and BAD-188 now wait on BAD-247. Release one is unaffected: it ships with AI off and is not re-cut. Full numbers and reasoning: `reference/eval/engine-decision.md` §*Option A measured and declined* and §*Nick's decision — 2026-10-05: option C*; candidate licences and sources: `reference/eval/engine-family-survey.md`. **That chain has since finished and declined — see *Engine verdict round two* below; no part of it is still live.**

> **Engine verdict round two (2026-10-05):** option C — a different model family — is **measured and declined**, so the option-C chain is closed with **no production pin**; `reference/model-pin.json` stays null and the reserved v3 gate is **unused**. That is **six declines, nothing above 4/10 against ≥9/10**: prompting, a repaired prompt, code-extracted fields, a 27-row fine-tune, a 250-row fine-tune and a second family. Mi:dm, Korean-native from KT, scored 0/30 on literal gap, so Korean specialisation did not buy the failing dimension, and both families invented a grammatical rule on 15 of 30 items. Neither local GGUF is pinnable anyway — the scored filenames do not exist at the publisher URLs. **Option E, pretraining our own model, is answered and declined**: 240,331 authored Hangul syllables against a ≥1-trillion-token floor (`reference/eval/from-scratch-feasibility.md`). The decisive pattern is **delegation**: every dimension Daneo computes in code or holds as reviewed data passes (romanization 30/30, particles 23–25/30), every dimension given to a model fails (literal gap 0–3/30) — and the reviewed answers for the failing one already exist here (420 `gap.json` entries with `lit`/`real`/`note`, 1,439 glossed sentences, 5,615 taught words). **Option D is therefore a deterministic engine** (`lindera` plus corpus lookup) that cannot invent a rule and needs no download, with coverage as its cost. **That card was withdrawn later the same day and no replacement is posted yet**: an audit of our own supervision (`reference/training/audit-gap-supervision.mjs`, `5305ded`) found that only **10 of the 317 rows** either fine-tune trained on or was selected against pair a multi-chunk gloss with a non-empty `literal_gap`, so the option set was offering Nick no training option on a premise that did not hold. BAD-247 is now **blocked by BAD-249**, which diagnoses that confound on the development split only. The first replay result narrows it rather than confirming it: the v2 artifact emits a non-empty gap on **9 of 10** development inputs but matches the target on **0 of 10**, so the failing dimension is *explanation quality*, not field emission — the same invented-rule profile the family screen measured. The four options left — larger parameter class, deterministic engine, the held non-commercial families if Daneo will never be sold, or stopping — are unchanged, and the recommendation is still **D or stopping, not a seventh rung**. The rubric is unedited and a paid or cloud engine stays out of scope. BAD-213 and BAD-188 remain blocked on BAD-247. Full numbers: `reference/eval/engine-decision.md` §*Option C measured and declined*. **BAD-249 has since finished and the supervision argument is measured and declined — see *Engine verdict round three* below; the replacement card is now with Nick and no part of the training chain is still live.**

> **Engine verdict round three (2026-10-22):** the supervision confound was real, the repair worked, and **the retrained model got worse on the failing dimension** — so the mechanism argument is spent and the replacement card is with Nick. The rebuilt dataset carries the required gloss-plus-gap pair on **160 of 406** rows (80 per direction, zero single-chunk gap rows) against 10 of 317 before; `node reference/training/audit-gap-supervision.mjs reference/training/dataset-paired.json` re-derives it. Trained on that supervision, on the incumbent base, with the original prompt by hash and a predeclared loss-only selection, correct literal-gap explanations fell **2/10 → 0/10** on the same ten preserved development inputs; non-empty gaps fell 9/10 → 1/10 while gloss shape rose 1/10 → 8/10, so the artifact traded one dimension for the other and never carried both. The single non-empty explanation is wrong. Independent review on BAD-260 confirmed the counts, the selection and the stop. **That is seven declines, nothing above 4/10 against an unchanged ≥9/10 bar**, and the failing dimension has now failed on prompting, on scale, on Korean specialisation and on correct supervision. The four options are unchanged — deterministic engine, larger parameter class, the held non-commercial families if Daneo will never be sold, or stopping — and the recommendation is **D or stopping**. The v3 gate was never opened and is confirmed unspent: `check-independent-freeze.py` exits 0 over all 136 reservations and all 406 rebuilt rows avoid every one. `reference/model-pin.json` stays null, the rubric is unedited, no paid or cloud engine is reopened, and release one is not re-cut. BAD-213 and BAD-188 stay blocked on BAD-247 pending Nick's answer. Full numbers: `reference/eval/engine-decision.md` §*The corrected supervision is measured and declined* and `reference/training/evidence/paired-development-comparison.md`. **Nick has since answered and the programme is stopped — see *Engine programme closed* below; no option listed in this entry is live.**

> **Engine programme closed (2026-10-22, Nick's decision — supersedes every engine entry above):** asked to choose between a deterministic in-code engine, a larger parameter class, the held non-commercial families and stopping, Nick answered *"we can just forget about the AI features. it would be nice to have but is apparently difficult to get working."* **The Phase D engine programme is stopped, not paused.** Seven measured rungs — prompting, a repaired prompt, code-extracted fields, a 27-row fine-tune, a 250-row fine-tune, a second Korean-native model family and corrected paired supervision — never scored above **4/10** against an unchanged **≥9/10** bar. **No candidate, screen, fine-tune, gate run or model pin follows, and the deterministic engine is *not* started** — it was the recommendation and it was not chosen; reviving it takes Nick naming it, not an agent's reading of the file. `reference/model-pin.json` stays `{"pin": null}`, `reference/eval/v0-rubric.md` is unedited, the sealed gate set `reference/eval/v3-translation-set.json` was never opened and survives unspent, and **no paid or cloud engine is reopened** — stopping the local engine is not an argument for a hosted one. Nothing is deleted: the training data, harness, native worker and every numbered result stay committed as the evidence. **Release one is not re-cut** — it already ships with the AI translator, Ask Daneo and model controls excluded at build time, and re-enabling them in a production build needs an owner decision that does not exist. BAD-213 (the real end-to-end download) and BAD-188 (idle unload and storage controls) are **cancelled**, since both exist only to serve a pin that will not be written. Verdict of record: `reference/eval/engine-decision.md` §*Nick's decision — 2026-10-22: stop*; `PLAN-local-model.md` carries the same closure at its head.

> **Family screen (2026-10-05):** Mi:dm 2.0 Mini and A.X 4.0 Light were converted from verified publisher weights and screened on 30 development items with the pinned CPU runtime. Both score 0/30 fully correct; literal-gap passes are 0/30 and 3/30, polite-register passes 22/30 and 25/30. Shortlist **none**. The approved template change now validates the contract without a vendor-prefix allowlist; no crate bump, gate access, training or model-pin change. Results: `reference/eval/v3-screen-results.md`. BAD-246 takes the no-candidate branch: no gate inference or paired control, v3 remains unused; disposition in `reference/eval/v3-results.md`. BAD-247 owns the next verdict.

> **v3 evaluation freeze (2026-10-05):** Ten new reserved gate rows (four literal-gap probes) and thirty separate development rows are pinned to one corpus commit with SHA-256 manifests. The exclusion preflight validates all 136 reservations and existing training data with zero intersections. No inference was run for this freeze; candidate screening uses development only. **A later run read the freeze document's reserved per-item descriptions into its context; that was ruled not to spend the gate** — the sealed JSON stayed closed, nothing was screened or trained afterwards, and no other committed file carries that text. The ruling and the three rules it sets (a subprocess may read the sealed sets, a context may not; the exposed context does not author the rebuild; `build-dataset.mjs` still excludes only 96 of 136 reservations in process) are in `reference/eval/v3-freeze.md` §*Custodian ruling*.

> **Phase B closeout (2026-10-20):** bundles, version alignment, Linux first-run acceptance, release preparation and the clean-profile AppImage module/drill/review closeout are complete. Module 1 passed 17/17 and retained 37/37 learned words after restart. **Since then (BAD-268):** RPM passed checks 1–7 on Nobara 43 with CI build `75f79d7` (2026-10-25); macOS Apple Silicon passed checks 1–7 on `06f0a54` with first launch fixed from `84968f0` (2026-11-11); Windows x64 ran on the Windows 11 test VM with CI build `0a99594` (2026-11-14), where check 5's clipboard paste failed and checks 4 and 6 were not verified. A targeted rerun on replacement artifact run `43588180242` (`5007a815`) passed checks 1–7: checks 4–6 passed on the earlier targeted run; the Confusables check advanced one answered question to the next prompt with `0 of 1 correct`, and Explore showed the AI-absence notice with no visible tutor route or model controls. None of these is the hash-pinned 0.1.0 bytes — see `reference/releases/0.1.0/README.md` §*Owner platform verification*. Publication is separate. See the Phase B checklist and dated closeout log.

## Phase A.0 — Scaffold
- [x] `npm create vite@latest` (react-ts), add Tailwind, Zustand, Dexie, Vitest, zod
- [x] Theme tokens from PROJECT.md §2 palette (Tailwind config) + font loading (Noto Sans KR / Noto Serif KR / Nanum Pen Script, OS fallbacks)
- [x] App shell + routing: **Learn / Drill / Explore** + Review entry point (stub)
- [x] `/src/types.ts` per PROJECT.md §4
- [x] Content pipeline: typed JSON in `/src/content/` + markdown modules in `/src/content/modules/`
- [x] `npm run validate:content` script (word-gating + chunk-alignment checks, §6.1)
- [x] Port Module 1 content → `words.json`, `sentences.json`, `module-1.md`
- [x] Port Hangul history → `module-hangul-history.md`
- [x] Dexie schema: `knownWords`, `drillResults`, `srsCards`, `savedTranslations`
- [x] Known-word gating: module vocab checklist → unlocks sentences/drill content

## Phase A.1 — Port the four drills *(a fifth, the typing drill, shipped alongside — see Discovered work)*
- [x] Shared `DrillSession` component (item source, answer handler, results logging, missed-items strip)
- [x] Confusables drill (flashcard + quiz; same-group distractors — test §6.2)
- [x] Cross-font reader (legend, per-letter notes, whole-word comparison)
- [x] Sentence anatomy (3-layer tap-to-trace study mode + arrange mode)
- [x] Literal-vs-real (browse by category + guess-the-meaning quiz)
- [x] Unified "Review these" area (union of missed items across drills)

## Phase A.2 — Spaced repetition
- [x] ~~SM-2~~ **FSRS** scheduler over `SrsCard` (+ tests §6.4) — `ts-fsrs`, per Nick's 2026-08-01 note; chosen 2026-08-02
- [x] Daily Review queue mixing due items across drill kinds (`/review/session` — one pass, all kinds)
- [x] Wrong answers enter SRS at shortened interval (wrong → `Again` → due within minutes)

## Phase A.3 — Translator + audio
- [x] `/server` proxy (Hono): `.env` key, `/api/translate`, zod-validated JSON contract (§3)
- [x] Explore UI port from `korean-curiosity-translator.jsx`
- [x] Save-to-deck (auto-file into Gap deck when `literal_gap` non-empty)
- [x] Audio v1: `speechSynthesis` ko-KR play buttons on words/sentences *(pulled forward — shipped in Session 1 with the A.0/A.1 build)*
- [x] Cross-font difficulty toggle on drills + per-face accuracy stat ("Mixed fonts" chip on confusables + gap quiz)

## Phase A.4 — Module 2 content
- [x] Author Module 2 (numbers, time, past tense, 도/에서/하고) in content format — 32 words + 3 particles, 12 sentences, module-2.md
- [x] Validator proves gating across modules (real-m2 test cases added to content.validate.test.ts)
- [x] New confusable/gap items introduced by Module 2 vocab (cf_i ㅣ for the 일/이 pair; 4 gap items: 도, 에/에서, 하고, 잘 지냈어요?)

## Content — Ring 1 (map + contract in CURRICULUM.md)
- [x] Curriculum map: rings to full fluency, Ring 1 module skeleton M3–M26, authoring contract *(2026-08-02)*
- [x] M3 Food, Eating, and Saying No (안/못, -고 싶어요) — 38 words, 14 sentences, 3 gap items *(2026-08-02)*
- [x] M4 People, Family & Being Polite (copula, 합니다체, -(으)시-, 반말 preview) — 39 words, 14 sentences, 3 gap items *(2026-08-02)*
- [x] Interlude: Spacing & Punctuation (띄어쓰기 rules, punctuation customs, 1896/1933 history) *(2026-08-02)*
- [x] M5 Counting Things & Telling Time (native numbers, counters, 시/분, 몇) — 36 words, 14 sentences, 3 gap items *(2026-08-02)*
- [x] M6 Places, Positions & Finding Your Way (position nouns, 여기/거기/저기/어디, (으)로, 부터/까지) — 38 words, 14 sentences, 3 gap items *(2026-08-02)*
- [x] M7 Describing Things & Feelings (그리고/그런데/하지만/그래서, -지만, colors) — 40 words, 14 sentences, 3 gap items *(2026-08-02)*
- [x] M8 Routines & the Future (-(으)ㄹ 거예요, -고 있어요, frequency ladder) — 39 words, 14 sentences, 3 gap items *(2026-08-02)*
- [x] Interlude: Sound Changes (batchim 7-sound rule, 연음, nasalization, ㅎ tricks, tensing) *(2026-08-02)*
- [x] M9 Requests, Offers & Shopping (주세요 machine, -(으)세요, -(으)ㄹ까요/-(으)ㅂ시다, 백/천/만 money) — 38 words, 14 sentences, 3 gap items *(2026-08-02)*
- [x] M10 Can, Must & Because (-(으)ㄹ 수 있다/없다, -아/어야 돼요, -아/어서 vs -(으)니까, question-word kit) — 36 words, 14 sentences, 3 gap items *(2026-08-02)* — **Band 1 complete**
- [x] M11 Weather & the Four Seasons (ㅂ-irregular formalized, degree ladder 아주/너무, weather-comes) — 38 words, 14 sentences, 3 gap items *(2026-08-02)* — Band 2 opens
- [x] M12 Getting Around (-(으)러 가다, transit system, taxi register) — 38 words, 14 sentences, 3 gap items *(2026-08-02)* — first module under the recycling contract
- [x] M13 Home & Rooms (-기 전에 / -(으)ㄴ 후에, the decodable-compound home, irregular-family check-in) — 39 words, 14 sentences, 3 gap items *(2026-08-09)*
- [x] M14 Body & Health (-지 마세요, homograph festival, ㅅ-irregular 낫다 opens the last family) — 38 words, 14 sentences, 3 gap items *(2026-08-09)*
- [x] M15 School & Studying (-기 시작하다, the school ladder, 학원/수능 culture, right-and-wrong verbs) — 38 words, 14 sentences, 3 gap items *(2026-08-09)*
- [x] M16 Work & the Office (-아/어 보다, the 근-family workday, 이거/그거/저거 pointing trio, 눈치) — 38 words, 14 sentences, 3 gap items *(2026-08-09)*
- [x] M17 Hobbies & Sports (-는 것 nominalizer, 잘하다/못하다, the -구/-방/-치 suffix economies) — 38 words, 14 sentences, 3 gap items *(2026-08-09)*
- [x] M18 Restaurants & Ordering (meal formulas w/ -겠-/-었- minimal pair, cooking-verb menu decoding, 혼밥/이모 culture) — 38 words, 14 sentences, 3 gap items *(2026-08-09)*
- [x] M19 Friends & Casual Speech (반말 in full — completes Nick's register idea; all 14 sentences in 반말; 친구=same-age, 정, 썸) — 38 words, 14 sentences, 3 gap items *(2026-08-09)*
- [x] M20 Phones, Internet & Messages (-(으)면 + its compositions, digital verbs as recycled physical metaphors, 카톡/읽씹/인증샷) — 38 words, 14 sentences, 3 gap items *(2026-08-09)*
- [x] M21 Clothes & Shopping II (-아/어 보이다, the wear-verb taxonomy table, -복/-화/-걸이 suffixes, 옷이 날개다) — 38 words, 14 sentences, 3 gap items *(2026-08-09)*
- [x] M22 City & Nature (더/보다-particle/제일 — Band 2's last BIG glue; homograph-radar finale; 한강/꽃구경/우물-안-개구리) — 38 words, 14 sentences, 3 gap items *(2026-08-09)*
- [x] M23 Travel & Asking the Way (-(으)면 돼요 as M20's hinge + 되다, the asking-the-way kit, 쪽 direction-maker, 지내다 surfaces from 잘 지냈어요) — 37 words, 14 sentences, 3 gap items *(2026-08-09)*
- [x] M24 Opinions & Modifiers (-(으)ㄴ/-는 the turn-around badge — adjectives, whole clauses as relative clauses, the kind-of words 어떤/이런/그런/저런, 그런데/그래서 paternity tests) — 38 words, 14 sentences, 3 gap items *(2026-08-10)*
- [x] M25 Dates & Life Events (년/월/일 date machine + -(으)ㄹ 때 — the third badge lands; 명절 culture, 미역국/돌잡이/백일 gap items, 새해 복 많이 받으세요 decoded) — 38 words, 14 sentences, 3 gap items *(2026-08-10)*
- [x] M26 Korea & Culture capstone (-네요 the noticing ending; sentences deliberately mine every band; 세종대왕이 한글을 만들었어요 finally sayable; final sentence 한국어 공부는 이제 시작이네요) — 38 words, 14 sentences, 3 gap items *(2026-08-10)* — **Ring 1 module skeleton complete: M1–M26 + 3 interludes all shipped**
- [x] Appendix S1 — Slang and Texting (order 36, "Last refreshed: August 2026"): 27 items — the texting-jamo alphabet ㅋㅋ/ㅎㅎ/ㅇㅇ/ㄱㅅ/ㅠㅠ as typeable word entries, the three slang machines framing everything (준말 first-syllabling: 갑분싸/불금/밀당/소확행; Konglish+준말 in series: 인싸/아싸/케바케/워라밸/멘붕; compound welds: 꿀잼/심쿵/갓생), classics 헐/짱/완전/찐/아아/최애/덕후/꼰대/갑질; 8 반말/texting sentences (그 얘기 진짜 웃겨 ㅋㅋㅋ → 올해는 갓생을 살 거야); 5 gap items incl. the self-aware 별다줄 and the 갑/을 power system; register warnings + the living-refresh loop (Explore discoveries feed the deck). LearnPage gains appendix labels (s-prefixed ids → "AppendIX S1", outside Module/Reading numbering) *(2026-08-10)*
- [x] Import NIKL 5,965 list as reference data (`reference/nikl-5965.tsv`, KOGL Type 1, provenance in reference/README.md) + `npm run coverage:nikl` report — **65.7% of grade A** (587/894 distinct headwords), 243 B + 55 C along the way, 105 Daneo words beyond the list; 307 grade-A gaps listed by frequency *(2026-08-10)*
- [x] Sweep planned as **Band 3 (M27–M30)** in CURRICULUM.md §2 — data-driven from the A-gap list + an HTSK survey that confirmed the glue debts (들, 만, (이)랑/와·과, 에게/한테/께, -지 않다, 동안, the 그렇다 family, 때문에) *(2026-08-10)*
- [x] M27 The World and Its People (countries as hanja poems, compass 동서남북, spouses/street titles/공공 buildings; glue: 에게/한테/께 paying M8's IOU + optional-plural 들 + the 어느-나라 kit) — 40 words + 4 particles, 14 sentences, 3 gap items *(2026-08-10)*
- [x] M28 In and Out, Up and Down (the [action]+가다/오다 compound machine as a table — 들어가다/나오다/올라가다/다녀오다/가져오다…; hands verbs 들다/내다/가지다/잡다/넣다/놓다/팔다/안다/묻다/잃다 + the 나다 eruption party; 속/밑/가운데/끝/잠/낮/동안; glue **-지 않다** completing the negation shelf, incl. the deliberate M3 echo 저는 고기를 먹지 않아요; gap items 잠이 안 와요 / 학교 다녀오겠습니다 / 눈에 넣어도 안 아프다) — 38 words, 14 sentences, 3 gap items *(2026-08-10)* — **A-coverage 65.7% → 74.4%**
- [x] M29 The 그렇다 Machine and the Little Words (그렇다 manufacturing 그럼/그러니까/그렇지만/그러나 + the 그런데/그래서 origin story; 때문에; bare 이/그/저 at last — 그 as Korean's 'the', rank 9; 모든/여러/아무/다른; the formal degree ladder 매우/가장/함께/잠시; interjections 아/그래/아니/아이고; 나쁘다 twenty-nine modules late; gap items 아이고's four jobs / 아무거나 / 그러게요) — 38 words, 14 sentences, 3 gap items *(2026-08-10)*
- [x] M30 Counting II and the Household (native tens 서른–아흔 for ages 30+, ordinals 첫째/둘째/셋째 as birth-order job titles, units 미터/퍼센트/달러/개월 + flat-counter 장, the bathroom shelf 칫솔/치약/비누/수건/휴지, fruit basket, 닭 [닥]/돼지, the last Konglish batch; glue **만**-only + **(이)랑/와·과** completing the and-with register trio; gap items 사이다-vs-고구마 / 닭살 커플 / 그림의 떡; closes on 단어를 천 개 알아요 — now an understatement) — 38 words + 5 particles, 14 sentences, 3 gap items *(2026-08-10)* — **Band 3 complete: A-coverage 65.7% → 82.7%** (739/894 distinct headwords; remaining gaps are pattern-artifacts for the allowlist + a dated tail)
- [x] Coverage allowlist: `reference/nikl-taught-as.tsv` (139 curated entries, each naming its teaching home — pattern 55 / note 32 / hada-noun 24 / interlude 12 / glue 9 / formula 4 / proper 3) + three-bucket coverage:nikl report with hygiene warnings (stale/unknown entries) — **grade A now 98.2% accounted for, 16 genuinely missing** (interjections 어/예, 자동차, 잡지, 양복, 목욕/세수, 실례(하다), 잡수시다… — the honest tail, mostly S1/Ring-2 fodder) *(2026-08-10)*
- [x] Interlude: 준말 — Korean Shrinks (order 34, Reading 4): the one-off footnotes (좀/거/뭐/그럼/얘기/요즘/오랜만/아줌마/맘/갖다) assembled into the frequency-pressure system, the pronoun+particle fusion table (난/전/내/제 — M17's 제 was a 준말 all along — 이게/그건/그걸/뭘), the inflate-it reading habit, and the ㅋㅋ/ㅇㅇ hand-off to S1 *(2026-08-10)*
- [x] Interlude: Konglish — the Adaptation Machine (order 35, Reading 5): the sound converter (F→ㅍ, V→ㅂ, Z→ㅈ, TH→ㅅ, 으-cushions), the clip machine (셀카/에어컨/아파트/알바 — German via two borrowings), made-in-Korea English (핸드폰/원피스/스킨십/아이쇼핑), the false-friends table (미팅/컨닝/샤프/비닐/핸들/헬스 joining 사이다/서비스), and the long-haul immigrants (빵's Portuguese passport) *(2026-08-10)*
- [x] Decide Ring 2 module format (leaner than the M3–M26 contract; pipeline-assisted per CURRICULUM.md §1) — the **trimmed contract** was scoped with Nick on 2026-08-10, written into CURRICULUM.md §2b, and reused as-is by Ring 3 §2c. **Nick confirmed on 2026-09-27 that the contract stands unchanged for the ~35–37 grade-C packs still to come** — no renegotiation, keep authoring to the shipped shape *(2026-08-10, confirmed 2026-09-27)*

- [x] Appendix S2 — The Written Register (order 37): the stiff connectives 및/또는/즉/그러므로/등 as recognition vocabulary, the sign-decoding kit (금지/주의/사용/비상구/고장/영업/공사 + door verbs 밀다/당기다), the ○○ 중 busy-sign machine (word + gap item), the 하오체 ghost register (미시오/당기시오 gap item; -지 마시오 as sign-costume -지 마세요), and headline grammar (김치, 세계로 가다); 6 sentences transcribed from doors/shutters/front pages incl. -지 않다 in 합니다체 — the register map complete: 합니다체/해요체/반말/texting/written *(2026-08-10)*
- [x] Appendix S3 — Hanja, the Cheat Code (order 38, wordless reading): the ~60 stealth-taught Sino roots lined up in decoder tables (people/places/time/doing/qualities, each row citing owned words), the reveal that the homograph radar was hanja-collision detection all along (화 話/火, 문 文/門, 미 美/未, 남 南/男, 교 校/敎), the guess-before-lookup method (수학/대학생/음식점), and the Ring 2 pitch: grade-B vocabulary is two-root compounds of this page *(2026-08-10)* — **the Ring 1 shelf is fully shipped: 30 modules + 5 readings + 3 appendices**

## Content — Ring 2 (scoped with Nick 2026-08-10; map + trimmed contract in CURRICULUM.md §2b)
- [x] Scope decisions (Nick, 2026-08-10, one question at a time): **trimmed depth** (~44 words w/ full notes, 8 sentences, slim md, 0–3 gaps — module tests still work) · **three bands** (Band 4 grammar engine II M31–M39 ordered; Band 5 themes II ~20 order-free; Band 6 long-tail packs ~10) · **slice-script + hand-author pipeline** (no external APIs; 기초사전 reference-only per CC BY-SA)
- [x] Tooling: `npm run ring2:plan` (scripts/ring2-plan.ts) + `reference/ring2-slices.tsv` assignment ledger — validates collisions/grade/staleness, reports per-module progress + the unassigned pool by rank (1,730 words at kickoff; 259 grade-B already taught) *(2026-08-10)*
- [x] M31 Korea on the Map — **Band 4 opens; first module under the trimmed contract.** The map as a reading exercise: provinces as two-city welds (강원도 = 강릉+원주… with the 전라도 라/나 spelling catch), -주 the old-town stamp vs -도 the province stamp (+ 제주도's two hats 道/島), the three 경s radar (京 capital / 慶 celebration / 景 경치). Frame 대한민국/북한/수도/통일; cities 인천/대구(대프리카)/대전/광주/울산/경주; Seoul shelf 남산/종로/동대문/덕수궁/시청; mountains 한라산/설악산/백두산 (anthem + 백-radar); abstract map 국가/지역/방향/위치/주변/부근/국내/해외/전국/국제/동양/서양; world shelf 아시아/유럽/아프리카 + five capital–country pairs (도쿄–일본 via 동경's capital-경…). Glue **마다** — 43 words + 1 particle, 8 sentences (마다 ×2), 3 gap items (말은 제주로 사람은 서울로 / 서울 공화국 / 팔도) *(2026-08-12)* — grade-B taught 259 → 297; 인천/경주/설악산 promoted from taught-as allowlist to real words
- [x] M32 Society & the News — **the quoting machine -다고/-라고 하다**, taught as M19's payoff (the plain form was the quote-machine's fuel all along): full conjugation table (-ㄴ/는다고, adj bare -다고, -았/었다고, future -(으)ㄹ 거라고 via M25's 거예요 X-ray, noun -(이)라고), reporting-verb swaps (해요/말했어요/들었어요), the naming job (X을 Y라고 해요) and the meta-question 이거는 한국어로 뭐라고 해요?. Vocabulary = the B-list's abstract core: news shelf 사회(회사 flip!)/경제/정치/정부/대통령/국민/교육/방송/광고/프로그램, people 인간/여성/남성/민족/자기/당신, 전쟁/평화, abstract core 경우/정도/방법/결과/내용/의미/관계/변화/환경/연구/부분/대부분/점/글/가지/이상/최근/결국, frame verbs 대하다/위하다/통하다/따르다(에 따르면) + 나타나다/느끼다, adverb kit 특히/이미/역시/없이; register-ladder-for-nouns concept (여자→여성, 뜻→의미, 요즘→최근). 46 words, 8 sentences, 3 gap items (뭐라고요? / -대요 hearsay / 국민 여동생) *(2026-08-12)* — grade-B taught 297 → 342; also fixed M31's 통일 note (統 unite, not 通 through)
- [x] M33 Saying & Asking II — **the rest of the quote gearbox**: -냐고 (rides M10's question kit unchanged), -자고 (M19's -자 + 고 — suggestions travel in 반말 even inside polite reports), -(으)라고 commands as garnish, and -아/어 달라고 with the 주다→달라 suppletive disguise (주라고 vs 달라고 — the give/receive axis tracking who benefits inside the quote); plus the quiet machine **-는지** (fold a question into a sentence: 뭐 하는지 궁금해요; -(으)ㄴ지/-인지/-았는지 variants) feeding 궁금하다/모르다/알다. Three word-factories formalized up front: -게 manner-maker (이렇게/그렇게/저렇게 completing M29's geometry at adverb altitude), the -히 factory (조용히/솔직히 joining 특히), the -ㅁ nominalizer (웃음 joining 잠/꿈/느낌). 40 words: question kit 예 (three jobs: yes/example/예의 — pays a missing-16 debt, 어 allowlisted via its note)/성함/제목/인터뷰, speech-act shelf 부탁/표현/문장/회화/칭찬/정보/속담, 상대방/안부 (安否 peace-or-not — 안녕's circle closes), abstract 만약 (ten-thousand-if!)/경험/기회 (machine-meeting)/목적, verbs 결정하다/선택하다/정하다/알아듣다/여쭈다 (humble ladder rung 3)/사과하다 (apple radar)/거절하다/실례하다 (missing-16 paid, 실례 allowlisted)/전하다 (fifth 전), discourse 그만/어쨌든, 미소/소개 (자기소개!)/순서/상황/태도/사투리. 8 sentences (all four gears + the learner macros 못 알아들었어요 and 실례지만 성함이 어떻게 되세요?); gap items 잘 부탁드립니다 / 아 다르고 어 다르다 (the confusables-drill proverb) / 빈말 *(2026-08-12)* — grade-B taught 342 → 374; **grade A 98.2% → 98.7%, genuinely missing 16 → 12**
- [x] M34 Thoughts & Seemings — **the hedging machine, taught as pure assembly**: [badge] + 것 + 같다 (M24/M25 badges, M17's 것, M24's 같다 — the five-row time table incl. bare-noun 꿈 같아요 with 마치 as simile-announcer) framed as politeness-not-doubt (맛있어요 files a verdict; 맛있는 것 같아요 files an impression), and **-나 보다 / -(으)ㄴ가 보다** as evidence-inference (것 같다 = hunch, -나 보다 = deduction with a clue you can point at) — 보다's SIXTH career, counted in the md. 40 words: mind shelf 기억 (기억이 나요 — memories erupt)/이해 (이해가 안 돼요 frame)/고민/정신 (fourth 정!)/느낌·믿음 (-ㅁ factory)/희망/기대 (기대돼요)/예상/판단/의심/아이디어, seeming nouns 모습/표정 (表情 — 정 showing on the surface)/모양/상태, inner-life verbs 상상하다/결심하다 (tie-the-heart!)/후회하다/바라다 (바래 spelling scandal)/원하다 (nouns-only vs -고 싶다)/고르다 (native pick vs M33's Sino 선택하다, 르-family)/긴장하다, certainty kit 확실하다/당연하다/분명하다, emotion-II shelf 기쁘다 (the missing basic! joy ladder 기쁘다/즐겁다/행복하다)/외롭다 (outside-외 turned inward)/부끄럽다/답답하다 (the untranslatable chest-tightness)/우울하다/아쉽다/짜증 (나다-family's crankiest), maybe-adverbs 어쩌면/왠지 (왜+M33's -인지!)/마치/괜히/일부러/차라리 + beyond-list 헷갈리다 (the confusables drill's own verb). 8 sentences incl. the shoes-at-the-door deduction (문 앞에 신발이 많아요. 손님이 왔나 봐요); gap items 정신이 없어요 / 월요병 / 꿈도 꾸지 마 *(2026-08-12)* — grade-B taught 374 → 406 (**20.4% — the B-list crosses one-fifth**)
- [x] M35 Becoming — **되다 properly introduced at last** ([noun]이/가 되다 — the become-job under M10's 안 돼요 and M23's -(으)면 돼요 all along; the comfort formula 다 잘 될 거야 decoded), then the two change machines: **-아/어지다** on adjectives (춥다→추워져요; sold as a set with 점점; M36-passive flag planted) and **-게 되다** (M33's -게 + 되다; three registers — gradual arrival 좋아하게 됐어요, the modest announcement 일하게 됐어요 with humility grammaticalized, set-phrase 알게 됐어요). 40 words: life stages 어린이 (promoted from allowlist — 방정환 dignity coinage)/청소년 (green-years!)/자라다/늙다 (aging is a VERB), body meter 찌다 (the flesh gains, not you)/빠지다 (weight/water/love — one falling verb)/다이어트/몸무게 (decodable: 몸+무겁다's 무게), habit pair 습관/버릇 (Sino/native, gap-deck proverb), success shelf 성공하다/실패하다 (the 失-family: 실수/실례/실패!)/발전하다/포기하다/계속하다/이루다+이루어지다 (the do/happen pair with the glue welded in — 2002's 꿈은 이루어진다 decoded), change verbs 늘다/줄다/얻다/남다 (남-radar completes)/붙다 (exam-pass!)/바뀌다 (바꾸다's happen-twin — M36 trailer)/사라지다/달라지다/흐르다, raise pair 키우다/기르다, time shelf 과거/현재 (tense trio complete with M25's 미래)/세월/예전/새로/새롭다 (새-family complete), 성적/식물 (植≠食 radar!)/오래되다 (things get old, people 늙다), pace adverbs 점점/마침내/드디어. 8 sentences (점점 추워져요, 실력이 늘었어요 — objectively true by m35, the modest job announcement, 의사가 됐어요, 드디어 꿈이 이루어졌어요, the 살 쪘어요→다이어트 two-liner, 세월이 참 빨라요); gap items 세 살 버릇 여든까지 간다 / 사랑에 빠지다 / 개천에서 용 난다 *(2026-08-12)* — grade-B taught 406 → 442 (22.2%)
- [x] M36 Done-To — **the passive party**: 이/히/리/기 taught as a closed guest list (membership, not conjugation — that's why it's a vocabulary module), with the three rules (subject flips; agent wears 한테, weather wears 에; blame dissolves) and the masks-off decode session — 길이 막혀요 was 막다+히, 걸리다 was 걸다+리 hang-caught, M21's -아/어 보이다 was 보이다 all along, M35's 바뀌다 = 바꾸다+이. The other two happen-machines rounded up: -아/어지다-on-verbs (깨지다/켜지다/꺼지다) and 되다-verbs for the 하다-family (긴장돼요/기대돼요 were this since M34). 40 words: the party 보이다 (the highest-ranked untaught B word, rank 93)/들리다/열리다 (doors + events-held)/닫히다 (pronounced 다치다 — perfect homophone of M14's get-hurt, the sound reading's finest exhibit)/잡히다/팔리다/놓이다/쓰이다/끊기다, the bite pair 물다+물리다 (beyond-list, because July doesn't care), the -지다 wing 망가지다 (broken beyond visible cracks, contrasted with 깨지다)/떨어지다 (fall/fail/run-out — 붙다's doom-twin lands)/넘어지다/깨지다/켜지다/꺼지다 (with the 꺼져! register landmine flagged)/풀리다 (stress/anger/weather/problems all untie), parents 깨다 (break/wake)/풀다/막다/넘다 (선을 넘다!), the accident shelf 사고/사건/도둑 (who ENTERS — 들다)/유리/전기 (the electric-전 root alone at last)/모기/상처 (wounds are received — 받다)/다행/운/행운/도움 (-ㅁ factory)/안전하다 (peace-安 + all-全), happen-verbs 젖다/마르다 (dry/skinny/thirsty — 목이 말라요)/상하다 (fridge and heart share a verb)/터지다/피하다/밀리다 (일이 밀렸어요). 8 all-passive sentences (창문에서 남산이 보여요, the 한테-agent pair 도둑/모기, the resilience couplet 시험에 떨어졌어요-하지만-포기하지-않을-거예요); gap items 마음이 놓여요 (relief = putting the heart down) / 바람맞았어요 (stood up = hit by wind, with the 바람 피우다 warning) / 불행 중 다행 (+ the 불- prefix machine) *(2026-08-12)* — grade-B taught 442 → 473 (23.7%)
- [x] M37 Making-Do — **the mirror party**: causatives 이/히/리/기/우(/추) as membership-not-rules, taught through the caretaking theme (causatives are the grammar of taking care); the three-machine glue (suffix party / -게 하다 for walk-ins / **[noun]을 시키다** — M3's order-food verb unmasked: ordering was always its whole job), the 한테-both-directions note (M36's culprit vs M37's beneficiary), adjective causatives as volume knobs (높이다/낮추다, 늘리다/줄이다), double agents (보이다 show/be-seen — 보여 주세요 since M9!), and more masks off (키우다 = 크다+이우, 세우다 = 서다+이우 — parking is making the car stand, 끓이다 = 끓다+이). 40 words: the party 먹이다/죽이다 (죽인다! slang)/붙이다 (부치다 homophone)/높이다/살리다/알리다 (M33's deferred seat filled — 도착하면 알려 주세요)/울리다 (tears + ringtones)/돌리다 (세탁기를 돌려요!)+돌다/늘리다/줄이다/맡기다+맡다 (duties AND smells)/남기다 (메시지를 남겨 주세요)/숨다+숨기다/깨우다/재우다/태우다 (rides + burnt rice)/비우다+채우다+비다/맞추다 (the tuning verb)/낮추다 (incl. 말을 낮추다 register job)/끓다/앉히다/입히다, the caretaking world 인형/유치원 (-원 institutions bracket childhood)/죽 (sick-day culture)/심부름/목욕+세수 (**two more missing-12 debts paid** — 세수 = wash-HANDS hanja meaning face, drifted)/세탁소/주차장/용돈 (full circle: kids get it, grown kids give it back at 명절)/장난감+장난/화분 (fourth 화!)/예절 (예의 the principle, 예절 the curriculum). 8 sentences (아기한테 밥을 먹였어요, the 시키다 unmasking 심부름을 시켰어요, 주말마다 세탁기를 돌려요 recycling M31's 마다); gap items 마음을 비우다 / 사람 살려! / 손이 많이 가다 *(2026-08-12)* — **grade-B taught 473 → 502 (25.2% — a quarter of the B-list); grade A → 98.9%, genuinely missing 12 → 10**
- [x] M38 While & As Soon As — **three clocks, no overlap**: -(으)면서 (one body multitasking — ㄷ-irregular holds: 들으면서; the PSA corollary 운전하면서 전화하지 마세요), -자마자 (zero-gap, no tense inside, subjects may differ — 경기가 끝나자마자 비가 왔어요), -는 동안 as pure assembly (M24 badge + M28's 동안; bare nouns skip the badge — 방학 동안). Part 1 concept: **Korean slices "now" thinner** — the six-word rack 방금/아까/이따가/금방/곧/나중에 with 아까·이따가's midnight curfew, plus the 매-family assembled (매일/매주/매년 = Sino 每 vs M31's native 마다). 39 words: clock nouns 동시/순간/새벽 (starts at midnight — 새벽 두 시!)/종일/평소 (평화's 平 — peace and ordinary share a hanja)/일상/한참/요새 (새 = worn-down 사이!)/당시/늦잠 (beyond-list, decodable 늦다+잠)/기간/세기/걸음 (-ㅁ factory, ㄹ fingerprint)/아르바이트 (German→Japan→Korea long-haul + 알바 준말)/신호 (신호등 m12 decoded)/도로 (道+路 — both roots owned)/순식간, the adverb rack 방금/금방 (the 사회/회사 flip, timekeeping edition)/아까/이따가/미리/늘 (항상's native twin)/자꾸/어느새/주로/훨씬 (the comparison turbo)/매년/가만히/여전히 (아직 waits, 여전히 stopped waiting)/얼른 (the hurry with food attached), verbs 뜨다 (eyes/sun/float + 요즘 뜨는 slang)/서두르다/미루다 (미리's evil twin, one vowel apart)/밤새다/지나가다/급하다 (성격이 급해요 — the 빨리빨리 temperament)/때때로/이르다. 8 sentences (음악을 들으면서 공부해요, the global confession 눈을 뜨자마자 핸드폰을 봐요, the 늦잠→지각 chain); gap items 하루아침에 / 눈코 뜰 새 없다 (third 새!) / 코리안 타임 (the punctuality myth Korea retired) *(2026-08-12)* — grade-B taught 502 → 535 (26.8%)
- [x] M39 Even If, Only If — **Band 4 complete.** The fine print in three clauses: **-아/어도** (concede and proceed — with 아무리 as its announcer, 그래도 decoded as 그렇다+아/어도, and the permission frame -아/어도 돼요 completing a nine-band arc: 안 돼요 M10 / -(으)면 돼요 M23 / -아/어도 돼요 now), **-아/어야** (the gatekeeper — with the retro-decode Band 1 waited 29 modules for: M10's -아/어야 돼요 was only-if + 되다 all along, the obligation machine X-rayed), and **밖에 + negative** (M6's 밖 as a particle of scarcity that demands its negative bodyguard — vs M30's 만: 만 states, 밖에 laments; polarity kin 절대/전혀 flagged). 38 words: concession core 그래도/아무리, the endurance trio 참다/견디다/버티다 (clench/withstand/refuse-to-fall), 최선 (최선을 다하다)+최악 (최-ladder complete), conditions & limits 조건/무조건 (무- empties, 불- negates)/규칙/법 (방법·문법's root alone)/예외 (예+외 decodable!)/기준/한계/이하 (이상's floor)/책임/대신, the possibility panel 가능하다/불가능하다/충분하다/부족하다/완벽하다 (complete-jade!)/심하다/만족하다/상관없다 (the concession soul-word), polarity adverbs 절대/전혀/반드시 (꼭's formal twin)/제발 (courtesy vs desperation split)/오히려 (top-400 in a C-grade disguise), effort shelf 노력/고생/용기/자신감 (-감 factory)/의지/핑계/장점+단점 (long-point/short-point). 8 sentences ending on the learner's credo (한국어는 어려워요. 그래도 재미있어요!) and 최선을 다했으니까 후회는 없어요; the md closes with the Band 4 engine inventory (report, hedge, transform, suffer, cause, time, concede). Gap items 어쩔 수 없어요 / 노력은 배신하지 않는다 / 하늘의 별 따기 *(2026-08-12)* — grade-B taught 535 → 563 (28.2%) — **Band 4 (M31–M39) fully shipped: nine modules, 348 words, the intermediate grammar engine complete**
- [x] **Band 5 — themes II** (M40–M66, the concrete tail a register deeper) per CURRICULUM.md §2b — shipped; the batch-of-three drafter pipeline (reserve slices → brief → parallel drafters → `verify-draft.py` / `tools/quotes.py` review → `merge-draft.py`) was established and hardened here *(2026-08-12 → 2026-08-29)*
- [x] **Band 6 — the long-tail packs** (M67–M83) per CURRICULUM.md §2b — shipped; `reference/ring2-slices.tsv` fully assigned, **the grade-B list closed at 100%** *(→ 2026-09-19)*
- [x] **M84 Loose Ends — Ring 2 closed.** 54 modules (M31–M84), NIKL grade B **100.0% of 1,994** and grade A **100.0% of 894** *(2026-09-19)*

## Content — Ring 3 (scoped with Nick 2026-09-19; map + contract in CURRICULUM.md §2c)
- [x] Scope + tooling: Ring 3 targets the ~2,655 grade-C headwords plus the ~55 advanced glue patterns Ring 2 never touched; contract = **Band 6's pack shape as-is** (~34 words, 8 sentences, full-depth notes, garnish-free, 0–3 gaps, slim md); `npm run ring3:plan` over `reference/ring3-slices.tsv`, no new tooling *(2026-09-19)*
- [x] **Band 7 — the grammar engine III (M85–M96, ordered)** — shipped in full: the essay/newsroom core, 3–5 glue parts per module, the advanced glue checklist worked down *(2026-09-19 → 2026-09-20)*
- [x] **Band 8 — the long tail (M97–M155, order-free)** — shipped in full. M154 Family, Travel and Everyday Places and M155 Learning, Food and Named Places closed the final 75 headwords, including the proper-noun tail. Grade C **100.0% (2,655/2,655; 0 missing)**. *(2026-09-20 → 2026-09-30)*
- [x] Ring 3 closeout: the unranked proper nouns (고구려/금강산/대학로…, POS 고) are headwords in M155’s places shelf. **Ring 3 complete 2026-09-30.**

## Content hygiene
- [x] 2026-09-26 · Dropped stale **전** and **한** taught-as rows after M117 promoted them to headwords. M5 still teaches 오전 and the counter form 한; M13 still teaches 전에. M117 teaches 전(全) and 한(限), with notes distinguishing the older senses. `coverage:nikl` now runs without a WARN; the three-bucket totals are unchanged.

- [x] 2026-09-27 · Dropped stale **인사** taught-as row after M118 promoted 人事/人士 to a headword; M19 still teaches the greeting via 인사하다. `coverage:nikl` has no stale-allowlist WARN.

## Content review — one independent pass over the shipped corpus (Nick, 2026-09-30)

Asked at the Ring 3 close which work came next — Phase B, Phase D, or an independent content
review — Nick answered **the content review first**. 164 modules and 5,567 checklist words are on
`main`, and only M121–M126 and M136–M138 were ever independently reviewed; every other batch entry
below ends "Next: independent content review" against no ticket. The automated gates prove word
gating, alignment, duplicate text, language hygiene and rendering — none of them reads a gloss for
truth. Six passes of roughly equal size, run one at a time, after a charter fixes the rubric.

- [x] Charter — rubric, reading depth, severity classes, sources of truth, finding protocol; piloted on m1 and m155 *(2026-09-30)*
- [x] Pass 1 of 6 · M1–M25 (28 modules, 943 words, 348 sentences) *(2026-10-03)*
- [x] Pass 2 of 6 · M26–M48 (28 modules, 943 words, 228 sentences) *(2026-10-03)*
- [x] Pass 3 of 6 · M49–M75 (28 modules, 902 words, 223 sentences) *(2026-10-03)*
- [x] Pass 4 of 6 · M76–M104 (29 modules, 947 words, 232 sentences) *(2026-10-03)*
- [x] Pass 5 of 6 · M105–M130 (26 modules, 929 words, 208 sentences) *(2026-10-03)*
- [x] Pass 6 of 6 · M131–M155 (25 modules, 903 words, 246 sentences) *(2026-10-04)*

**The review programme is complete (2026-10-04).** All six passes reported, every one of them
`fail` with findings — the automated gates had never read a gloss for truth, and the passes found
what they were commissioned to find. The corrections were filed as one child per finding and
carried out by Chani and Duncan — **66 correction tickets**, the largest classes being
**wrong parts of speech against `reference/nikl-5965.tsv`** (M89, M99–M103, M105–M130, M131–M151 —
over a hundred word records relabelled, and three POS values added to the content schema),
**unsupported gender in English layers** (M76–M130, M155), **Ring 2 packs under the word minimum**
(M36–M48, M49–M75, M84), **pack-shape breaches** (warm-up boxes and practice sections in M130–M155,
contrary to §2b item 2), **ten-sentence packs where §2c requires eight** (M133–M155) and a tail of
individual false claims (M9 일만 원, M25 Chuseok, M60 진하다, M73 -히, M80 bag and paper-cup rules,
M85 과연, M87, M154 flight times, S4 question endings). The last correction landed in `129daca`.
Every entry in the batch log below that ends *"Next: independent content review"* has now had one.

**The order after the review (Nick, 2026-09-30):** *"once the review is complete, we should work on
the local in-app AI agent, and then the shareable feature."* Content review → **Phase D** →
**Phase B**. This reverses the old §7 rule that put Phase D behind Phase B; Phase D now goes first.
That order is superseded by the 2026-10-05 decision: **Phase B is the live release path with AI off**, while training continues separately.

## Phase D — Local AI (CLOSED 2026-10-22; implemented, measured, never shipped; PLAN-local-model.md)

> **⚠ Closed by owner decision, 2026-10-22, after seven measured declines.** Nick stopped the
> model-based engine programme — *"we can just forget about the AI features"* — and then named
> **option D, the deterministic in-code engine**, as the replacement. **Nothing in this section is
> open work.** No candidate, screen, training run, download or pin follows from it;
> `reference/model-pin.json` is permanently `{"pin": null}`. The runtime, harness, training data and
> every numbered result stay committed as the evidence for the decision, off in production builds and
> available in development. The live translator work is **Phase E**, below. Decision and reasoning:
> [`reference/eval/engine-decision.md`](reference/eval/engine-decision.md) §*Nick's decision —
> 2026-10-22: build the translator in code*.

> **Owner constraint, Nick, 2026-10-04:** *"I do not want a paid model to be the one used in
> Daneo. I want a free, local model such as qwen to be the one used so that it's free to use the
> app as a whole. we can train the model on daneo specific things or whatever is needed to make it
> the best possible model for the app."* The local model is **the engine, not an option**. The
> cloud adapter is a developer comparison tool: off by default, never a fallback, excluded from any
> build handed to another person, and its pin is **not** to be upgraded. **Auto / automatic cloud
> fallback is cancelled.** A Daneo-specific fine-tune is **authorized** and costs nothing — the
> build host has an RTX 5090 with 32 GB VRAM, which holds a 4B QLoRA run comfortably. See
> `PLAN-local-model.md` §*Owner constraint* and PROJECT.md §3.

- [x] Refresh local-model design and model selection (2026-10-03): `PLAN-local-model.md` audits the old decisions, selects Qwen3.5-4B / Qwen3.5-2B Lite candidate, and defines a measured desktop v0 gate. The later owner constraint cancels the upgrade: the developer-only proxy stays at `claude-sonnet-4-6`.
- [x] Freeze the v0 translation evaluation inputs (2026-10-04): `reference/eval/v0-translation-set.json` records ten held-out corpus items, five per direction, with their corpus commit and owning modules; `reference/eval/v0-rubric.md` defines the proposed language gate. This is an evaluation fixture only; app behavior is unchanged.
- [x] Prove native compatibility (2026-10-04): `src-tauri/examples/verified_completion.rs` pins and hash-verifies Qwen3.5-4B, loads with `llama-cpp-2 =0.1.158`, and completes with thinking disabled through the embedded template. CPU smoke gate passed; command integration follows below.
- [x] Add native request lifecycle (2026-10-04): callable translation/cancel/state commands, serialized blocking worker, request-scoped token-count progress, typed errors, shared prompt and zod-validated frontend adapter. Native cancel → greeting success exercised; independent review pending.
- [x] Connect Explore controls to the local adapter (2026-10-04): Local is the first-run and reload default, Cloud appears only in development, and there is no automatic fallback. Loading, generating, cancel, missing-model, typed error, and browser desktop-required states render in Explore; final results still use the shared zod contract and existing save-to-deck path.
- [x] Execute the v0 acceptance baseline (2026-10-04): `reference/eval/v0-results.md` retains 31 real offline Tauri requests, raw replies, scored verdicts and lifecycle demonstrations. Runtime gates pass on the measured host (warm p95 18.922 s; cancel acknowledgment 1 ms); language qualification fails (9/10 schema, 8/10 direction, 0/10 fully correct). Acceptance recording is opt-in developer tooling; default app behavior is unchanged.
- [x] Repair shared translator prompt and explicit direction request (2026-10-04): Explore's Local adapter derives direction from Hangul script and passes it through the Tauri command; the native worker and developer comparison proxy insert the same requested direction into the shared JSON prompt and return it in the result. This **changes the IPC and app result contract**: `translate_local` now requires `direction`; role enum remains closed and unchanged. The separate six-item development fixture guided prompt selection, then the ten-item frozen native pass scored 1/10 fully correct in `reference/eval/v0-prompt-repair-results.md`. Language qualification remains open.
- [x] Add manifest-driven model download infrastructure (2026-10-04): production pin stays unset and incomplete pins refuse before IO; native download/cancel/cache commands and a typed frontend adapter expose bytes, total and rate. Verified temporary-to-cache publication, stale-partial recovery, corrupt-cache rejection, free-space checks and typed failures use platform app data. This changes the desktop command surface; storage UI and selected-model loader integration remain later slices. Fixture transport tests require no model selection. Dependencies: `reqwest`/Rustls for streamed HTTPS, `tokio` for cancellable IO, `fs2` for disk space and process locks; contract in `reference/downloader/README.md`.
- [x] Add idle memory unload and local-model settings controls (2026-10-04): the native runtime retains the verified model between requests, unloads it after a selectable 1/5/15-minute quiet period, and reloads on the next request. Settings shows cache location, selected artifact, verified hash, disk use and local lifecycle, with download, cancel and delete. Delete returns the cache to absent; a fixture test proves re-download. This changes desktop behavior and its settings surface. The production pin is still unset, so installed-model controls remain unavailable until artifact qualification selects a pin; the developer-provisioned file is not deleted by settings. No cloud or Auto control was added.
- [x] Prepare pure Romanization and noun-particle functions in shared TypeScript (2026-10-04): the revised corpus audit is 1,350/1,439 raw and 1,431/1,439 after terminal punctuation normalization, with eight residual rows in `reference/eval/romanization-audit.md`. The reviewed corpus was not edited; its inconsistent conventions need adjudication before claiming exactness.
- [x] Wire deterministic fields into Local and developer comparison results after the owner selected this lever (2026-10-04). The shorter prompt omits romanization; both adapters compute it and noun-particle roles before rendering or saving. A six-item native development run measured warm p95 of 17,680.2 ms versus 21,838.8 ms on the earlier first candidate; this is not a desktop p95. The full per-dimension verdict is in `reference/eval/deterministic-dev-after.md`. Desktop QA later found the split gloss particle defect recorded below; matched desktop latency remains unmeasured.
- [x] Align a standalone gloss particle chip with its preceding noun in the Korean reply (2026-10-04). Desktop QA found `한국어를` with an incorrect `을` chip; the shared postprocessor now selects the attested `를` surface form. QA must recheck the rendered chip. The completed desktop timing observations are upper bounds, not a matched before/after p95.
- [x] Add adapter contract parity and degradation coverage (2026-10-04): 35 tests exercise the real Local and developer comparison adapters with substituted IPC/HTTP boundaries. Both validate a closed error-code union; malformed cloud error messages can no longer reach React. The absent-model alert links to Settings. Shared translation/deck fields stay unchanged; no automatic fallback is introduced. Render tests verify alerts and the route, not native desktop interaction.
- [x] Add Ask Daneo tutor surface and read-only learner context (2026-10-04): `/tutor` reads known words, due cards, misses and module-test progress; native requests share local inference and cancellation. Generated Korean is removed from model prose (and Korean-only replies are rejected); cited curriculum sentences are gated against the known set before display. No Dexie schema or write path changed. The browser screen and browser-limit state were inspected in headless Chromium. Packaged desktop answer and cancellation still need verification; headless/native probes and simulated transport screenshots do not establish that result.
> **2026-10-05 — no engine qualified, and Nick chose to ship without one.** Four candidates have
> been measured against the unchanged `reference/eval/v0-rubric.md` and all four declined: 0/10,
> 1/10, 2/10, and (after an independent re-score) a prompted base and a 27-row Q8_0 fine-tune both
> at **4/10** against a **≥9/10** bar, the fine-tune with one meaning reversal. On fresh items the
> literal-gap field is correct **1/15** for both engines. `reference/model-pin.json` stays null.
> Asked to choose, Nick chose **"ship Daneo now with the AI off, train the model again at the same
> time."** So: **the first release ships with the translator and the tutor off, enforced in code**,
> **Phase B no longer waits for Phase D**, and the engine programme continues on a much larger
> Daneo-specific dataset scored **once** against the then-sealed
> `reference/eval/v2-translation-set.json`. Every measured number and all six options considered:
> [`reference/eval/engine-decision.md`](reference/eval/engine-decision.md).
>
> **Updated the same day: that retraining ran, and it declined too.** The sealed v2 set was opened
> once for a prompted base at **2/10** and a 250-row Q8_0 fine-tune at **3/10**, confirmed by
> independent re-score. **Five candidate scores, nothing above 4/10.** Training fixed five of six
> dimensions and left literal gap dead (fine-tune 0/7 applicable items; 1/15 for both engines on
> sixty fresh items). v2 is now spent. The pin is still null and the rubric is still unchanged.
>
> **Nick answered on BAD-240: try a different model family (option C).** Two Korean-specialised
> families are commercially licensed — **Mi:dm 2.0 Mini** (KT, MIT, 2.3B, `LlamaForCausalLM`) and
> **A.X 4.0 Light** (SKT, Apache-2.0, 7B) — so the licence precondition needed nothing from him and
> selling Daneo stays possible; EXAONE and Kanana are held, not rejected. All 96 reserved rows are
> burned, so **a new gate set is frozen before anything is scored** and candidates are screened on a
> development split first. Chain: **BAD-244 ∥ BAD-245 → BAD-246 → BAD-247** (terminus). See
> `engine-decision.md` §*Option A measured and declined* and §*Nick's decision — 2026-10-05: option
> C*, and `engine-family-survey.md` for the candidate licences.

- [x] Exclude AI from the production frontend: translator, tutor route/navigation and model settings are DEV-gated, with release regression tests and an absence notice. Native code remains. Packaged release verification remains in Phase B.
- [x] Qualify the local engine on a retrained artifact — **done, and it declined** (2026-10-05): 250 reviewed rows weighted toward literal gap and polite register, QLoRA on the 5090, Q8_0 export loaded in the shipping worker, scored **once** against the sealed v2 set with iteration confined to a separate development split. Base **2/10**, fine-tune **3/10** against ≥9/10, agreed on re-score. No paid fallback was used and the language threshold was not relaxed. v2 is spent; a further rung needs a newly reserved set.

- [x] Close the Phase D documentation inventory: README, PROJECT, TASKS, PLAN-local-model, engine decision and desktop closeout agree that the implementation is retained but no AI ships in release one; `reference/eval/README.md` points to the current gate ownership.
- [ ] Phase B release chain (BAD-234 → BAD-204 → BAD-205): build/install the AI-off artifact; BAD-204 proves clean-machine offline operation and no paid-model access. This is independent of model selection.
- [x] Engine verdict on the retrained artifact (BAD-240) — **closed 2026-10-05, Case B**: it declined, no pin was written, and Nick chose **a different model family**. BAD-240 is done; the engine question now lives on the option-C chain below.
- [ ] Option C — a different model family (BAD-244 ∥ BAD-245 → BAD-246 → **BAD-247**): freeze a new reserved gate set and development split (all 96 prior reservations are burned), screen Mi:dm 2.0 Mini then A.X 4.0 Light on the development split, take at most one candidate through a single gate run with an independent re-score, then **write the pin or return the last options to Nick on BAD-247**. A screen that shortlists nothing skips the gate run and lands on BAD-247. Enabling AI additionally needs packaged Explore/tutor offline verification; the production pin and real verified download remain separate gates.

**Outside desktop integration:** v1 training and export completed, but its candidate declined (`reference/training/v1-results.md`, `reference/eval/engine-decision.md`); scaled training is separate work. Mobile v3 requires a separate owner decision and device evidence; Phase C remains out of scope.

## Phase B — Sharing = desktop installers (live release path; 2026-10-05)

> **Nick's choice, 2026-10-04:** asked which builds to ship now that a hosted paid proxy is off the
> table, he chose **desktop installers for Linux, Windows and macOS** — and did **not** choose the
> AI-less web build or a phone app. Phase B is therefore a **packaging and release** phase with
> **no server, no accounts, no sync and no hosting bill, ever**. Mobile v3 stays closed; see
> `PLAN-local-model.md` §*What Nick chose*.
>
> **2026-10-05: Phase B no longer waits for Phase D.** No engine qualified, and Nick chose to ship
> with the AI features off while training continues in parallel. The installer carries no weights
> and the release needs no model pin, so this is the live work.

- [ ] ~~Deploy static build + proxy; simple auth; per-user state sync~~ — **dead, not deferred.** That design hosted the paid Claude proxy and put Nick's API key in front of other people's usage, which the free-and-local constraint forbids. There is nothing to deploy.
- [x] Cross-platform bundle targets: `appimage`, `rpm`, `nsis`, `dmg`; `.github/workflows/test.yml` produces all four installers. Accepted source `15a8766`, successful CI `38158221011`; runtime verdicts are separate.
- [x] Align the version: all manifests use `0.1.0`; `npm run check:version` verifies agreement.
- [x] Prove the AI-off free-to-use first run on Linux: fresh profile, no API key, account, proxy or model download; shipped feature checks offline and production cloud-adapter exclusion verified. Ubuntu 22.04/glibc 2.35 ordinary AppImage launch passed. Windows/macOS runtime, Korean speech, GPU acceleration and RPM installation remain unverified; see the 2026-10-11 acceptance log below.
- [x] Stage release artifacts, SHA-256 manifest and unsigned-installer instructions: `reference/releases/0.1.0/`. All four hashes rechecked 2026-10-11. Tagging/publication is a separate action; no signing purchase is implied.
- [x] Complete a module, drill and review session from the exact staged installer in a clean profile (2026-10-20): Ubuntu 24.04.5/Xvfb, Module 1 37/37 words and 17/17 test, confusables correct-answer feedback, nine-item review completed, restart persistence confirmed. Explore explains AI absence; tutor/model controls are absent. Six documents reviewed; CURRICULUM §4 unchanged. Windows/macOS and RPM installation remain unverified; Nick must run the matching installers on real Windows x64 / Apple Silicon / RPM hosts to change those verdicts. See the dated release notes and session log.
- [x] **Owner platform verification — Windows x64, Apple Silicon macOS, RPM.** CI-build runtime verdicts are recorded in [`reference/releases/0.1.0/README.md`](reference/releases/0.1.0/README.md) §*Owner platform verification*. **macOS recorded 2026-11-12** from CI builds, not the 0.1.0 DMG: checks 1–7 pass on Apple Silicon; first launch fixed from `84968f0` (BAD-384); Korean speech and GPU unverified. **RPM recorded 2026-11-12** from CI build `75f79d7` on Nobara 43 (Fedora 44 base): checks 1–7 pass, Korean speech plays, real-GPU rendering with no fallback seen; not a pristine first-run profile. **Windows x64 targeted rerun recorded 2026-11-14** from CI artifact run `43588180242` (`5007a815`) on the Windows 11 test VM: checks 4–6 pass (Review correct meaning offered and selected; Module 1 retake 17/17, 100%; 37/37 and 100% persisted after relaunch). Checks 3 and 7 recorded on the same artifact in `0502df7` (BAD-426): the Confusables drill advanced an answered question to the next prompt, and Explore showed the AI-absence notice with no tutor route or model controls — **checks 1–7 pass**. Korean voice was not checked on this rerun; GPU is unverified and SmartScreen was not exercised. This is not the hash-pinned 0.1.0 installer. Publication remains separate.
- [ ] Tag and publish. Not approved; **no tag exists and `gh release list` is empty.** Tagging, releasing and signing each ask every time.

## Phase E — the translator, built in code (no AI model; Nick, 2026-10-22)

> **Nick's decision, 2026-10-22:** *"Build the translator in code, with no AI model."* That is
> **option D** in [`reference/eval/engine-decision.md`](reference/eval/engine-decision.md), and his
> naming it is the condition that section set for starting it. **No model, no download, no network.**
> The translator is segmentation, lookup and assembly over material this repository already holds and
> has already reviewed six times: 5,615 taught words, 1,439 sentences with aligned `en`/`ko`/`gloss`
> chunks, 420 `lit`/`real`/`note` gap entries, plus `romanize()` and `particlesIn()`, which measured
> 30/30 and 23–25/30 while every model-owned dimension failed. Its honest cost is **coverage**:
> excellent inside the taught vocabulary, and outside it the translator must say *"that is outside the
> course"* and must never synthesize a grammatical or cultural claim.
>
> **Two problems named up front, so no slice rediscovers them.** The frozen v0/v1/v2/v3 gate sets are
> all **corpus sentences**, and the corpus is this engine's own lookup table — scoring a lookup engine
> on them measures nothing, so a new set of **novel recombinations** plus a deliberate out-of-course
> refusal class is authored first. And **conjugation, not segmentation, is the risk**: `words.json`
> stores dictionary forms (`마시다`) while the corpus uses polite forms (`마셔요`), with irregulars
> recorded only as human prose in each entry's `notes`. That is measured before any app code is
> written.
>
> **`reference/eval/v0-rubric.md` is unedited and still governs.** The sealed
> `reference/eval/v3-translation-set.json` stays sealed; spending it is Nick's call, not an
> engineer's. Release 0.1.0 is **not re-cut** — the in-code translator lands in a later version.

- [x] Feasibility and architecture measured (2026-10-22): [report](reference/eval/deterministic-engine-feasibility.md) and `node reference/eval/measure-segmentation.mjs`. A exact word IDs 407/1,439 (28.28%); B 410/1,439 (28.49%); chunk boundaries 277/1,439 (19.25%) for both eojeol adapters. **NO-GO for novel-input translation; recommend A narrowed to corpus lookup + refusal.** Later engine slices require a scope decision. B can bundle: 85,610,469 installed dictionary bytes; installer compression proxy, not a rebuilt installer, recorded in report.
- [x] Author and freeze the recombination development set and the out-of-course refusal class (2026-10-22): [freeze and scoring rules](reference/eval/recombination-dev-freeze.md), 12 recombinations + 6 refusals + 6 near-misses. SHA-256, pinned vocabulary/lessons, novel corpus texts, and zero overlap with all 136 reservations checked without exposing the sealed set.
- [x] Engine core (2026-10-22, approved narrowed scope): exact Korean course-sentence lookup and reviewed chunk/English assembly in `src/lib/corpus-translator.ts`, reusing `romanize()` and `particlesIn()`. Typed refusals preserve unmatched input or identify ambiguous source rows. No general deconjugation, word-ID recovery or novel-input coverage claim; gap fields remain empty. The owner accepted this replacement scope after the feasibility finding. Pure-function regression tests cover exact SOV output, dropped subjects, ID alignment, ambiguity, unknown input and near misses.
- [x] `literal_gap` and `cultural_note` by lookup over the 420 reviewed `gap.json` entries (2026-10-22): literal slash/middle-dot alternatives at Unicode word boundaries; longest alternative wins, then ascending entry ID. Verbatim lit → real and note; empty on misses, no inferred morphology or placeholder expansion. Integrated into exact course-sentence assembly; provenance tests cover all entries.
- [x] Wire into Explore behind one typed adapter (2026-10-22): exact course-sentence translations and explicit whole-input refusals through the shared result/error contract, saved discoveries retained. Production bundle excludes model/tutor surfaces; desktop QA exercised the production frontend in the existing debug shell. No installer rebuilt.
- [x] Score against the frozen recombination set under the unedited rubric, then an independent re-score (2026-10-22): **0/24**, classes 1/2/3 **0/12, 0/6, 0/6**. All refuse; class 2 fails unknown-word identification. Independent re-score agrees on every item with no disagreements. [Report and raw evidence](reference/eval/recombination-course-results.md).
- [x] Verdict to Nick: ship it in the next version or not, and whether the sealed gate is spent (2026-10-24). He answered **fix the three defects, then ship it as a lesson breakdown**, and **keep `v3-translation-set.json` sealed** — so the 0/24 stands, the rubric stays unedited, the last reserved set is still unopened, and nothing calls this a translator. Decision and both answers: [`engine-decision.md`](reference/eval/engine-decision.md) §*Nick's decision — 2026-10-24: fix the three defects, then ship it as a lesson breakdown*.
- [x] Fix the three defects and ship the breakdown under its own name, in a later version (2026-10-24, BAD-274). The surface is the **Lesson sentence breakdown**; no user-facing string on it claims translation, and the only `translat` literal left is the DEV-gated model toggle, asserted absent from the production render. (1) A refusal names the untaught word instead of echoing the input: `untaughtWords()` in [`course-input.ts`](src/lib/course-input.ts) reports a token the corpus and `words.json` contain nowhere, with a reviewed particle stripped, and names all 6 class-2 words of the frozen set exactly. It is one-sided by construction — an inflected token is never named, because deconjugation is not attempted, so no stored sentence produces a claim (0/1,439, tested). (2) Input is normalized at the boundary: NFC, invisible and doubled whitespace, then three exact lookups against progressively canonical keys — surface, terminal mark, spacing — never a fuzzy one, so the 376 punctuated sentences accept a missing terminal mark and an ambiguous relaxed key still refuses. `translateCorpusSentence` stays byte-strict for the harness. (3) Browse path: [`LessonSentences.tsx`](src/features/explore/LessonSentences.tsx) lists the answerable sentences by lesson with search, picks one into the field, and states how many are still behind their vocabulary checklist — word-first gating holds. **No coverage widened**: a recombination of taught words is still refused, now saying so. The 0/24 was not re-run, the rubric is unedited, `v3-translation-set.json` is unopened, and 0.1.0 is untouched.

## Discovered work
- (add items here with dates)
- 2026-08-10 · App task from Ring 2 scoping: **Learn-page ring dividers** — with 40 more modules coming, the Learn list needs section headers (Ring 1 / Ring 2, maybe collapsible bands). Small UI work; do early in Ring 2 authoring before the list gets unwieldy. *(✅ Done 2026-08-12, session 19 — optional `ring` field on Module (absent = 1), section headers with blurbs render once the list spans >1 ring; collapsible bands deliberately deferred until the list actually earns it.)*
- 2026-08-10 · Content ideas (Nick, via howtostudykorean.com's coverage): **abbreviations/준말** (것→거, 저는→전, 이게/그게, texting clips — S1-adjacent), **Konglish as a system** (not just scattered loanwords: the adaptation rules — ㅍ for f, clipped compounds like 셀카/아파트, false friends like 서비스/컨닝 — could be a reading interlude), **archaic/formal connectors still alive today** (그러나, 및, 또는, 즉, 그러므로 — the written-register set; 그러나 is already on the NIKL A-gap list). Fold into the A-gap sweep + S1 planning.
- 2026-08-10 · Feature idea (Nick): **module-end tests** — a quiz at the end of each module in the spirit of howtostudykorean.com's unit tests: mixed questions over the module's vocab, sentences, and grammar, with a score at the end. Fits the existing machinery (distractors, ChoiceQuestion kinds, why-wrong feedback, logDrillResult funnel). *(✅ Done 2026-08-10, session 18 — see log.)*
- 2026-08-10 · Follow-up from the module-test build: the Review page's per-kind "missed items" sections don't yet list the new `word` kind (vocab-MCQ misses still cycle through the daily queue; they're just absent from the missed-items strip, which needs a re-drill route to exist first — the module test itself is the natural target). *(✅ Done 2026-08-13, session 20 — see log.)*
- 2026-08-01 · Future module idea (Nick): slang section.
- 2026-08-01 · Future module idea (Nick): formal vs casual register — e.g. 안녕하세요 ↔ 안녕 between friends; pairs with the politeness-levels module already sketched for Module 4.
- 2026-08-01 · Future module idea (Nick): Korean spacing (띄어쓰기) and punctuation — when to add spaces, what punctuation exists; could live inside sentence-structure content.
- 2026-08-01 · Direction change (Nick): desktop app first via **Tauri 2** (`src-tauri/`, AppImage+rpm), mobile second via Tauri's iOS/Android targets once desktop is stable. PROJECT.md §3 updated. The earlier PWA idea is dropped — offline is inherent in a desktop app.
- 2026-08-01 · Built beyond the A.0/A.1 checklist (user-approved scope): audio from day one (ko-KR speechSynthesis, graceful no-voice state), onboarding Hangul placement, dark "night paper" theme (system-following + manual toggle), drill keyboard shortcuts (1–4/Space/Enter/Backspace), progress dashboard, JSON export/import backup, and a fifth **typing drill** with an in-app 2-beolsik keyboard backed by a pure Hangul composition engine (`src/lib/hangul/` — 23 tests incl. batchim migration and jamo-level backspace).
- 2026-08-01 · New deps (why): `dexie-react-hooks` (reactive Dexie queries), `react-markdown`+`remark-gfm` (module markdown with tables, no unsafe HTML), `@fontsource/*` (self-hosted Korean fonts — required offline; never the prototypes' Google Fonts link), `fake-indexeddb` (dev; Dexie round-trip tests), `@tauri-apps/cli` (desktop shell), Tailwind v4 via `@tailwindcss/vite` (CSS-variable theming for light/dark).
- 2026-08-01 · Additive type fields vs §4: `Sentence.rom?`, `DrillResult.face?` (per-face accuracy groundwork), drill kinds `"typing"`/`"font"`, `PersistedSettings`, `ExportSnapshot`, `TranslationResult` (typed early for A.3).
- 2026-08-01 · Content decisions: added 가게 to Module 1 vocab so the anatomy "store" sentence passes word-gating; kept 학교에서 sentence with its note explicitly framing 에서 as a Module-2 preview.
- 2026-08-01 · Upgrade note: if the export anchor-download misbehaves inside the WebKitGTK webview, add `tauri-plugin-dialog` for a native save dialog (a Copy-JSON clipboard fallback ships already).
- 2026-08-01 · A.2 note: consider FSRS (`ts-fsrs`, Anki's modern scheduler) instead of SM-2 when building spaced repetition; `srsCards` table + types already exist.
- 2026-08-01 · Linux build quirk: AppImage bundling needs `NO_STRIP=true` (linuxdeploy's bundled strip can't read Fedora 44's `.relr.dyn` ELF sections) — use `npm run tauri:build`, which sets it.
- 2026-08-01 · Linux runtime quirk: WebKitGTK's DMA-BUF renderer crashes on NVIDIA+Wayland ("Error 71 dispatching to Wayland display"). Fixed in `src-tauri/src/main.rs` by setting `WEBKIT_DISABLE_DMABUF_RENDERER=1` at startup (respects an explicit user override).
- 2026-08-01 · Future work (Nick): **placement quiz onboarding** — replace the yes/no "can you read Hangul?" with a short adaptive quiz; based on performance, pre-mark words/glue/alphabet sections as completed so experienced learners don't start from scratch. *(✅ Done 2026-08-02, session 4 — see log.)*
- 2026-08-01 · Future work (Nick): **separate flashcards and quiz** — make them distinct sections/routes in the drill area rather than a mode toggle inside one drill. *(✅ Done 2026-08-02, session 4 — confusables flashcards/quiz and gap browse/quiz are separate routes + hub cards; anatomy's study/arrange toggle intentionally kept, both are interactive practice.)*
- 2026-08-02 · A.2 decision (Nick): **FSRS over SM-2** via `ts-fsrs` — Anki's modern scheduler, no hand-rolled math. Binary drills map wrong→`Again`, correct→`Good`. `SrsCard` extended additively (stability/reps/state/lastReview…); legacy `interval`/`ease` now mirror FSRS scheduled-days/difficulty. Pre-A.2 backups still import (new zod fields optional).
- 2026-08-02 · A.2 design: **one grading funnel** — `repo.logDrillResult` writes the result row AND upserts the FSRS card in one Dexie transaction, so all five drills and the Review session feed the schedule with zero per-drill code.
- 2026-08-02 · A.2 design: the Review session renders kind-appropriate questions (confusable/font → glyph→sound quiz; gap → guess-the-meaning; anatomy → pick-the-translation w/ new `generateSentenceOptions`; typing → full composer + in-app keyboard). Queue is frozen at session start; oldest-due first.
- 2026-08-02 · New deps (why): `ts-fsrs` (FSRS scheduler — don't hand-roll SRS math), `hono`+`@hono/node-server` (the §3 proxy; PROJECT.md blessed it, ~100 lines), `@anthropic-ai/sdk` (official client instead of raw fetch — typed errors, retries), `tsx` (dev; run the TS server with zero build step).
- 2026-08-02 · A.3 note: proxy model is `claude-sonnet-4-6` per PROJECT.md §3. The prompt contract + fence-strip/zod parse live in `server/prompts/translate.ts` (pure, tested in tests/translator.contract.test.ts). Client re-validates responses (§6.3 both sides). In-browser dev goes through a Vite `/api` proxy; the Tauri build calls `127.0.0.1:8787` directly (CORS open on the proxy).
- 2026-08-02 · A.3 design: discovered deck — saved translations with a non-empty `literal_gap` become `GapItem`s with `disc_<id>` ids (`src/lib/discovered.ts`), merged into the gap drill pool, browse list, distractors, review resolution, and SRS. Deleting a discovery leaves orphan cards; the review session silently skips unresolvable items by design.
- 2026-08-02 · A.4 content decisions: Module 2 is order 3 (the Hangul-history reading sits at order 2). Sino-Korean numbers only (native 하나/둘 deferred to the counting-words module); time-telling sentences avoided since 시 needs native numbers. 식당/차/배우다 ship as vocab without sentences. Several m2 sentences use the dropped-subject pattern (`t: ""`) introduced by s_no_time.
- 2026-08-02 · Placement design (session 4): three gated stages — 5 glyph→sound (one per confusable group), 6 M1 word→meaning, 4 M1 sentence→gist; pass thresholds 4/5/3; failing a stage ends the quiz there (pure logic + tests in `src/lib/placement.ts`). Outcomes: fail hangul → fresh start; pass hangul → alphabet collapsed; pass vocab → M1 checklist pre-marked (romanization off); pass glue → same + "start at Module 2" messaging. Placement answers are NOT logged as drill results, so they never seed SRS. Intro keeps a no-quiz path ("brand new" / "just collapse the alphabet").
- 2026-08-02 · Still-open future-work: the three module ideas (slang; formal-vs-casual register; spacing/punctuation) are content-module work for a Module 3+ session, not polish. The tauri-plugin-dialog note stays conditional on the export download actually misbehaving in WebKitGTK. *(Update, same day: all three now have slots in CURRICULUM.md — register in M4+M19, spacing as the Band 1 interlude, slang as living appendix S1.)*
- 2026-08-02 · Content-design principle (Nick): **recycle blocks, never assemblies.** Each module reinforces its predecessor (warm-up box + ≥3 sentences carrying the previous module's machinery), but always in NOVEL surface forms — no sentence or distinctive compositional phrase repeats anywhere in the course, so recall proves transfer rather than memorization. Enforced in code: validator rule `dup-sentence-text` (no two sentences render identical Korean). Fixed formulas (잘 먹겠습니다, 어서 오세요) are exempt — those are memorized verbatim by design. Full contract in CURRICULUM.md §4.
- 2026-08-02 · Future feature (Nick): **"why was I wrong" feedback** — Duolingo/Memrise show the right answer but never explain the mistake; Daneo should have a "you're close, but here's why" mechanic. *(✅ Done 2026-08-09, session 17 — see log; the "later: translator-powered explanations for free-form input" idea remains open.)* Design sketch: on a wrong quiz pick, explain BOTH sides — the correct item AND the picked distractor (confusable items already carry per-item contrast notes, so "you picked ㅝ (wo) — the mirror of your answer ㅘ (wa)" is mostly a lookup); typing drill diffs jamo-by-jamo via the composition engine ("ㅐ where ㅔ goes — the merged-sound pair"); anatomy/gap quizzes explain why the picked option doesn't fit. Applies to drills AND the Review session. Content already half-supports it (every confusable/gap item has a note); the work is a distractor-aware feedback layer in QuizOptions + the drill components. Later: translator-powered explanations for free-form input.
- 2026-08-02 · Content-scope decision (Nick): **aim for beginner → full fluency**, anchored to the NIKL 한국어 학습용 어휘 list (5,965 words, 3 grades, frozen since 2003 — so still a finite, no-updates target). Verified public: korean.go.kr Excel/text download, KOGL Type 1 (attribution, commercial OK). Ring 2–3 raw material: 한국어기초사전 open API (CC BY-SA, per-word grades + examples). Rings: 1 ≈ 1,000 (hand-authored M3–M26), 2 ≈ 3,100, 3 = full list; beyond-list tail stays the translator's job.

## Session log
- **2026-09-30 · M34 comparison role correction:** Marked the dream complement in `s_m34_like_dream` as `other` in natural English, gloss, and Korean, matching the bare-noun 같다 explanation and the dictionary's “similar; like” pattern. Chunk text and IDs remain aligned. `npm run validate:content` passed **15/15**; a targeted three-layer role assertion and `git diff --check` passed. `npm run visual:pass -- m34 --port 5211` could not start its dev server, so the changed role color was not visually inspected. **Next:** inspect the M34 sentence card in a browser and independently review the role correction.
- **2026-08-15 · Session 21 (Claude Code):** Resumed the agent-team batch after last session's usage-limit pause (M43/M44 drafted and parked untracked; M45 still undrafted). Finished M43's review: every verifier flag resolved against the content files (-자마자 confirmed taught M38 not previewed-M37, -게 되다 M35 not M34, -고 싶다 M3, -(으)러 M12, 위해서 M32, M25's 세뱃돈 located inside the 설날 note, 노력은 배신하지 않는다 confirmed in module-39.md) with ONE draft fix — w_geunmu's radar "M39's nothing-무" re-aimed at 무조건 (M39), since bare 무 is M40's radish. Then **M43 "Payday" (order 51, ring 2)** shipped: the working economy end to end — the 근-family completing (M16's verbs release their nouns 출근/퇴근, and 근무 names the duty itself), the 직-family seating 직장/취직, the 품 shelf splitting 제품 (made) from 상품 (sold, the 상-radar's fifth member), the 者 payroll adding 소비자/부자, and the 金 ledger drawing 세금/임금/적금 on 금요일's and 현금's gold-root. Homograph patrol as thesis: 수입 import AND income, 임금 wages AND king, 구하다 hire AND rescue, with 부동산 exposing the 不→부 dress code before ㄷ/ㅈ that M39's 부족하다 was silently obeying. Glue = two quantity attitudes: **(이)나** (or / a-WHOLE / settling-shrug, with 얼마나 as Band 1's receipt) vs **씩** the distributor — (이)나 editorializes an amount, 씩 schedules it (세 시간이나 자요 outrage vs 세 시간씩 자요 routine); allomorph split w_p_na/w_p_ina per the 랑/이랑 precedent, plus w_p_ssik. Register-pair drilling thesis: 월급/임금, 팔다/판매하다, 사업/장사, 세일/할인 — the economy's second vocabulary. 42 words (37 slice + beyond-list garnish 월급날/적금 + 3 particle entries), 8 sentences (recycling M25's -(으)ㄹ 때, M38's -자마자, M35's -게 되다, M40's -아/어 놓다, M22's 보다), gap items 티끌 모아 태산 / 월급이 통장을 스쳐 간다 / 목구멍이 포도청. Ledger m43 SHIPPED (37 rows; **grade-B taught 686 → 722 — 36.2%**). **124 tests, `validate:content`, build, coverage all green.** Then **M44 "In Order to Pass" (order 52, ring 2)** — School & Study II, review-clean from last session (all verifier flags re-confirmed: 이번 m16, 학생 m4, 삼 m2 behind the regex grabs; M16's -아/어 보다 and M13's -기 per canon): the 學-economy's annual report — M15's 수학-note IOU paid (문학 joins the -학 suffix roster, then 學 runs the other direction through 학기/학습/입학/유학/장학금/대학원), the 術-trio (미술/예술/기술 — none of them M9's drinkable 술), the 力-family (힘 in a suit: M26's 실력 built, M39's 노력 spent, today's 능력 raw), the pass/fail machine (M35's 붙다 sticks you to the list, M36's 떨어지다 drops you off — 합격/실패 as those verdicts nouned), and the degree ladder 대학원→석사→박사 with the research bench 논문/자료/조사. Radar patrol as thesis: 과-科/課, 검사's 査 vs the drama prosecutor 檢事 (NIKL sense collapse handled), 복습's 復 vs M25's 福, and the 정 file closing at four hanja with 정답's 正 hiding inside 정말 (M11) all along. Glue = the purpose machine: **-기 위해(서)** (M32's noun frame meets M13's -기 — 합격하기 위해서 공부해요) plus **위한 + noun** wearing M24's badge (유학생을 위한 장학금), calibrated against -(으)러/-아/어서 as the vision-board register. Grade-A debt word 졸업 taught as the standalone noun (no ledger row; verb was M15's), completing M25's -식 IOU (졸업식/입학식). 36 words (35 slice, zero garnish), 8 sentences (M31's 마다, M38's -자마자 and -(으)면서, M40's -아/어 놓다, M42's -잖아요/-거든요 all recycled), gap items 공부에는 왕도가 없다 / 서당 개 삼 년 / 합격 엿. Ledger m44 SHIPPED (35 rows; **grade-B taught 722 → 755 — 37.9%**). **124 tests, `validate:content`, build, coverage all green.** Finally **M45 "Character" (order 53, ring 2)** closed the batch — redrafted from scratch this session (the first draft was lost with last session's scratchpad; bundles now get copied into reference/authoring/ immediately). Part 1's thesis: **character is a possession** — Korean audits personality as inventory (매력이 있어요, 욕심이 많아요 on M42's 겁이 많아요 chassis, 고집이 세요 paying M41's 세다 its character wages, 여유가 없어요), with the head-heart axis 이성과 감정 (M42's 감정 meets its counterweight) and the 성격 (M19, the profile) vs 성질 (the raw material and the fuse) radar. The real cargo: **three word-factories** — **-적 (的)** the Sino-only essayist's stamp with its three positions (-적이다/-적인 via M24's badge/-적으로), fifteen products on the belt, paying M42's 감동-note IOU explicitly; **-스럽다** painting a quality on anything down the ㅂ-family slide (자연스럽다/조심스럽다/걱정스럽다, with 자랑스럽다 M26 / 사랑스럽다 M42 / M39's 만족스러워요 confessing as back-catalog); **-답다** requiring membership (남자답다/어른답다/너답다 demo'd on taught stock, zero new entries) — the 여성스러운 목소리 vs 여성답다 minimal pair as the lesson — plus **-롭다** as the vowel-stem footnote (자유롭다 from M23's 자유, 여유롭다, and M35's 새롭다 retro-decoded as the family's oldest product). Radar patrol: 적 suffix vs standing-alone enemy-敵 (적이 많은 정치인 — NIKL sense collapse covered in-entry), 이성 理性 reason vs 異性 the 소개팅 sense, and the 적극적 stutter (root 적극 + suffix 적). 8 sentences (≥1 per factory; the interview power-pair 저는 적극적이고 긍정적인 사람이에요; the learner's mission statement 한국 친구처럼 자연스럽게 말하고 싶어요; 너답게 하면 돼 dropping M23's -(으)면 돼요 to 반말 by M19's rules), gap items 제 눈에 안경 / 겉 다르고 속 다르다 (M41's 겉) / 열 길 물속은 알아도 한 길 사람 속은 모른다 (M28's 속). 32 words, all slice, zero garnish. Ledger m45 SHIPPED (32 rows; **grade-B taught 755 → 784 — 39.3%**; grade A 99.0%, 9 missing; assigned-not-shipped back to 0 — the whole 123-word batch-2 reservation is now taught). Also fixed the pre-existing m37 인형 note found last session: its person-인 cite moved from M31 (인천 is benevolence-仁) to the canon carrier 외국인 (M23), matching 미인's note. **124 tests, `validate:content`, build, coverage all green.** Then batch 3 began shipping as drafts landed: **M48 "The Makers" (order 56, ring 2) — Media & Books, first to land**: the **-가 (家) maker-factory** (작가/소설가/화가/음악가/예술가 — five careers off one suffix, anchored to 가족's house-家, with the 가수 song-歌 radar and the 화가-나면 homograph exhibit via M19's 화나다) riding M45's suffix-thinking precedent; the **audience-by-medium trio** (관객 seats / 시청자 living rooms / garnish 독자 pages) riding M43's fresh 者-suffix; the apparatus wing's -국 institution-suffix (방송국); and the works shelf (작품 joining M43's 품-family, 소설/동화/옛날이야기 paying M24's 옛날+이야기 IOUs, 일기 with its 日記/日氣 weather-forecast radar, 연기 carrying 演技/煙氣/延期 three ways, 기사 radaring M12's 技士 driver). Glue **-기로 하다** taught as "a decision is a direction taken" (M13's -기 + M6's (으)로 + 하다), standing-decision and appointment readings both, calibrated against M34's guess and M8's plain future. Grade-A debt word 잡지 taught (no ledger row — 8 A-words remain missing). Garnish ×2: 웹툰, 독자. 8 sentences (M25's -(으)ㄹ 때 + M31's 마다 + M9's -아/어 주셨어요 stacking in the grandmother-tales sentence; the 촬영 중 busy-sign via the written-register interlude's 중), gap items incl. 소설 쓰지 마 (one review fix: its -지 마 cite rephrased so the verifier stops resolving to M17's 지다 — the M14 claim itself was canon-correct). Ledger m48 SHIPPED (30 rows; **grade-B taught 784 → 810 — 40.6%, past the 40% line**; grade A 99.1%). **124 tests, `validate:content`, build, coverage all green.** Then **M47 "The Second Ladder" (order 55, ring 2) — Family & Life II**: the module's thesis — M4 handed out an honorific starter kit (the swap table 자다→주무시다 / 나이→연세 / 집→댁, the -(으)시- marker) forty-three modules ago, and M47 pays it off line by line, adding the particle M4 never mentioned: **께서**, the honored subject (께서는/께서도 stacking), with **만큼** as second glue completing the degree trio — M22's 보다 ranks, 만큼 equates, M41's 처럼 paints (the S3/M41/그만큼 IOUs all cited). The extended family as a coordinate system: the 시-/외- prefixes (시어머니/시아버지/시집 vs 외할머니/외삼촌 — mother's side as the "outside" family, one dry sentence of patriarchy fossil), the 촌수 arithmetic that literally names 삼촌 "three degrees," the 님-upgrade shelf (아버님/어머님), the in-law seats 며느리/사위, and the honorific-verb shelf 모시다/뵙다(with the 뵙-/뵈- stem split)/주무시다/연세/생신 — plus **grade-A debt word 잡수시다** (no ledger row) and garnish 돌아가시다 (the honored return, decoded from M23's 돌아가다). 낳다 ships with its 나아요 pronunciation collision against M14's 낫다; 시집 covers the 詩集 sense collapse radar-style; 장가/시집가다 carry the asymmetric marriage pair. Drafter corrections logged: 백 is M9, 집 M1, 결혼하다/결혼식 both M25, 첫째/둘째 taught M30, 남매 decodes from M4's 남자. 40 words (36 slice + 잡수시다 + 돌아가시다 + particles w_p_kkeseo/w_p_mankeum), 8 sentences, 3 gap items. Ledger m47 SHIPPED (36 rows; **grade-B taught 810 → 845 — 42.4%**; grade A 99.2%, 7 missing). **124 tests, `validate:content`, build, coverage all green.** Finally **M46 "It's Been Years" (order 54, ring 2) — Time II closed the batch**: time-as-narrative in four shelves — the era shelf (현대/년대/이전·이후 with 전/후 going free-standing, and the news-vs-spoken register pairs 지난해/작년 and 오늘날/요즘 mirroring M43's 임금/월급 split), the life-arc shelf (시절/평생/장래/언젠가/한때/옛/영원하다·영원히 joining M42's -히 rack, with 옛 and 첫 completing the determiner trio M13's 새 opened), the ordinal machine (첫 번째 on M5's native numbers + M12's 번, the 최초-vs-처음 radar, 차례 with its 次例-turn/茶禮-rite homograph), and the pace dial (당장→당분간→한동안→오랫동안→어느덧→무렵→앞두다→계속되다). Glue **-(으)ㄴ 지** — the how-long-has-it-been machine (한국어를 배운 지 일 년 됐어요) with all three finishers (M36's 넘다, M10's 되다, M12's 지나다) across 3 of 8 sentences, and the dependent noun 지 seated as a word entry carrying the three-지 radar (vs M28's -지 않다, M14's -지 마세요, M33's -는지 — "the space is the tell"). Bonus radar from the TSV: 후반 = 後半 (M5's half-반) vs 초반 = 初盤 (board-盤) taught as a deliberate exhibit. Gap deck: 십 년이면 강산도 변한다 / 세월이 약이다 (paying M35's 세월-note IOU) / frozen-phrase 시간 가는 줄 몰랐어요. All 33 slice words, zero garnish. Ledger m46 SHIPPED (33 rows; **grade-B taught 845 → 872 — 43.7%**; batch 3's 99-row reservation fully shipped, assigned-not-shipped back to 0). **124 tests, `validate:content`, build, coverage all green.** Batch 3 grand total: grade-B 784 → 872 (+88 headwords in one session-day), grade A 99.2% with 7 missing.
- **2026-08-13 · Session 20 (Claude Code):** Cleared the module-test follow-up from Discovered work: **`word`-kind misses now show on the Review page's missed-items strip.** A vocab-MCQ miss's natural re-drill is its owning module's test, so the strip groups word misses by module — new pure helper `missedWordsByModule` in `src/lib/stats.ts` (mapper-injected like `accuracyByGroup`, order-preserving, kind-filtered) — and renders one card per module after the five per-kind sections, in curriculum order: title "Vocabulary · {module title}", the missed words as ko/en chips, and a **Retake test** CTA routing to `/learn/:moduleId/test`. Kind sections and vocab sections share one render path (per-section key + CTA label); empty-state copy now says "any drill or module test". **124 tests green (3 new), build, lint clean.** *(This session ran Nick's first agent-team experiment: three Band 5 modules drafted by parallel subagents from centrally-sliced briefs — the 123 slice words reserved in ring2-slices.tsv up front so no drafter could collide — then reviewed, polished, and shipped serially by the main session; the app feature above was a fourth agent working in an isolated worktree.)* Then **M41 "The Body, Up Close" (order 49, ring 2) opened Band 5's shipping** (order-free band; M40 Kitchen holds order 48 and ships next): the face top-to-bottom (이마/눈썹/뺨/턱/입술 with the 입+시울-rim etymology/혀/수염 鬚髥 beard-written-twice), hands in action (주먹을 쥐다, the grip ladder 만지다→잡다→쥐다 by hand-commitment, 흔들다/숙이다 with M37's causative -이-), the material body (피부 hide-皮≠blood-피, 뼈, 땀, 털 vs 머리카락, 겉 completing the 안/속/밖 topology), and the thesis shelf — the **involuntary body**: 숨/한숨/하품/재채기 each choosing its escape verb (나다/나오다/쉬다 — the rest-쉬다/breathe-쉬다 homograph as the module's best radar), and 떨다/떨리다 as M36's 리-machine shipping its most emotional product (손이 떨려요 — nerves as body weather), plus the 떨어지다 = 떨다 + -아/어지다 retro-decode. Glue **처럼** (vs M24's sentence-final 같다: the simile mid-sentence; 만큼 promised for later). Appearance shelf handled with cultural calibration (닮다's ㄻ rerunning M24's 젊다 exhibit, 잘생기다 paying M28's 생기다 IOU, 미인 = M27's 미 + M23's 인, 뚱뚱하다 as blunt-description-not-endorsement). 8 sentences (처럼 ×2; 눈을 감자마자 closing the eye-pair M38's 눈을 뜨자마자 opened; M36's 젖다 wearing M24's badge on a warning label); gap items 손에 땀을 쥐다 / 배꼽 빠지게 웃다 / 발등에 불이 떨어지다. One validator catch: particles stay out of sentence wordIds (처럼 removed from two). Ledger m41 SHIPPED (41 rows; **grade-B taught 563 → 604 — 30.3%, past the 30% line**; grade A held 98.9%). **124 tests, `validate:content`, build, lint, coverage all green.** Then **M42 "You Know, You See" (order 50, ring 2) — Emotions II**: glue **-잖아요/-거든요** taught as a matched listener-knowledge pair (-잖아요 points at common ground, -거든요 pours new ground under the listener's feet; the minimal-pair thesis 내일 시험이 있잖아요 vs 있거든요; the warmth-and-danger calibration — a misaimed -잖아요 is an accusation; both speech-only, dropping to M19's 반말 by losing the 요), with 어쩐지 taught as -거든요's answer-sound (the CLICK — vs M34's 왠지, which wonders BEFORE the answer). Part 1's thesis: **feelings happen TO you** — three entrances (M28's 나다 for 겁/울음, M36's 되다-verbs for 긴장/기대, M9's 받다 running the emotional inbox for 충격/감동). The **-ㅁ factory declared open** (기쁨/슬픔/울음/즐거움 — M32's preview and M33's naming now load-bearing, with the ㅂ→우 costume change in 즐거움 and 걸음's ㄹ-survival rule holding), the 불- prefix paying out 불안/불만 (peace-安 and fullness-滿, revoked — with 불쌍하다 as the radar's own false-positive catch: native, no prefix), the familiar-strange axis (익숙하다 ripeness ↔ 낯설다's 낯 = 얼굴's ancestor face + 설다 unripe, 어색하다 語塞 words-blocked as the weather between), the pity row graded by target (불쌍하다 person · 안타깝다 situation · 괴롭다 self, whose causative 괴롭히다 is M37 at its bleakest), hate-and-longing as states-not-acts (밉다/미워하다 exposing the -아/어하다 machine — 좋아하다 was this all along; 그립다 for places vs M3's 보고 싶다 for people), 사랑스럽다 cashing M39's 만족스러워요 preview (-스럽다 formalization reserved for Character), 서투르다 joining the 르-family with 서두르다 one vowel away, and the -히 rack stamping 당연히/확실히/다행히 (the last pre-announced verbatim in M36's 다행 note). Garnish ×3: **눈치** (the twice-filed gap-deck untranslatable, finally a checklist word in its rightful module — the organ this module's endings are aimed with), 서운하다 (the let-down-only-정-makes-possible), 설레다 (긴장's good twin). 8 sentences (2× -잖아요, 3× -거든요 incl. the storyteller's feeder handing 어쩐지 its click); gap items 미운 정 고운 정 / 쥐구멍에 숨고 싶다 / the joy-doubling sorrow-halving proverb built on the module's own -ㅁ products. One draft fix at review: -는 것 correctly re-attributed M13 → M17. Ledger m42 SHIPPED (37 rows incl. 창피하다 (C); **grade-B taught 604 → 640 — 32.1%**). **124 tests, `validate:content`, build, coverage all green.** Finally **M40 "The Make-Ahead Kitchen" (order 48, ring 2) — the Band 5 opener in Learn-list order, shipped last**: glue **-아/어 놓다 / -아/어 두다** taught as the make-ahead pair (counter vs cupboard; 만들어 놓으면 한 주가 편해요 as 밑반찬 culture rendered into grammar, 얼려 두세요 chaining M37's causative 리, and M26's 김장 read as -아/어 두다 at national scale — with 담그다 finally delivering 김장's verb: you don't make kimchi, you immerse it into being). Part 1's thesis: **the shelf decodes itself** — the 장-family completing M18's promised third jar (간장 = native salt-간 + paste-장, with 간을 보다/간이 맞다), the -맛 rack built from M24's badge (단맛/짠맛/매운맛), the 양- import-stamp (양파 = Western scallion, via M31's 洋), and the 간 radar (salt-간 vs 간식's between-間). The verb pipeline split where English splits utensils: 썰다/자르다 (many strokes vs one cut, with 잘리다 = get fired via M36), 삶다/끓이다 (boil the thing vs the liquid), 담다/담그다 (plate vs submerge), 젓다 giving M14's ㅅ-irregular family its second member (저어요 — and the 젓다/젖다 homophone patrol), 부치다 paying M37's 붙이다-note homophone IOU (pan-fry + mail), 익다 as the BBQ referee with 익히다 via M37, 얼다/얼리다/얼음 (the -ㅁ factory's coldest product, running a national playground game), 식다 measuring dying relationships in soup temperature. The aromatics with their culture intact (마늘 going 단군-myth deep, 배추 prices as a stock index, 고구마 as the stuck-drama feeling with 사이다 its cure), the loanword shelf split by port of entry (소스 vs 장; 냄비 from nabe), 상 with the four-상 radar (床 dinner / 傷 M36 / 狀 M33 / 賞 prize + 상을 받았어요), 차리다 (상을 차리다 / 정신 차려!), 챙기다 as the caretaking verb M37's party was missing (밥 챙겨 먹어요), and off-slice **두다** added as -아/어 두다's engine (rank 266 — reviewer-approved, ledger row added). 8 sentences (놓다 ×2, 두다 ×1, plus 겨울마다 김장 via M31's 마다 and the caretaking credo 혼자 살아도 밥을 잘 챙겨 먹어요); gap items 손맛 / 국물도 없다 (M39's negative-polarity school, in soup) / 초를 치다. Review fixes: -(으)면 re-attributed M23 → M20, -고 re-attributed M5 → M10 (M8's md names M10 as where it went official), prize-상 radar strengthened, and the drafter's "time" chunk role normalized to "other" (zod's role enum caught it). Ledger m40 SHIPPED (46 rows; **grade-B taught 640 → 686 — 34.4%**; assigned-not-shipped back to 0). **124 tests, `validate:content`, build, coverage all green.** **Batch 2 prepared, then paused at Nick's session limit:** M43 Money & Work II ((이)나 + 씩, 37 words incl. 면접 C), M44 School & Learning II (-기 위해서, 35 words incl. 지식/강의 C, plus grade-A debt 졸업 as a no-ledger-row entry), M45 Character (-답다/-스럽다/-적, 32 words incl. 고집/유머/성질 C; the 적 entry must radar-cover enemy-敵 per the sense-collapse rule) — all 104 slice words reserved in ring2-slices.tsv (ledger clean), full briefs + the agent-team pipeline tools (SHARED-BRIEF.md with the hard-rules section, per-module briefs, verify-draft.py, merge-draft.py) checked into **reference/authoring/**. Three drafting agents were launched and then stopped mid-research when the pause was called — no drafts produced; next session re-spawns drafters from the committed briefs (drafts go next to the scripts, which resolve paths relative to their own directory), then runs the serial review/merge/ship pipeline.
- **2026-08-12 · Session 19 (Ring 2 opens):** Two units, both from last session's "next" line. **Learn-page ring dividers:** `Module` gains an optional `ring` field (zod + types; absent = ring 1), and LearnPage renders section headers (Ring 1 · Beginner / Ring 2 · Intermediate / Ring 3 · Advanced, each with a one-line blurb) before the first module of each ring — but only once the list actually spans more than one ring, so Ring 1 never wore a lone label during Ring 1. Collapsible bands deferred. **M31 "Korea on the Map" (order 39, ring 2) — Band 4 opens, the first module under the trimmed contract** (~44 words / 8 sentences / slim md / 0–3 gaps): Part 1 teaches the map as a reading exercise — provinces as two-city welds (강원도 = 강릉+원주, 충청도 = 충주+청주, 경상도 = 경주+상주, 전라도 = 전주+나주 with the mid-word 라 spelling catch and the 절라도 pronunciation), 경기도 the capital-wrapper exception, -주 (州) the old-town stamp on the weld donors, 제주도's two hats (province 道 / island 島), and the three-경 radar (경기도 京 / 경주·경상도 慶 / 경치 景). The bricks: the Korea frame (대한민국 with new people-민 root, 북한 with the 조선/남조선 naming symmetry, 수도 + waterworks homograph, 통일 = through-into-one giving the 일-party its most solemn member), six cities each decoded (인천 kind-stream with the 川/泉 sound-twin, 대구 = 대프리카 via the in-module 아프리카, 대전 the KTX crossroads, 광주 light-town, 울산 with M11's 산 inside a city name, 경주 the museum-without-walls), the Seoul shelf (남산 fully learner-decodable, 종로 = spelled-종로-said-종노 phonics exhibit + the -로 street suffix, 동대문 paying M27's 남대문 promise via M6's gate-문, 덕수궁 + the 돌담길 breakup superstition, 시청 with the 市/時/試 radar and the 視聽 TV-watching homograph), three mountains (한라산's 漢-한 extending M27's subtlest catch, 설악산 via 설탕's snow-설, 백두산 white-≠-hundred 백-radar + the anthem's first line), twelve abstract map nouns (지역/방향/위치/주변/부근/국내/해외/전국/국제/동양/서양/국가 — each note a hanja decode with a radar catch: 방향≠방-room, 부근's 近≠M16's 勤, 국내's 內≠coming-來, 해외 as literal beyond-the-sea), and the world shelf (three continents through the Konglish converter — 아프리카's F-rule — plus 뉴욕/도쿄/베이징/파리/런던, all five pairing with M27 countries, 도쿄/베이징 hiding capital-경 in their hanja names 동경/북경, 파리 the housefly homograph). Glue **마다** (replaces 이/가·을/를 like 도/만; distributive 사람마다; 날마다 = 매일 with 매 the Sino every). 8 sentences with 마다 ×2, recycling M28's 올라가다 up 남산, M22+M24's 제일 높은 산 (with the 대한민국에서 fine print — the peninsula's tallest is in the North), M6's 사이 between 북한 and China, M12's 걸리다 flying to 도쿄, M10's can-machine touring 경주. Gap items: 말은 제주로 사람은 서울로 (horse-말 radar), 서울 공화국, 팔도 (M14's 팔 + this module's 도 = six hundred years of map). **Bookkeeping:** 35 rows appended to ring2-slices.tsv (m31 SHIPPED, ledger clean; grade-B taught 259 → 297, pool 1,730 → 1,697); 인천/경주/설악산 removed from nikl-taught-as.tsv — now real words, so grade-A headwords 739 → 742 with taught-as 139 → 136 (98.2% held, no hygiene warnings). **121 tests, `validate:content`, build, lint all green.** After pushing, **M32 "Society & the News" (order 40, ring 2)** shipped the quoting machine — -다고/-라고 하다 taught as M19's payoff (반말's plain form was the quote-machine's fuel all along), with the five-row conjugation table, reporting-verb swaps (해요/말했어요/들었어요), the naming job, and the meta-question 이거는 한국어로 뭐라고 해요?; vocabulary is the B-list's abstract core organized by two ideas — compounds-go-two-root (the 사회/회사 hanja flip; 인간 = person+between; 결과 = 결혼's tie + 과일's fruit; new radar cards 정 政≠情, 전 戰, 국 局≠國, 통 通≠統) and the-register-ladder-grades-nouns-too (여자→여성, 뜻→의미, 요즘→최근, 벌써→이미) — plus the pre-assembled frame verbs (에 대해서/을 위해서/을 통해서/에 따르면), the careful-pronoun pair 자기/당신, and the -ㅁ nominalizer preview in 느끼다→느낌 (잠/꿈 retro-decoded). 8 sentences cover every table row; gap items 뭐라고요? / 온대요 (-대요 hearsay contraction) / 국민 여동생. Ledger m32 SHIPPED (46 rows; grade-B taught 297 → 342, pool 1,652); M31's 통일 note corrected same-session (統 unite, not 교통's 通 — caught while writing 대통령/통하다's radar notes). **121 tests, `validate:content`, build, coverage hygiene all green.** Then **M33 "Saying & Asking II" (order 41, ring 2)** completed the gearbox: -냐고/-자고/-(으)라고/-아·어 달라고 (with the 주다→달라 quote-disguise and the who-benefits rule) + indirect -는지, taught atop three formalized word-factories (-게 manner on the 렇다 family, -히, -ㅁ); 40 words including the manner trio at the top of the B-pool, the humble ladder's third rung 여쭈다, the 사과 apple/apology radar, 만약 = ten-thousand-if, 안부 = peace-or-not (안녕's circle closing), and two more missing-16 debts paid (예 with 어 in its note, 실례하다 with 실례 allowlisted — **grade A to 98.7%, genuinely missing down to 12**); 8 sentences deliver every gear plus the two survival macros (죄송하지만 못 알아들었어요. 다시 말해 주세요 / 실례지만, 성함이 어떻게 되세요?); gap items 잘 부탁드립니다, 아 다르고 어 다르다 (a 속담 about ㅏ/ㅓ — the confusables drill's own proverb), 빈말. Ledger m33 SHIPPED (38 rows; grade-B taught 342 → 374, pool 1,620). **121 tests, `validate:content`, build, coverage all green.** Then **M34 "Thoughts & Seemings" (order 42, ring 2)**: the hedging machine as pure assembly — [badge]+것+같다 taught as politeness-not-doubt, -나 보다/-(으)ㄴ가 보다 as evidence-inference (보다's sixth career), bare-noun 같다 with 마치; 40 words across the mind shelf (기억이 나요, 이해가 안 돼요, 정신 the fourth 정), the -ㅁ factory (느낌/믿음), the certainty kit, the emotion-II shelf (기쁘다 the missing basic + joy ladder, 외롭다 = outside-외 inward, 답답하다 the untranslatable, 짜증 erupting), the maybe-adverbs (왠지 = 왜+-인지 fossilized), and beyond-list 헷갈리다 for the confusables drill's own feeling; 8 sentences incl. the shoes-at-the-door deduction; gap items 정신이 없어요/월요병/꿈도 꾸지 마. Ledger m34 SHIPPED (39 rows; grade-B taught 374 → 406 — **20.4%, one-fifth of the B-list**). **121 tests, `validate:content`, build, coverage, lint all green.** Then **M35 "Becoming" (order 43, ring 2)**: 되다's become-job finally official (plus 다 잘 될 거야 decoded as grammar-as-reassurance), -아/어지다 on adjectives paced by 점점, -게 되다 as the modest-announcement machine; 40 words with the do/happen pairs as M36 trailer (바꾸다/바뀌다, 이루다/이루어지다), the 失-family reveal (실수/실례/실패), 어린이 promoted from the allowlist, and 오래되다 as the module's thesis in a dictionary entry; gap items 세 살 버릇 여든까지 간다 / 사랑에 빠지다 / 개천에서 용 난다. Ledger m35 SHIPPED (39 rows; grade-B taught 406 → 442, 22.2%, pool 1,552). **121 tests, `validate:content`, build, coverage, lint all green.** Then **M36 "Done-To" (order 44, ring 2)**: the passive party — 이/히/리/기 as a closed guest list with three rules (subject flips, agent wears 한테, blame dissolves), the masks-off decodes (막히다/걸리다/-아 보이다/바뀌다 all revealed as party guests), and the two sibling machines rounded up (-아/어지다-on-verbs, 되다-verbs); 39 words led by 보이다 — the highest-ranked untaught B word — plus the 닫히다=다치다 homophone exhibit, the beyond-list mosquito classic 물리다, and the accident shelf; 8 all-passive sentences; gap items 마음이 놓여요/바람맞았어요/불행 중 다행. Ledger m36 SHIPPED (38 rows; grade-B taught 442 → 473, 23.7%, pool 1,521). **121 tests, `validate:content`, build, coverage, lint all green.** Then **M37 "Making-Do" (order 45, ring 2)**: the causative mirror party — 이/히/리/기/우/추 through the caretaking theme, -게 하다 for walk-ins, and 시키다 unmasked (M3's order-food verb — ordering was always its whole job); the do/happen/make-do triangle completing Band 4's engine room; 40 words incl. two more missing-12 payments (목욕, 세수) and the caretaking world (죽, 심부름, 용돈, 예절); 8 sentences; gap items 마음을 비우다 / 사람 살려! / 손이 많이 가다. Ledger m37 SHIPPED (38 rows; **grade-B taught 473 → 502 — a quarter of the B-list; grade A 98.9%, missing down to 10**). **121 tests, `validate:content`, build, coverage, lint all green.** Then **M38 "While and As Soon As" (order 46, ring 2)**: the three clocks (-(으)면서 one-body multitasking, -자마자 zero-gap, -는 동안 as badge+동안 assembly) plus the Part-1 concept that Korean slices "now" thinner (the 방금/아까/이따가/금방/곧/나중에 rack with 아까·이따가's midnight curfew; the 매-family vs 마다); 39 words across the clock nouns (새벽 starts at midnight, 요새's 새 = worn-down 사이), the adverb rack (미리 vs 미루다 — one vowel, opposite life philosophies), and the timing verbs (뜨다's three lift-offs, 밤새다); 8 sentences; gap items 하루아침에 / 눈코 뜰 새 없다 / 코리안 타임. Ledger m38 SHIPPED (38 rows; grade-B taught 502 → 535, 26.8%, pool 1,459). **121 tests, `validate:content`, build, coverage, lint all green.** Finally **M39 "Even If, Only If" (order 47, ring 2) closed Band 4**: -아/어도 with the permission frame -아/어도 돼요 (completing the nine-band permission arc), -아/어야 with the retro-decode of M10's obligation machine, 밖에+negative with its polarity kin 절대/전혀; the endurance trio 참다/견디다/버티다, the prefix machines paying out (불-/무-/최-/-감), and the md's Band 4 engine inventory; sentences close on the learner's credo 한국어는 어려워요. 그래도 재미있어요! Gap items 어쩔 수 없어요 / 노력은 배신하지 않는다 / 하늘의 별 따기. Ledger m39 SHIPPED (38 rows). **Session totals: the Learn-page ring dividers + all nine Band 4 modules (M31–M39) authored, shipped, and pushed in one session — 348 words (grade-B taught 259 → 563, 13.0% → 28.2%; grade A 98.2% → 98.9% with six missing-16 debts paid: 예, 실례하다, 어/실례 allowlisted, 목욕, 세수; 어린이/인천/경주/설악산 promoted from allowlist to real words), 72 sentences, 27 gap items, 9 slim markdowns with the trimmed contract holding at ~38–46 words/8 sentences throughout; one shipped-note correction (M31's 통일 統/通). 121 tests, `validate:content`, build, lint, coverage hygiene green at every step; every module its own pushed commit.** Next session: Band 5 themes II (order-free — Kitchen & Cooking II, Body & Senses II, Money & Work II, Emotions II…) per CURRICULUM.md §2b, or the Review-page missed-items follow-up from Discovered work.
- **2026-08-10 · Session 18 continued (Band 3 opens):** Reviewed howtostudykorean.com per Nick — their Unit 1 beginner line confirmed real Ring 1 glue debts (들 plural, 만, (이)랑/와·과, person-particles 에게/한테/께, long negation -지 않다, 동안, indefinite 아무-, the 이렇다/그렇다/저렇다 set) and yielded curriculum ideas now slotted in CURRICULUM.md: two interludes (준말 — Korean Shrinks; Konglish — the Adaptation Machine), appendix S2 The Written Register (Nick's archaic-connectors idea), appendix S3 Hanja the Cheat Code, and Ring 2 glue notes (passive/causative, -아/어지다, ~적/~스럽다, quoting -다고). Designed **Band 3 — the Ring 1 sweep (M27–M30)** from the 307-item A-gap list, then shipped **M27 "The World and Its People" (order 30)**: nine countries taught as hanja poems (미국 beautiful-country, 중국 middle-country, 일본 sun-origin — the radar's fourth 일), the compass 동/서/남/북 + 쪽 with the 남대문/동대문 payoff and the 동서남북 gap item, spouses at last (남편/아내 + honorific 부인 — the M4 noun-upgrade shelf also gains 말씀 and 댁), street titles 아저씨/아줌마 with the fictive-kinship gap item, roles (교수/환자/군인/주인/여러분 = 여러+분), public buildings (교회/극장/서점/우체국/대사관/기숙사), 우리나라 as a word, 어느 (finally legal after M23's note), 키 with the 키가 커요 chassis gap item, and 편지/반갑다/한자 (한자's 한 ≠ 한국's 한 — the radar's subtlest catch). Glue: **한테/에게/께** — M8's 전화하다 note promised the person-particles were "arriving soon"; 부모님께 자주 전화해요 pays it — plus **-들** with the no-stacking-on-numbers rule, and the origins kit (어느 나라에서 왔어요? → 미국에서 왔어요 → 고향이 어디예요?). M26 recycles ×3 (러시아는 정말 크네요, 여러분+문화+관심, 케이팝은 프랑스에서도 인기가 많아요). **121 tests, `validate:content`, build green.** **The session then ran the board clean:** M28 (-지 않다; the compound-motion table) and M29 + M30 closed Band 3 at 82.7% headword coverage; the taught-as allowlist (139 entries) took grade A to **98.2% accounted / 16 genuinely missing**; the 준말 and Konglish interludes (Readings 4–5) shipped Nick's HTSK-inspired systematizers; Appendix S1 Slang & Texting (living module stamped Aug 2026; s-prefixed appendix labels added to LearnPage), S2 The Written Register (sign kit + 하오체 + headline grammar — the five-register map complete), and S3 Hanja the Cheat Code (the radar-was-hanja reveal) finished the shelf: **30 modules + 5 readings + 3 appendices, all green, all pushed.** Finally **Ring 2 was scoped with Nick** (sequential single questions per his preference): trimmed contract (~44 words/8 sentences), bands 4–6 mapped in CURRICULUM.md §2b with the ~40-pattern intermediate glue checklist, and the ring2:plan ledger tooling shipped (1,730-word pool at kickoff). Session paused at Nick's request. **Next session: the Learn-page ring-divider UI, then M31 Korea on the Map opens Band 4.**
- (append one paragraph per session: what changed, test status, next step)
- **2026-08-01 · Session 1 (Claude Code):** Built Phase A.0 + A.1 end to end as a Tauri 2 desktop app: scaffold (Vite 8/React 19/TS/Tailwind v4 tokens in light + dark), full content port (37-word Module 1 checklist incl. 가게, 14 three-layer sentences, 37 confusables, 16 gap items, both markdown modules with `::vocab::`/`::sentences::` mount markers), `validate:content` enforcing word-gating/chunk-alignment/quiz-constructibility, Dexie learner state + repo, onboarding, Learn area with gated sentences, shared drill engine, all five drills (confusables, cross-font, anatomy, gap, typing with in-app 2-beolsik keyboard + pure composition engine), unified Review with `?review=1` re-drill pools, dashboard, JSON backup. **62 tests green, `validate:content` green, `npm run build` green**; `tauri build` produces AppImage/rpm. Next step: Phase A.2 (SRS over the reserved `srsCards` table — evaluate FSRS) or Module 2 content.
- **2026-08-01 · Session 2 (Claude Code):** Docs-and-planning session, paused by request before starting A.2. Recorded Nick's design feedback as future work (placement-quiz onboarding; separate flashcards/quiz sections), brought all docs up to date (README added; PROJECT.md roadmap status; this file), verified the tree clean with all checks green. Next step unchanged: Phase A.2 → A.3 → A.4, then a polish pass that folds in the future-work list.
- **2026-08-02 · Session 3 (Claude Code):** Built Phases A.2–A.4 end to end. **A.2:** FSRS spaced repetition (`ts-fsrs`, Nick's pick over SM-2) behind the single `logDrillResult` funnel — every drill answer creates/moves a card; wrong answers return within minutes; new `/review/session` runs the daily queue as one mixed-kind pass (glyph quiz, gap quiz, translation pick, full typing composer); Review page gained the due-queue banner and Stats a queue panel; §6.4 tests cover interval growth, lapse reset, and queue mixing. **A.3:** Hono+Anthropic-SDK proxy in `/server` (`npm run server`, key in gitignored `server/.env`, typed error envelope, smoke-tested), Explore UI ported with role-colored gloss chips and save-to-deck, discoveries with a literal gap auto-filing into the gap drill + SRS as `disc_*` items, and the "Mixed fonts" cross-font difficulty toggle on the confusables and gap quizzes feeding the per-face accuracy stat. **A.4:** Module 2 authored (Sino-Korean numbers, time words, places, 6 verbs incl. ㄷ-irregular 듣다, particles 도/에서/하고, past tense; 12 three-layer sentences), plus cf_i and 4 new gap items; validator test now proves cross-module gating against the real m2. **83 tests green, `validate:content` green, `npm run build` green.** Phase A feature-complete. Next: the polish pass over TASKS.md future-work (placement quiz, flashcards/quiz split), live end-to-end translator test with a real API key, or the Phase B go/no-go.
- **2026-08-02 · Session 4 (Claude Code):** Polish pass over Nick's future-work list. **Placement quiz:** onboarding's yes/no became an adaptive three-stage quiz (letters → M1 words → M1 sentences, 15 questions max, early stop on a failed stage) with pure tested logic in `src/lib/placement.ts`; outcomes pre-mark the alphabet and/or Module 1's checklist (new `markWordsKnown` bulk repo call) and set romanization visibility, with a result screen explaining what was checked off; quiz answers deliberately bypass `logDrillResult` so placement never seeds the review schedule; the no-quiz paths ("brand new", "just collapse the alphabet") remain. **Flashcards/quiz split:** confusables now live at `/drill/confusables/flashcards` and `/drill/confusables/quiz`, gap at `/drill/gap/browse` and `/drill/gap/quiz` — separate hub cards with their own titles/blurbs, cross-links between siblings, legacy paths redirecting, Review "Drill these" pointing at the quiz routes; the in-drill ModeToggle survives only in anatomy (study/arrange, both interactive). **94 tests green, `validate:content` green, `npm run build` green.** Remaining future-work: the three content-module ideas (slang, register, spacing) and the conditional tauri-plugin-dialog note.
- **2026-08-02 · Session 5 (Claude Code):** Content planning. Settled the "is Korean finite?" question (alphabet closed & already covered; glue ~finite; vocabulary anchored to the frozen NIKL 5,965-word learner list) and, per Nick, set the scope to **beginner → full fluency in three rings**. Wrote **CURRICULUM.md**: ring structure with verified source-list licensing (KOGL Type 1 list download; 기초사전 CC BY-SA API), the full Ring 1 skeleton (M3–M26 + two interludes + living slang appendix — Nick's three flagged module ideas all have slots), the Ring-1 glue checklist (~90 patterns), the per-module authoring contract, and sequencing rules (Band 1 ordered, Band 2 order-free). PROJECT.md §7 points at it; this file gained a Content — Ring 1 checklist. No app code changed; 94 tests / validator / build still green. Next: author M3 (Food & Eating — 안/못, -고 싶어요) per the contract.
- **2026-08-02 · Session 6 (Claude Code):** First module shipped under the CURRICULUM.md contract — **M3 "Food, Eating, and Saying No"** (order 4): 38 checklist words (meals incl. the missing 점심, dishes, tastes with irregular-conjugation notes — 매워요/배고파요/배불러요 — and five kitchen verbs) plus 안/못 as particle-class glue entries; 14 three-layer sentences covering every new glue point (안, 못, -고 싶어요 ×2) while deliberately recycling M2's 에서/하고/time-에/past and giving M2's sentence-less 식당 its sentence; 3 new gap items (안-vs-못, -고 싶어요-vs-싶어해요 whose-desire marking, 치맥); module-3.md in the house voice with the compound-food-names hook; M2's what's-next aligned to the curriculum map. Zero new confusables needed, as CURRICULUM.md predicted. **94 tests, `validate:content`, build all green.** Next per the map: M4 (People, Family & Being Polite) or the spacing/punctuation interlude.
- **2026-08-02 · Session 7 (Claude Code):** **M4 "People, Family, and Being Polite"** (order 5) shipped per the contract: 39 checklist words (the full family set incl. the speaker-gender sibling quartet 언니/누나/오빠/형 with 형/누나 covered by notes+table, formal/casual pairs 어머니↔엄마, jobs built from owned parts — 회사원, 요리사 — honorific swap verbs 드시다/계시다, and the register phrase ladder 죄송합니다/미안해요/안녕) plus 씨 as a particle-class entry; **glue expanded beyond the map**: the noun copula 이에요/예요/입니다 was missing from the curriculum and this was its natural home — CURRICULUM.md updated (M4 row + glue checklist). 14 sentences covering copula (×4 across both registers and both phonetic forms), 합니다체 (incl. a Module 2 sentence "promoted" register-wise), -(으)시- on verbs and adjectives, both swap verbs, 반말 (지금 가), and 우리-warmth; 3 gap items (sibling-title system, 말 놓으세요, 나이/연세 noun honorifics). Zero new confusables. **94 tests, `validate:content`, build all green.** Next: the spacing/punctuation interlude or M5 (native numbers & counters).
- **2026-08-02 · Session 8 (Claude Code):** Two Ring 1 units. **Spacing interlude** (order 6, vocab-free like the history module): the 아버지가방에들어가신다 joke, the five glue-vs-breathe rules the learner has been following unknowingly since M1, punctuation customs (?-dependence of -요 questions, ~, ·, quote marks), the 독립신문-1896/1933-standardization history, and app tie-ins (typing space bar, anatomy chunks). **M5 "Counting Things and Telling Time"** (order 7): 36 words — native numbers 하나–열+스물 with contraction notes (한/두/세/네/스무), nine counters as gated nouns (개/명/마리/살/시/분/잔/병/권 — counted phrases must gate on their counter), 몇, 반, 오전/오후, 매일, 시계, 생일, 약속, and the seven element-named days + 요일; 14 sentences working the counting frame, the hybrid clock (세 시 십 분 — native hours, Sino minutes, recycling M2's 십), 몇-questions, age with 살, day-에, and M2's 읽다 finally conjugated (읽었어요); 3 gap items (hybrid clock, 약속 promise≠plans, 한국 나이 with the 2023 만-나이 law noted). Zero new confusables. **94 tests, `validate:content`, build all green.** Learner totals: 220 checklist words, 7 modules/interludes, 70 sentences. Next per the map: M6 (Places & Directions) — or the sound-changes interlude after M8.
- **2026-08-02 · Session 9 (Claude Code):** **M6 "Places, Positions, and Finding Your Way"** (order 8): 38 words — the eight position nouns (framed on the module's big idea: Korean has position NOUNS, not prepositions — 책상 위 = "the desk's topside"; 안 flagged as a homograph of negation 안), the 여기/거기/저기 trio + 어디, city places (화장실 crowned most useful word, 편의점 most Korean), transport, furniture anchors incl. 가방 (the interlude's joke bag, called back), 핸드폰, movement verbs (걷다 as the second ㄷ-irregular after 듣다, 타다/내리다/찾다) and the 멀다/가깝다 pair (ㅂ-irregular callback to 맵다); particles (으)로 as two entries following the 은/는 convention, plus 부터/까지. 14 sentences drilling the location frame on rotation, both (으)로 jobs (heading vs means, incl. the ㄹ-rule 지하철로), both from-to brackets (부터~까지 time, 에서~까지 space), 타다-takes-을/를 vs 로-means contrast, and the taxi words 여기에서 내려요; 3 gap items (three-way deixis, 에-vs-로 endpoint/heading, 핸드폰 Konglish). **94 tests, `validate:content`, build all green.** Totals: 258 checklist words, 8 Learn entries, 84 sentences — 7/24 Ring 1 vocab modules done. Next: M7 (Describing Things & Feelings — connectives).
- **2026-08-02 · Session 10 (Claude Code):** **M7 "Describing Things and Feelings"** (order 9, the map's 40-word module): the adjective flood organized around an assembled irregular-families table (regular / ㅂ / ㅡ-drop / 르 / ㄷ — every prior member called back, 쉽다·어렵다·슬프다 slotting into their families), colors as [hue]+색 copula nouns, feelings (incl. triple-duty 괜찮다 and the 심심하다-vs-재미없다 distinction), 사랑하다/웃다/울다, small-talk nouns (날씨, 기분), and the four connectives as gated phrase-class words (그리고/그런데/하지만/그래서 — they're vocabulary, not just glue). Sentences introduce the course's first **two-sentence units** (cause. 그래서 result — with tense agreement noted), welded -지만 (with the 바쁘지만-keeps-its-ㅡ footnote), the M1 arc-closer 시간이 많아요, and one-word sentences 사랑해요/괜찮아요?. Gap items: 괜찮아요's three jobs, 파란색 covering nature's green (파란불!), and the 있다/없다 adjective factory. **94 tests, `validate:content`, build all green.** Totals: 298 checklist words, 9 Learn entries, 98 sentences — 8/24 Ring 1 modules. Next: M8 (Routines & the Future), then the sound-changes interlude.
- **2026-08-02 · Session 11 (Claude Code):** **M8 "Routines and the Future"** (order 10): 39 words — 17 routine verbs + 늦다 (일어나다 through 출발하다, incl. 닦다 with 이 the tooth as a fourth-이 homograph, and 나가다 decomposed 나+가다), household/body nouns (방 finally official — the spacing joke's room — plus 손/얼굴/머리, 티비/게임/계획/꿈, 다음 주), and the frequency ladder 항상/보통/자주/가끔 + 일찍/먼저/나중 as gated words. The markdown's Part 1 is a **"day in Korean" narrative timeline** that uses every vocab-only verb once and plants -고 verb-linking as a preview for M10. Glue: progressive -고 있어요 (있다's fourth job, counted in the md), future -(으)ㄹ 거예요 with the vowel/consonant fork and 하다→할, contrast-은/는 named officially (오늘은 걸어요), 뭐 해요? teased for M9. 14 sentences run the three-tense skeleton (먹었어요/먹고 있어요/먹을 거예요) incl. futures on adjectives; gap items: -(으)ㄹ 거예요's plan-vs-probably blur, the 이 syllable party, and 빨리빨리. **94 tests, `validate:content`, build all green.** Totals: 337 checklist words, 10 Learn entries, 112 sentences — 9/24 Ring 1 modules; Band 1 grammar remaining: M9, M10 + sound-changes interlude. Next: sound-changes interlude, then M9 (Requests, Offers & Shopping).
- **2026-08-02 · Session 12 (Claude Code):** Two more Ring 1 units. **Sound-changes interlude** (order 11, vocab-free): the spelling-vs-physics frame, Rule 0 (only 7 batchim sounds), 연음 liaison (explains the app's own romanizations — muri, ilgeoyo), nasalization (끝나요→끈나요, 합니다→함니다), ㅎ's two vanishing acts (조아요/조타), light tensing, and the reassurance that the app's roms already encode all of it. **M9 "Requests, Offers, and Shopping"** (order 12): 38 words — money incl. the big Sino numbers 백/천/만 (만-units, never 일만), 사장님/손님 shop-theater roles, the give/receive axis 주다/받다 + humble 드리다, do-for-me verbs (도와주다/보여주다/바꾸다/계산하다/포장하다), counter phrases 어서 오세요/여기요/잠깐만요, and 다/더/조금(→좀)/같이 (with 같이=가치 pronounced per the interlude). Glue: the three-setting **주세요 machine** ([noun] / [noun+counter] / verb-아/어 주세요), -(으)세요's request job resolving M4's dual identity (and decoding 안녕히 가세요), -(으)ㄹ까요?/-(으)ㅂ시다 offers, and the price table. The markdown opens with the shop transaction as annotated theater script. 14 field-script sentences (물 주세요 → 드릴까요?); gap items: 가세요's two jobs, softener 좀, and 서비스. **94 tests, `validate:content`, build all green.** Totals: 375 checklist words, 12 Learn entries, 126 sentences — 10/24 Ring 1 modules; Band 1 needs only M10. Next: M10 (Can, Must & Because) completes the grammar engine.
- **2026-08-02 · Session 13 (Claude Code):** **M10 "Can, Must, and Because" (order 13) — Band 1 complete.** 36 words: the finished question-word kit (뭐/왜/언제/누구/어떻게/무슨 — with 어떻게=어떠케 as an interlude callback, 무슨 paying M5's 요일 IOU, and module-8.md's 뭐 pointer corrected from M9 to M10), self-referential study vocab (단어 — the app's name, with a wink note — 문법/뜻/시험/숙제/수업/연습하다), can-you verbs, 되다, 약 (decomposing M6's 약국), and the adverb kit 잘/천천히/다시/열심히/혼자/오래/곧. Glue: -(으)ㄹ 수 있다/없다 framed as ability-is-existence (있다-factory finale) with 못 as its M3 shortcut, -아/어야 돼요 with 안 돼요 the universal veto, and the because-pair -아/어서 (statements — 늦어서 죄송합니다) vs -(으)니까 (before requests/commands). The markdown closes with the full Band 1 engine inventory as a victory lap; the last sentence is 혼자 할 수 있어요. Gap items: way-exists ability, 안 돼요, and the 잘 못 해요 modesty deflection. **94 tests, `validate:content`, build all green.** Totals: **411 checklist words, 13 Learn entries, 140 sentences — 11/24 Ring 1 vocab modules; Band 1 (M3–M10 + 2 interludes) fully shipped.** Next: Band 2 in any order — M11 Weather, M12 Transport, M13 Home, M14 Health… — or a pause to actually try the app.
- **2026-08-02 · Session 14 (Claude Code):** Pushed the day's nine commits to github.com/nwilliams22/daneo (638759b..d078ed2), then opened Band 2 with **M11 "Weather and the Four Seasons"** (order 14): 38 words — seasons with their cultural signatures (벚꽃/장마/단풍 + the "fifth season" 미세먼지), sky nouns incl. the 눈 snow/eye homograph, 산/바다, season activities (휴가/방학 work-vs-school split, 스키, 눈사람 as a decodable M1-parts compound, Konglish 에어컨), weather verbs 불다/그치다, six weather adjectives (맑다 with its ㄺ-batchim liaison note), and the degree ladder 아주/너무/진짜/정말/얼마나. Grammar garnish: the **ㅂ-irregular family formalized** (rule + full roster + the 돕다→도와 and regular-입다 footnotes), weather-arrives (비가 와요 — no dummy 'it'), seasons-take-에. Sentences deliberately showcase Band 2's thesis — old glue, new fuel (M10's can-machine and -(으)니까+ㅂ시다 composing with weather words). Gap items: rain-comes, the 눈 syllable, 장마. **94 tests, `validate:content`, build all green.** Totals: 449 checklist words, 14 Learn entries, 154 sentences — 12/24 Ring 1 modules. Next: any Band 2 module (M12 Getting Around, M13 Home & Rooms, M14 Body & Health…).
- **2026-08-02 · Session 15 (Claude Code):** Codified Nick's two content-design principles into the CURRICULUM.md §4 contract — **spiral reminders** (warm-up box + ≥3 previous-module-payload sentences per module) refined by **blocks-never-assemblies** (all reinforcement in novel surface forms; no sentence repeats course-wide, now machine-enforced via the new `dup-sentence-text` validator rule + test; M11's warm-up reworked to fresh combinations and one M12 draft sentence changed from 비가 오니까 to 눈이 오니까 to comply). Shipped **M12 "Getting Around"** (order 15) under the new contract: 38 words (transit system with decomposable compounds — 지하철/정류장/갈아타다/막차/교통카드 — 기사님 and the title system, 번 the number-counter, 서울/부산, movement verbs incl. 걸리다 and 막히다, 빠르다 joining the 르-family, 빨리), garnish -(으)러 가다, 14 sentences incl. taxi/subway field scripts and three M11-machinery-in-fresh-form sentences; gap items 길이 막혀요 / 기사님 / 막차. Documented Nick's **"why was I wrong" feedback feature** (see Discovered work) for a future app session. **95 tests, `validate:content`, build green.** Totals: 487 checklist words, 15 Learn entries, 168 sentences — 13/24 Ring 1 modules. Paused at Nick's request (session limit); next: any Band 2 module (M13 Home, M14 Health, M15 School…) or the feedback feature.
- **2026-08-09 · Session 17 (Claude Code):** Built the **"why was I wrong" feedback layer** across all quiz surfaces. New pure lib `src/lib/feedback.ts` (16 tests): `diffTyping` aligns the typed answer against the correct spelling with Levenshtein (so a dropped syllable doesn't cascade) and decomposes substituted syllables into per-slot jamo differences; `jamoContrast` maps a jamo mix-up onto the app's confusable pairs (same group → contrast note attached, e.g. ㅐ-for-ㅔ gets the merged-sound note); `firstArrangeMismatch` finds the first wrong slot in anatomy arrange mode. New UI: `WhyWrong` (two-sided panel — "You picked" in clay explains the distractor, "The answer" in teal explains the correct item) and `TypingFeedback` (colored per-syllable diff of answer vs typed + "what went wrong" list). Wired into: confusables quiz (wrong picks now hold for the panel with a Next button instead of flashing past at 1300ms; correct keeps the 650ms auto-advance), gap quiz (picked meaning shown as belonging to its own expression), anatomy arrange (slot-N line with role colors), typing drill, and the Review session (all four ChoiceQuestion kinds via a new `explainWrong` prop + the typing question — glyph kinds share one builder since confusable/font rows have the same shape). Correct answers keep their old feedback everywhere. **111 tests green, `validate:content` green, lint clean, `npm run build` green.** Still open from the sketch: translator-powered explanations for free-form Explore input. Same session, after pushing: **M13 "Home and Rooms" (order 16)** under the contract — 39 words (the decodable-compound home: 침실/냉장고/세탁기/옷장/열쇠 all built from owned or in-module parts; the 아파트 system with 층 as a counter and the skipped-4th-floor note; culture anchors 현관/바닥/이불 wired to the 온돌 story; household verbs incl. ㅡ-drop 끄다 and law-abiding 닫다; an adjective set that slots into every irregular family — ㅂ-irregular 어둡다/더럽다/시끄럽다 vs regular 좁다, double-batchim 밝다/넓다 as live sound-interlude exhibits; determiner-style 새), glue -기 전에 / -(으)ㄴ 후에 with the noun form decoding M5's 오전/오후 retroactively, 전에/후에 as particle-class entries; 14 sentences (three M12-machinery recycles: 새 집을 보러 가요, 쓰레기를 버리러 나가요, 지하철역까지 오 분 걸려요; apartment-listing bingo 좁지만/엘리베이터가 있어요; the 온돌 payoff 겨울에 바닥이 따뜻해요); gap items 집들이 / 온돌 / 집에-가고-싶어요-as-exhaustion. Also this session: **code-review-graph integration** (real post-cutoff tool, verified on PyPI/GitHub after an initial wrong "doesn't exist" call) — MCP server, session hooks, pre-commit graph check, graph built (91 files/461 nodes/4049 edges). **111 tests, `validate:content`, build all green.** Totals after M13: 526 checklist words, 16 Learn entries, 182 sentences. Then **M14 "Body and Health" (order 17)**: 38 words organized as a deliberate homograph festival (눈 eye/snow, 열 fever/ten/open-family, 병 illness/bottle with 병원 decomposed, 팔 arm/eight, 다리 leg/bridge — plus sound-twin 낫다/낮다 caught by the validator and shipped as `w_natda_recover`), decodable compounds 코피/눈물, the ㅅ-irregular family opened by 낫다 (나아요/나으세요), ㅡ-drop patriarch 아프다 finally official, glue -지 마세요 (×3 in sentences), sickness frames (감기에 걸리다 — M12's 걸리다's second job; 열이 있어요; [part]가 아파요), M13 recycles ×3 (약을 먹은 후에 푹 쉬세요, 자기 전에 이를 닦으세요, 운동한 후에 물을 마셔요); gap items 몸살 / 죽겠어요-hyperbole / 손이-크다 body-idioms. Per Nick's mid-session questions, **the sound interlude gained Rule 5** — plain-consonant voicing (김치→Kimchi, 고기 = ko-gi, the missing piece he spotted) — and Rule 1 gained the batchim-ㅇ-never-slides exception; per his feedback the **§4 contract was softened**: identical sentences stay validator-forbidden, phrase-level overlap is fine when natural. **111 tests, `validate:content`, build green.** Totals after M14: 564 checklist words, 17 Learn entries, 196 sentences. Then **M15 "School and Studying" (order 18)**: 38 words — the school ladder as self-building compounds (초등/중/고등/대학교, 학년 with its live nasalization, M5's 반 gaining the homeroom job, 학원 with the second-school-day culture note), classroom kit (지우개 joining M13's 베개 in the -개 tool-suffix family, 공책 = blank-book), subjects, the right-and-wrong verbs (맞다/틀리다 — the app's own feedback loop, 물어보다, 외우다, sound-twin 잊다/있다), 게으르다 joining the 르-family, 힘들다 decomposed from M14's 힘; glue -기 시작하다 shown in three tenses (배우기 시작했어요 — true of the learner — / 오기 시작해요 / 시작할 거예요), reusing M13's -기; M14 recycles ×3 (교실에서 자지 마세요, 숙제를 잊지 마세요, 눈이 아파서 책을 안 읽어요); gap items 시험을-보다 (structure), 수능 (the exam that stops the nation), 화이팅. **111 tests, `validate:content`, build green.** Totals after M15: 602 checklist words, 18 Learn entries, 210 sentences. Then **M16 "Work and the Office" (order 19)**: 38 words — the 근-duty family narrating the workday (출근/퇴근/야근), the 실-room family gaining 사무실/회의실, job-사 gaining 변호사, the 님-ladder gaining 부장님, decodables 월급 (month-pay)/회식 (gather-eat)/출장, agency pairs (끝나다/끝내다, 늦다/지각하다, 틀리다/실수하다), backwards-필요하다 on the 있어요 chassis, and the long-overdue **이거/그거/저거 pointing trio** completing M6's place-trio geometry; glue -아/어 보다 as 보다's third career (이거 먹어 보세요 / 말해 보세요 / M15's 외우다 through the try-machine); M15 recycles ×3; gap items 눈치 / 수고하셨습니다 / 월화수목금금금. The dup-sentence validator earned its keep again — first-draft 다음 주부터 휴가예요 already existed in M11 and was rewritten (the replacement's note tells the story). **111 tests, `validate:content`, build green.** Totals after M16: 640 checklist words, 19 Learn entries, 224 sentences. Then **M17 "Hobbies and Sports" (order 20)**: 38 words organized by the suffix economies — -구 ball family (축구/야구/농구), -방 room economy (노래방 with the 회식-round-two callback), -치 incompetence set in the gap deck, verbs sorted by physics (치다 strike-play, 찍다 stamp, 춤을 추다 like 그림을 그리다), 잘하다/못하다 fusing M10's adverbs into verbs, plus overdue basics 제 (my) and 많이 (finally — said 마니 per the interlude); glue **-는 것** taught through 것's 이거 disguise from M16 (요리하는 것을 좋아해요 / 사진을 찍는 것이에요 / nominalizer feeding M8's progressive), with 것 as a particle-class entry; M16 recycles ×3 (팀, 회식 후에 노래방, 쳐 보세요); gap items -방 economy / 음치·몸치·길치 / 대박. **111 tests, `validate:content`, build green.** Totals after M17: 678 checklist words, 20 Learn entries, 238 sentences. Then **M18 "Restaurants and Ordering" (order 21)**: 38 words — menus decoded by cooking verb (떡볶이=떡+볶다, 비빔밥=비비다+밥, 삼겹살=three-layer-flesh, 돼지고기/소고기 animal+고기, the 장-paste family), tableware with etiquette baked into notes (metal 젓가락, the spoon that stays, 그릇 that doesn't lift), a kitchen's worth of new ㅂ-irregulars incl. the VERB 굽다, precision pairs 뜨겁다/덥다 and 차갑다/춥다, 배달 culture, 안주/건배/맛집/혼밥-adjacent vocab; glue = **the meal formulas as grammar-in-culture** — 잘 먹겠습니다/먹었습니다 taught as a -겠-/-었- minimal pair (first -겠- sighting, inside a memorized formula) + the assembled ordering arc; M17 recycles ×3 (축구 경기 후에 치킨을 시켜요 — the 치맥 supply chain, 비비는 것이 중요해요, 혼자 먹는 것도 괜찮아요); gap items 식사하셨어요?-as-greeting / 혼밥 / 이모. Validator caught two dup-ids (계란/식사 already in M3) — swapped for 김 (김밥 decomposed, with the 김치-isn't-this-김 warning) and 두부. **111 tests, `validate:content`, build green.** Totals after M18: 716 checklist words, 21 Learn entries, 252 sentences. Then **M19 "Friends and Casual Speech" (order 22)** — 반말 in full, completing the register idea Nick flagged on day one: **all 14 sentences are in 반말** (the sentence set IS the demonstration), the markdown leads with WHO-gets-반말 sociology before mechanics (drop-the-요, 이야/야 casual copula, -자 propositive, -지 마, name vocatives 아/야, the full formal/polite/casual ladder table closing M4's arc), pronouns 너/내/네-said-니 join M1's waiting 나; 38 words incl. 반말/존댓말 themselves as decodable compounds, friendship nouns (우정 wired to the 정 gap item, 추억, 마음, 동갑), fallout-and-repair verbs (싸우다/화나다-as-weather/미안해-ladder), dating trio 데이트/커플/솔로 with 사귀다/헤어지다/썸; M18 recycles ×3 incl. the deliberate register-pair 외식해요→외식하자; gap items **친구=same-age-peer** (why Koreans ask your age), **정**, **썸 타다**. **111 tests, `validate:content`, build green.** Totals after M19: 754 checklist words, 22 Learn entries, 266 sentences. Then **M20 "Phones, Internet, and Messages" (order 23)**: 38 words — digital verbs taught as recycled physical metaphors (올리다 raise-to-upload, 지우다 finally explaining M15's 지우개, 걸다 hang-a-call revealing M12's 걸리다 as its passive cousin, 끊다 cutting calls and M14's cigarettes, 저장 refrigerating data with 냉장고's 장), self-assembling compounds (전화번호, 비밀번호 = M19's 비밀+번호, 영상통화), Konglish corner (셀카 coined before 'selfie', 노트북, 에스엔에스, phone-only 여보세요 from 여기 보세요); glue **-(으)면** with a composition section (-(으)면 안 돼요 must-not, +can-machine, +future) — six conditional sentences total; M19 recycles ×3 (문자 봤어? 답장해! at texting speed, 연락하면 놀 수 있어요, 비밀번호); gap items **카톡** (the national OS), **읽씹** (left-on-read, timestamped), **인증샷** (the proof-photo culture). **111 tests, `validate:content`, build green.** Totals after M20: 792 checklist words, 23 Learn entries, 280 sentences. Then **M21 "Clothes and Shopping II" (order 24)**: 38 words built on the **wear-verb taxonomy** (입다 body / 신다 feet / 쓰다 head — its FIFTH job / 끼다 fitted / 하다 accessories, one 벗다 undoing all), clothing suffixes -복 (교복/수영복/한복), -화 (운동화), -걸이 (목걸이 = M14's 목 + M20's 걸다 — the two-module compound), 잠옷/청바지/원피스 decodables, weight pair 가볍다/무겁다 joining the ㅂ-family; glue **-아/어 보이다** as 보다's fourth career (멋있어/피곤해/어려 보여요 — the compliment engine) plus the fitting-room arc (입어 보세요 → 어울려요 → 안 맞아요 giving M15's 맞다 its fit job → 깎아 주세요); M20 recycles ×3 (집에 오면 갈아입어요 — hinge into M12's 갈아-, 비싸면 안 살 거예요, 인터넷에서 사면 싸요); gap items 옷이 날개다 / 명품 / 커플룩. Validator caught 현금 (m9 dup) → swapped for 넥타이; 좀 gates via M9's w_jogeum. **111 tests, `validate:content`, build green.** Totals after M21: 830 checklist words, 24 Learn entries, 294 sentences. Then **M22 "City and Nature" (order 25)** — the LAST module with new glue: comparatives 더/[loser]보다/제일 (with the 보다-PARTICLE as the 보다-syllable's fifth and funniest job — "fully unionized"), 제일 decomposed as number-one via M2's Sino 일, and 구경 as looking-made-leisure; 38 words with the homograph-radar finale (새 bird vs new, 풀 grass vs glue, 물고기 water-meat), the interlude's promised 고양이 finally landing, 한강 as word AND gap item; sentences settle real rivalries (서울>부산, 지하철>버스, 고양이>강아지 via M13's 조용하다) and end on 우리 엄마 요리가 세상에서 제일 맛있어요 + the three-band rainbow sentence (그친 후에 무지개를 봤어요); M21 recycles ×3; gap items 한강-as-living-room / 꽃구경·단풍구경 / 우물 안 개구리. One gating fix: 요리-the-noun gates via w_yorihada. **111 tests, `validate:content`, build green.** Totals: 868 checklist words, 25 Learn entries, 308 sentences. *(Correction, same session: first draft called M22 "the last new glue" — wrong per the map; M23–M26 still carry light garnishes: -(으)면 돼요, the -(으)ㄴ/-는 noun-modifiers, 년/월/일 dates + -(으)ㄹ 때, and -네요 for the capstone. M22's md was amended.)* Then **M23 "Travel and Asking the Way" (order 26)**: 37 words — the compound machine does tourism (여권 = travel + M5's book-counter 권 promoted to documents, 관광객/관광지, the -관 public-building suffix, 바닷가 = M11's sea + edge, 온천 = 온돌's warm + spring, 사거리 = four-streets), the raw 쪽 direction-maker retroactively decomposing M6's 왼쪽/오른쪽, the 돌아오다/돌아가다 return geometry on M6's 오다/가다 compass, and 지내다 surfacing from inside M1's 잘 지냈어요 after 22 modules; glue **-(으)면 돼요** taught as M20's hinge + 되다 with the polarity flip from 안 돼요 (three just-do-X sentences chaining directions); the asking-the-way kit assembled from owned parts; M22 recycles ×3 (보다-comparison on M12's tickets, 구경 at the palace, 제일 for Busan's beaches); overdue adverbs 벌써/거의; gap items 금강산도 식후경 / 집 떠나면 고생이다 / KTX. **111 tests, `validate:content`, build green.** Totals: 905 checklist words, 26 Learn entries, 322 sentences. Next: M24 Opinions & Modifiers (-(으)ㄴ/-는), M25 Dates & Life Events, M26 capstone — then the Ring-1-done milestone (NIKL import + coverage script).
- **2026-08-10 · Session 18 (Claude Code):** **M24 "Opinions and Modifiers" (order 27)** — the noun-modifying **-(으)ㄴ/-는** ("the turn-around badge"), Band 2's biggest remaining syntax unlock, taught as four moves: adjectives -(으)ㄴ (with ㅂ-family -운 and the 있다/없다 exception squad taking -는: 맛있는/재미있는), present verbs -는 (ㄹ-drop 아는/사는; M17's -는 것 decoded as this badge + thing), past verbs -(으)ㄴ (본/산/만든/들은; M13's -(으)ㄴ 후에 decoded retroactively), and the kind-of words 어떤/이런/그런/저런 from the ㅎ-adjectives — closing two Band-1 cold cases (그런데 = 그런+데, 그래서 = 그렇다+아서, 어떻게 = 어떻다's adverb) — plus a teaser box for the third badge -(으)ㄹ (already inside M8's 먹을 거예요 and M10's 할 수 있어요; full debut at M25's -(으)ㄹ 때). The power-move reveal: whole clauses wear the badge (마음이 착한 사람) — Korean's who/that/which. 38 words: talk nouns with the compound radar working overtime (오해 = 오+이해's 해, 대화 = 대+전화's 화, 반대 flips 대화's 대, 진심/관심 share heart-심, 소문 carries 신문's hear-문, 옛날 said 옌날), the same/different set (같다 finally decoding M9's 같이 as its adverb; 똑같다 with M23's 똑; 다르다 joining the 르-family with the 다른=other note), judgment adjectives (착하다-nature vs 친절하다-behavior, 무섭다 scary-and-scared, 젊다's ㄻ liaison exhibit), and the hedge kit (그냥 — the gap deck's oldest resident joining the checklist — 아마/물론/혹시/서로/글쎄요/솔직하다). Two old IOUs paid: M10's 생각하다 note promised 좋은 생각이에요 parsed in M24 (it's sentence 1), M12's 곳 promised 좋은 곳. 14 sentences incl. M23 recycles ×3 (관광객이 많은 곳은 항상 복잡해요, 여행에서 산 기념품이에요, 모르면 물어보면 돼요 at double -면) and the 왜 좋아해요?/그냥 좋아해요 Q&A unit; gap items 말도 안 돼 (fully decodable: 말+도+안 돼) / 틀려요-said-for-달라요 (the native blur the learner now out-precisions) / 아는 만큼 보인다 (the module's own badge in a proverb). The dup-id validator earned its keep again: first-draft 어리다 already shipped in M21 — swapped for 솔직하다, with 젊다's note pointing at M21's word. **111 tests, `validate:content`, build all green.** Totals after M24: 905 checklist words, 27 Learn entries, 334 sentences (recounted from modules.json — earlier log running-totals had drifted). Then **M25 "Dates and Life Events" (order 28)**: the date machine [Sino]년 [Sino]월 [Sino]일 assembled entirely from M2 parts (big-to-small order, 유월/시월 sanded smooth, the 일 triple homograph one/work/day, asking machines 몇 월 며칠이에요?/생일이 언제예요?) and **-(으)ㄹ 때** — M24's teased third badge landing on schedule: bare noun+때 (추석 때/그때), verb+badge+때 (어릴 때 with M21's 어리다, 있을 때, ㄹ-stems don't double: 살 때), then the badge before ANY noun (할 일, 먹을 것) closing with the full X-ray of M8's future (떠날 거예요 = badge + 거(것) + 예요 — all three badges now named, every old mystery assigned an owner). 38 words: the year-line 작년/올해/내년 (내일's coming-내 decode) + 지난주 (M12's 지나다 wearing M24's past badge, fused into vocabulary), the 명절 culture set (설날/떡국-makes-you-older, 추석/송편, 연휴, couple-holiday 크리스마스), the life-event circuit (결혼식 with the -식 ceremony suffix, 잔치 paying M22's 돌잔치 IOU, 신혼여행 = 신문's new-신 + 결혼's 혼 + 여행, 태어나다/결혼하다/모이다), the -날 holiday shelf (한글날 said 한글랄 — the app's own holiday, 어버이날), formula parts 새해/복, homograph 초 (candle/second), and 미래/인생/앞으로 (앞+으로 = toward-the-front in time). M24 recycles ×3 (아주 특별한 날이에요 paying M24's own 특별하다 IOU, 지난주 결혼식 어땠어요?, 젊을 때 여행을 많이 하세요 closing the module as parting advice); two fixed-formula sentences by design (생일 축하해요 said 추카, 새해 복 많이 받으세요 fully decodable). Gap items: 미역국을 먹다 (birthday tribute / exam jinx — slippery seaweed), 돌잡이 (the baby picks its future), 백일 (Korea counts what it treasures, in days). **111 tests, `validate:content`, build all green.** Totals after M25: 943 checklist words, 28 Learn entries, 348 sentences. Then **M26 "Korea and Culture" (order 29) — the Ring 1 capstone**: glue **-네요** taught as reporting-vs-noticing (맛있어요 files a report, 맛있네요 just found out — eyebrows up), with the honorific combo 한국어를 정말 잘하시네요! flagged as the compliment Korea hands every learner (replies provided: the gap deck's 잘 못 해요 or 아직 배우고 있어요), plus "The engine, complete" — the Ring 1 glue inventory victory lap. 38 words: the nation's shelf (문화 with the writing-문-not-door-문 radar, 전통/시대/조선, 세종대왕 = 세종+big-대+왕, 태극기, never-wilting 무궁화, and **한글 itself finally a checklist word** 26 modules after the learner started reading it), the exports (태권도, 한류 said 할류, 케이팝, UNESCO-listed 아리랑 and 김장), the untranslatables going official (M19's gap 정 → w_jeong_word, 예의, 분위기, the 절 bow/temple homograph), learner-meta words (언어/발음/실력/사전/목표/자신 있어요), overdue basics 이제 (now-vs-before) and 요즘 (built on M23's 지내다 small talk), 첫눈 romance culture, 막걸리 with the rain-pairing law, and verbs 지키다/놀라다 (matched set with -네요)/변하다/노력하다/존경하다 + adjectives 신기하다/다양하다/자랑스럽다 (ㅂ-family to the last). 14 sentences that deliberately mine every band — the four-band showpiece 설날 때 입는 한복이 정말 예쁘네요 (M25 때 + M24 badge + M21 한복 + M1 예쁘다 + -네요), **세종대왕이 한글을 만들었어요** (the first reading's story finally sayable), the 김장 sentence chaining M13 전에 + M25 모이다 + M10 -아서, and the finale pair 이제 한국어로 이야기할 수 있어요 (M10's can-machine reporting on itself — true, which is the point) → **한국어 공부는 이제 시작이네요**. Gap items: 시작이 반이다 (the capstone's own blessing), 고생했어요 (praise-the-struggle culture), 김칫국부터 마시다 (M6's 부터 doing idiom work). M25 recycles ×3 (설날 때, 십이월이네요, 비가 올 때 막걸리를 마셔요). **111 tests, `validate:content`, build all green.** Final Ring 1 totals (verified against modules.json): **981 checklist words — the CURRICULUM budget predicted ~980, on target — 29 Learn entries, 362 sentences, 92 gap items; all 26 vocab modules + 3 interludes shipped.** Remaining Ring-1 line items: the NIKL import + coverage script milestone, and the living slang appendix S1. *(Both moved same-session — see below.)* **Same session, after pushing:** shipped the **NIKL milestone** — the 2003 xls fetched live from korean.go.kr (652KB, file dated 2003-05-19), converted verbatim to `reference/nikl-5965.tsv` with KOGL Type 1 attribution in reference/README.md, plus `npm run coverage:nikl` (scripts/nikl-coverage.ts): grade counts A=982/B=2,111/C=2,872 confirm the ring estimates; coverage lands at **65.7% of grade A** (587/894 distinct headwords) + 243 B + 55 C + 105 beyond-list words, and the 307 grade-A gaps print ranked by frequency — countries (미국/일본/중국 all rank-0), common verbs (나오다/들다/가지다/나다), and written-register connectives (그러나) head the debt list, now a checklist item. Then built Nick's **module-end tests** (idea arrived mid-session, howtostudykorean unit-test style): new pure builder `src/lib/moduleTest.ts` (15-question sample per attempt — 4 ko→en vocab MCQs, 4 en→ko picks, 3 typing, 4 sentence translation-picks closing the test; module-internal distractors; retakes re-sample; 10 new tests), new **`word` DrillKind end-to-end** (types + zod + a WordMeaningQuestion component + review-queue rendering + dashboard labels — vocab MCQs now first-class citizens of the FSRS funnel), the shared question components (ChoiceQuestion/TypingQuestion/NextButton/glyphExplainWrong) **extracted from ReviewSession into `drills/engine/questions.tsx`** so tests and review render identical UX, Dexie **v2** (`moduleTests` table — best score sticks, attempts counted, recorded from the final answer event, never a render effect), export/import round-trips the new table (optional in zod, so old backups still import), route `/learn/:moduleId/test`, a test CTA card at the end of every vocab module page, and best-score chips on the Learn cards (✓ at the 80% pass mark). Also logged Nick's content leads (abbreviations/준말, Konglish-as-a-system, formal/archaic connectors) into Discovered work. **121 tests green (10 new), `validate:content`, build, lint clean.**
- **2026-08-02 · Session 16 (Claude Code):** Quick reorder per Nick after first app test-drive prep: **the Hangul history reading now opens the course** (order 1; Module 1 becomes order 2) — the design story is a mnemonic kit that pays off most BEFORE learning the letters. History md gained a "Next: Module 1" hand-off; CURRICULUM.md Band 0 table updated. Word-gating unaffected (history carries no vocab; relative vocab-module order unchanged). **95 tests, `validate:content`, build green.** Follow-up from Nick's first screenshot: the Learn card eyebrows numbered by list position, so readings shifted every module's number off its name ("MODULE 2" over "Module 1 — …"). Fixed per Nick's pick: **vocab modules and readings number themselves separately** (Module 1–12, Reading 1–3 — so every "Module N" reference in the course prose stays true and future interludes can't reshuffle), and the redundant "Module N — " prefixes were stripped from all module titles in modules.json (eyebrow is now the sole number).
- **2026-08-22 · Session 22 (Claude Code):** Batch 4 opened: M49–M51 slices reserved (112 ledger rows — 107 B, 4 C, and 자동차 as a deliberate grade-A-debt payment), briefs written with pre-flagged NIKL sense collapses (지구/철/지방/지나치다/북/팬/프로/가사), SHARED-BRIEF canon updated with the M46–M48 glue, and the verified-merged batch-3 draft scratch files removed. Then **M51 "Turn It Up" (order 59, ring 2)** shipped from the parallel-drafted bundle: sound and music as owned machinery turned up — the welded direction compounds (들려오다 = M36's 들리다 + 오다, 흘러나오다 = M35's 흐르다 + M28's 나오다, 들려주다 radar'd as M37's causative + M9's -아/어 주다), 치다's percussion empire (소리치다/박수/북/큰소리치다 bluster), the Konglish converter shelf with 탤런트 joining the false-friend file, and the stadium (경기장/대회/올림픽 1988/월드컵 2002/씨름/우승-vs-이기다). Glue **-죠** pays the 준말 interlude's verbatim IOU and completes M42's set as the knowledge triangle (-잖아요 remind / -거든요 inform / -죠 confirm). Five two-words-one-spelling radars (북/北, 팬/pan, 프로 ×2 jobs, 가사 lyrics/housework, 탤런트). IOUs paid: M48's 녹음→녹음하다, M32's 프로그램→프로 clip, M31's 대한민국→the 대~한민국 gap item, M23's 광장→the 2002 celebration sentence. 36 words (all slice, zero garnish), 8 sentences, 3 gap items (십팔번 / 대~한민국 / 박수 칠 때 떠나라). **124 tests, validate:content, build all green.** Grade-B taught 872 → 906 (45.4%).
- **2026-08-22 · Session 22 (cont.):** **M50 "The Moving City" (order 58, ring 2)** shipped: the city as a system keeping "two sets of books" — spoken vs written registers as the module's thesis (차/자동차/승용차, 기차/열차, 지하철/전철, 여기저기/곳곳, 가다·있다 vs 향하다·위치하다) — plus debt-payment day: M38's 도로 note promised 고속도로, M36's 사고 note pre-built 교통사고, M48's 대중 note pre-assembled 대중교통, M37's 주차장 releases 주차, and **자동차 pays its grade-A missing-tail debt** with the 自動車 hanja poem (자전거 = self-TURNING cart confessing alongside). Twelve-verb motion engine (움직이다/향하다/나서다/옮기다/건너가다/오가다/들어서다/둘러보다/다가오다/멈추다/지나치다/부딪치다) with the stop-shelf sorted (그치다 weather / 세우다 driver / 멈추다 anything). Glue **-(으)려고 (하다)** in three sentences pays module-12.md's verbatim fine print ("purposes wait for later modules") and radars against M44's -기 위해(서) as the register pair. Sense collapses run: 지방/脂肪, 지나치다 walks-past-AND-overdoes (+ sentence pun), 전철 vs 지하철. Review fixes: one misattribution (빨리빨리 gap is M8's, not M12's), M50's what's-next re-aimed forward (M49 precedes it in Learn order). 길치 gap candidate correctly skipped — M17's g17_chi already files it. 37 words (all slice incl. the A-debt, zero garnish), 8 sentences, 2 gap items (모로 가도 서울만 가면 된다 / 발 디딜 틈이 없다). **124 tests, validate:content, build all green.** Grade-B taught 906 → 942 (47.2%).
- **2026-08-22 · Session 22 (cont.):** **M49 "Reading the Sky" (order 57, ring 2)** shipped — batch 4 reservation fully cashed. Nature and weather one register deeper, organized as four machines: the **해-triple** (햇빛 see / 햇살 slant / 햇볕 warm, welded with M40's linking-ㅅ; the 1998 햇볕 정책 as culture anchor), the **hanja thermometer** (기온 = 공기's 氣 + 온천's 溫; 온도 adds 정도's 度 — sky's number vs everything's number), the **ㅎ-color table** (파랗다/하얗다/까맣다/노랗다/빨갛다 retro-decoding M7's -색 nouns, joining M24's 어떻다 / M29's 그렇다 family; 푸르다 taught as the course's first 러-irregular, cashing M7's 파란불 gap tease), and the **folklore zoo** (호랑이 곶감 / 곰 paying M40's 마늘-note 단군 bear / 토끼 in the moon; 날개 pays M21's 옷이 날개다 + M28's 날다-note IOU). Glue **-겠-** named at last in all three jobs — evidence-inference (a 합니다체 TV-forecast sentence), the volunteer's pledge (retro-decoding M18's 잘 먹겠습니다 and M28's 다녀오겠습니다), and softened knowing (알겠습니다/모르겠어요, previously only glimpsed in M29's 아-note). Sense collapses: 지구 地球/地區, 철 season/철들다/鐵 (cashing M6's 지하철 note). Review: one embellishment softened (M28's 날다 note "promised" → "pointed back at"), all quoted-promise claims grep-verified verbatim. 39 words (all slice incl. 3 C-grade storm words, zero garnish), 8 sentences, 3 gap items (호랑이도 제 말 하면 온다 / 더위·추위를 타다 / 호랑이 담배 피우던 시절). **124 tests, validate:content, build all green.** Grade-B taught 942 → 978 (49.0%) — **batch 4 complete: M40–M51 = twelve Band 5 modules shipped.**
- **2026-08-23 · Session 23 (Claude Code):** Resumed batch 5 after the session-limit pause killed all three drafters mid-write (M52's bundle survived complete; M53 had only words.json; M54 lacked md/meta — both agents resumed via SendMessage with context intact and finished their files). **M52 "There and Back" (order 60, ring 2)** shipped: the trip end to end — the 예- booking desk (예약/예매하다/취소하다 with the 확인/취소 button pair), the lodging ladder (호텔→여관, 머무르다-vs-묵다 radar — the brief guessed 묵다 untaught, verification found it in M23), the native 흘-family day-counts (이틀/사흘 with the real Aug-2020 사흘-trends-nationally anecdote/열흘 + 모레/엊그제 completing the day-line), the take/bring grid (things ride 가지다, people 데리다, grandmother M47's 모시다), the post shelf paying M27's 우체국-note IOU verbatim (소포/엽서/우표 + M40's 부치다 mail shift), and the overseas shelf (교포/유학생 paying M44's "may be your own job title" quote/귀국하다). Glue **-아/어 버리다** named at last: dismay (기차를 놓쳐 버렸어요) and relief (예매해 버리세요) settings, retro-decoding M20's 잃어버리다/잊어버리다 fossils whose note called 버리다 "an oops-completely auxiliary" verbatim. Review fixes: 3 FAIL-level attribution slips (M6-compass phrasing, 국-radar re-aimed at M27's 우체국 triage, 도착→도착하다) + two -아서 phrasings the pattern-checker misread; also fixed a pre-existing shipped typo (가져오다's note said "M24's 가지다"; 가지다 is m28). 35 words (34 slice + 배웅 garnish), 8 sentences, 3 gap items (금강산도 식후경 / 집 떠나면 고생이다 / 바가지를 쓰다). **124 tests, validate:content, build all green.** Grade-B taught 978 → 1,012 — **past 1,000 and past HALF the B-list (50.7%)**.
- **2026-08-23 · Session 23 (cont.):** **M54 "Under One Roof" (order 62, ring 2)** shipped: the house RUN, not just built — 짓다 (rank 247) as the maker-verb heavyweight and the ㅅ-irregular family's named third member (낫다/젓다/짓다: houses, rice, names, faces, prescriptions all get built), 이사 landing under M13's note that pre-taught it verbatim, the wash-house economy (세탁 finally beneath 세탁기/세탁소, chore engine 설거지/빨래/치우다/정리), the vertical apartment (위층/아래층/옥상 feeding the 층간 소음 gap item), the 새/옛/헌 determiner shelf completing, and the fan-death legend under 선풍기. Glue **대로** pays M33's 순서-note receipt by name ("대로 arrives later in Ring 2" — quoted verbatim), retro-cites M39's 법대로, lands in two settings plus all three fossils (그대로/마음대로/제대로 as slice words), and radars boulevard-大路 via M31's 종로 note. Mandatory collapses run: 가구 家具/家口, 마당 yard/scene, 수돗물-수도 vs capital-수도 (whose note pre-taught 수돗물 verbatim — another receipt). Review: one voice fix (what's-next re-aimed at the long tail). 39 words (38 slice + w_p_daero particle entry, zero garnish), 8 sentences, 2 gap items (층간 소음 / 이웃사촌 — 집들이 correctly skipped, already g13_jipdeuri). **124 tests, validate:content, build all green.** Grade-B taught 1,012 → 1,048 (52.5%).
- **2026-08-23 · Session 23 (cont.):** **M53 "The Waiting Room" (order 61, ring 2)** shipped — **Band 5's named menu and the Ring 2 glue checklist are both now complete.** The patient's register: the 痛-family opens (두통/고통 with the 복통/치통 mold named), the 원-arc bookends (입원/퇴원 on M12's 入 and 퇴근's 退, like M44's 입학/졸업), the joint machine (손목/발목 = neck-finding, extending 목걸이's compounds), register ladders as the module's thesis (이/이빨/치아, 몸/신체, 죽다/돌아가시다 — "picking the wrong rung is the real malpractice"), the trajectory trio (좋아지다/나빠지다/심해지다), the 禁-family vs gold-金 radar, 몸살 as the untranslatable legitimate excuse, and 암/죽음 handled factually and humanely per the brief. Glue **-는데/-(으)ㄴ데** — grep-proven ZERO occurrences in 52 modules of shipped content — taught as a full Part in its natural habitat (the doctor's office): background-setting, soft contrast vs -지만, and the trailing -는데요 landing; origin story rides M24's 그런데 = 그런+데 cold case, and slice word 근데 (rank 563) carries the glue in its tail. Garnish: 편찮다 pays M47's ladder forward. IOUs cashed verbatim: M14's s14_no_smoking note ("read it off every wall in Korea as 금연"), M36's md 되다-list (걱정되다), M7's 그런데 note ("shortens to 근데 in speech"), M10's 쓰다 bitter-sense flag (gap item). Review: one gloss-tag style fix ([hon-subj]→[hon.subj]), what's-next re-aimed. 38 words (35 B slice incl. 근데 + 퇴원/어지럽다 C + 편찮다 garnish), 8 sentences (4 exercise the glue), 3 gap items (병 주고 약 준다 / 입에 쓴 약이 병에는 좋다 / 몸이 천 냥이면 눈이 구백 냥). **124 tests, validate:content, build all green.** Grade-B taught 1,048 → 1,083 (54.3%) — **batch 5 complete: Band 5 = fifteen modules, M40–M54 all shipped.**
- **2026-08-23 · Session 23 (cont.):** **M56 "The Written Verbs" (order 64, ring 2, band 6)** shipped: the news-register verb engine, organized as one last masks-off sweep — 밝히다 = 밝다 + M37's 히, 일으키다 = 일어나다 transitivized, 나타내다 = 나타나다 + 내다, 알려지다 = 알리다 + -아/어지다, 늘어나다 completing the 늘다/늘리다 triangle — plus the officialdom frames (에 의하면/에 의해서 vs M36's spoken 한테-agent; 에 관해서 beside M32's 에 대해서) and the connective shelf extending S2 (또한/한편/혹은 — S2's 또는 note's "literary twin 혹은 haunts older books" paid verbatim). 갖다 lands as its own rank-190 headword cashing M28's "Spoken Korean squeezes it to 갖다" receipt; register pairs as thesis (사용/이용, 발달/발전, 끝나다/끝내다/마치다, 나다/발생하다 side by side in one sentence pair). Agent corrected the brief in four grep-verified places (벌다 is M16 not M43; 알아보다/찾아보다 untaught; 모임/bare-일 untaught — examples rerouted). Review: 9 morpheme-phrasing fixes (bare 되다/에/는 possessives the pattern-checker misreads), all quote receipts verified verbatim incl. M32's "ID cards" line. 35 words (all slice, zero garnish per the Band 6 rule), 8 sentences (2 frames, 2 live X-rays, 4 spoken), 3 gap items (시작이 반이다 / 티끌 모아 태산 / 소 잃고 외양간 고친다). **124 tests, validate:content, build all green.** Grade-B taught 1,083 → 1,118 (56.0%).
- **2026-08-23 · Session 23 (cont.):** **M55 "The Little Words II" (order 63, ring 2)** shipped — **Band 6 opens.** Frequency itself as the theme: 데 (rank 62, the highest-frequency untaught word in the language) headlines the dependent-noun drawer (데/뿐/터/듯이/식/외/간 + counters 군데/대/편), taught as four factories — the drawer itself (with the verified origin story: M24's 그런 note confessed 그런데 = 그런+데, and M53's -는데 is that noun fused into glue), the determiner drawer declared full (온/맨/딴/단/각/몇몇 joining 새/옛/헌), the 준말 press (이·그·저 애 → 얘/걔/쟤 via M47's 애; run backwards, 그러하다 → M29's 그렇다), and the estimate-welds (한두/두세/서너 on M5's counter-forms — "the weld is the about"). Glue **-(으)ㄹ 줄 알다/모르다** with the mistaken-belief flip (비가 올 줄 알았는데 눈이 왔어요), radared against M10's actual shipped sentence 저는 운전할 수 없어요. Homograph density record: 줄 rope/row/know-how (both B senses), 간 ×3, 편 ×3, 대 ×3 (paying M46's 년대-note "a few shelves down from here" verbatim), 온 paying M53's 온몸-note receipt two days after it was written. Review: one genuine misattribution fixed (다른-the-determiner is M29's, not M24's), two morpheme phrasings, title corrected III→II (M29 is the only prior Little Words). 34 words (all slice, zero garnish), 8 sentences (3 exercise 줄), 2 gap items (꿩 대신 닭 / 같은 값이면 다홍치마). **124 tests, validate:content, build all green.** Grade-B taught 1,118 → 1,152 (57.7%).
- **2026-08-23 · Session 23 (cont.):** **M57 "The Measuring Words" (order 65, ring 2, band 6)** shipped — batch 6 complete. The abstract-noun toolkit as a ledger of paid decodes: the **native measure factory** (크기/길이/높이 via -기/-이, 무게 as the irregular casting paying M35's 몸무게-note IOU, 속도 the lone Sino ruler) riding the 인기가-많아요 possession chassis; noun landings (결정 under M33's "noun rides free," 발전 with the 發電 power-plant radar, 상대 out of 상대방, 특별 under 특별하다); the 豫-family filed three ways (예상 thinks / 예약 promises / 예정 FIXES ahead); M45's -적 demo debts paid (일반적으로/전체적으로 now legal); and **-성 named as -감's sibling factory** via 가능성. Glue-equivalent ~(으)ㄹ 예정이다 calibrated against -(으)ㄹ 거예요 and M50's -(으)려고. Precision pairs as thesis (기본/기초, 주요/중요, 일반/보통, 업무/일, 질서/순서). The 길이-radar pun ships live in a sentence (길이 the road vs 길이 the length). Review: clean bundle (agent resolved all four brief uncertainties by grep — 활동 fresh, 주변 m31, -성 virgin, 특별히 note-owned); fixed one more pre-existing shipped typo found en route (날다's note said "M23's 비행기"; it's m12). 35 words (all slice, zero garnish), 8 sentences, 2 gap items (가는 말이 고와야 오는 말이 곱다 / 백지장도 맞들면 낫다). **124 tests, validate:content, build all green.** Grade-B taught 1,152 → 1,187 (59.5%) — **batch 6 complete: Band 6 opens with three packs, pool down to 807.**
- **2026-08-23 · Session 23 (cont.):** **Appendix S4 "사투리 — Korean, Bent by Region" (order 66)** shipped per Nick's request for a regional-accents unit with real retention (not a "quick read"). Format follows the S1 precedent — appendix with drillable content, not a vocab-free interlude: 19 beyond-NIKL recognition entries (the marker icons and phrases: 밥 뭇나/뭐 하노/머라카노/아이가/마/어데예/단디/억수로/할매/아지매 · 거시기/겁나/아따 · 괜찮아유/뭐라는겨 · 혼저옵서예/하르방/감수광 · 했드래요), 7 sentences in the recognition frame (standard Korean carrying a dialect quote via M32's quote machine — the shape learners actually need), 3 gap items (가가 가가? the pitch-accent party trick, translated via M55's two-day-old 걔 / 아버지 돌 굴러가유~ / 니가 가라 하와이 from 친구). The md is a nine-part systems essay: dialects as TRANSFORMS of owned vocabulary (the Konglish-converter/준말-press genre) — the 경상 question fork (-나/-가 yes-no vs -노/-고 wh, in a table), pitch accent, the 전라/충청/강원 machines, 제주어 as a UNESCO critically-endangered language, the media export pipeline (regional slang nationalizing — Nick's addendum), and the 표준어 politics ("a dialect that got a government job in 1933"). Pays M33's 사투리-note IOU ("no grandmother anywhere speaks it") and hands stray finds to S1's refresh loop. Register discipline throughout: recognition, not production. One validator catch: word kos must be pure Hangul — question marks stripped from two entries. **124 tests, validate:content, build all green.** No ledger rows (all beyond-list, per appendix precedent).
- **2026-08-23 · Session 24 (Claude Code):** Batch 7 opened (M58–M60 reserved+briefed, f9ea821). **M59 "From the Field" (order 68, ring 2, band 6)** shipped first: the rice civilization (벼→쌀→밥 three-word split; 쌀 rank 695 taught at last), **농사를 짓다 completing M54's maker list** (grep-confirmed the shipped 짓다 note lacked it; delivered in sentence 1 inside 께서 + -(으)ㄴ 지), the 농-family with 시골/농촌 and 농구-basket radars, moonlighting farm verbs (따다 picks lids and licenses, 갈다 grinds/plows/replaces — full NIKL sense coverage), the greengrocer and livestock shelves (소 unfreezing from M56's barn proverb, cited verbatim; 송아지 retro-decoding 강아지's -아지 suffix; 인삼 as the person-root portrait), and the powder line paying M40's 고춧가루 IOU ("가루 (powder; 밀가루 is flour)" — verbatim). Gap deck: the FULL 콩/팥 harvest proverb (promised twice by M40's 콩 and 뿌리다 notes, now fully decodable thanks to M55's 데) / 소 귀에 경 읽기 / 원숭이도 나무에서 떨어진다 (framed as comfort — "you will want it handy for your own Korean"). Agent corrected three brief pointers by grep (이 m8, 설탕 m3, 비빔밥 m3). 34 words (all slice incl. 열매 C, zero garnish), 8 sentences, 3 gap items. **124 tests, validate:content, build all green.** Grade-B taught 1,187 → 1,220 (61.2%).
- **2026-08-23 · Session 24 (cont.):** **M60 "Shapes & Textures" (order 69, ring 2, band 6)** shipped: the geometry law as thesis (굵다/가늘다 round vs 두껍다/얇다 flat — "swap them and every Korean ear catches it"; rain gets THICK in Korean), 얕다 closing the dimension grid 깊다 opened, the intensity dial (진하다 strength / 짙다 density / 연하다, with the 짙다/짓다 homophone radar), the color ledger closing (희다/검다 as the adjectives inside 흰색/검은색; the black trio sorted by register — 검은색 written/까만색 spoken/검정색 the checkbox, paying M7's and M49's 까만색 lines verbatim; 붉다 delivering the 붉은 악마 that M51's note left as "entire cities in red shirts" — the agent caught my brief overquoting and cited the real words), 커다랗다/조그맣다 extending M49's ㅎ-table to size, the workbench verbs with a homophone patrol (묶다/묵다, 매다/메다, 펴다/피다), 벌리다 unfreezing M56's 벌이다-note rider word-for-word, and 금 collapsing gold-金 (세금-note ledger quoted verbatim; 금수저/흙수저 pairing cited from M49's 흙 note) with crack-금. Agent corrected the brief three ways by grep (넥타이/배꼽 ARE taught — m21/m41; 허리 m14). 33 words (all slice incl. 접다/딱딱하다 C, zero garnish), 8 sentences, 3 gap items (무늬만 [X] / 금을 긋다 / 배보다 배꼽이 크다). **124 tests, validate:content, build all green.** Grade-B taught 1,220 → 1,251 (62.7%).
- **2026-08-23 · Session 24 (cont.):** **M58 "Titles, Not Names" (order 67, ring 2, band 6)** shipped — batch 7 complete. The 長-machine as thesis (반장→과장→부장→사장→회장/총장 — the org chart in one syllable, with the chief-長 vs place-場 radar and M39's 장점-note "chief-장" receipt cashed), the titles-not-names address system audited across the whole course (사장님 M9/기사님 M12/부장님 M16 "mid-floor" verbatim/고객님 completing M43's 소비자 camera-angle shot list), 선배/후배 as an ENTRY-DATE axis (retro-revealing 선생님's 先 after 54 modules), the 님-economy formalized, 군/군대/장군 handled factually (M27's 군인-note "~18 months"/"where friendships pause" quoted verbatim; 軍/君/郡 triple collapse), register warnings on 아가씨/녀석/형님, 여보 decoded as 여보세요's stay-at-home sibling (M20's "worn smooth" receipt), and 전문가 paying M57's "a wink now, a word later" on schedule. Agent corrected two brief errors by grep (젊다 m24; the 형/언니 register lines live in M4). 32 words (all slice, zero garnish), 8 sentences (vocative office scene, the 선배-buys ritual, factual conscription), 2 gap items (군대 다녀왔어요? / 선배님 먼저). **124 tests, validate:content, build all green.** Grade-B taught 1,251 → 1,283 (64.3%) — **batch 7 complete: pool down to 711.**
- **2026-08-23 · Session 25 (Claude Code):** Batch 8 reserved (M61–M63, 92761d7); the three drafters were killed by a session limit mid-verification and resumed via SendMessage with context intact. **M61 "The Verb Sweep" (order 70, ring 2, band 6)** shipped: the remaining verb engine as a parts reunion — the 찾다-triple completing the 보다-roster (물어보다/바라보다/둘러보다/살펴보다/찾아보다), 올라오다 filling M28's literally-empty compound-table cell, the hands verbs (꺼내다 undoing 넣다, 내놓다/내밀다/떼다/뽑다/싣다 seating the ㄷ-irregular family's fourth member), and the happen-machine tail as three graduated rows (-아/어지다 / passive party / the swap-the-하다 move). Both double-B sense collapses shipped with register warnings: 미치다 (영향을 미치다 reach + 미쳤어? crazy — and slang 미친 맛), 취하다 (휴식을 취하다 take + 술에/분위기에 취하다 drunk). Receipts paid verbatim: M39's 최선-note arithmetic ("최선을 다하다 = give it everything") by 다하다, M56's 발견하다-note "the passive rides free" by 발견되다; honest non-receipts flagged by the agent (M53's 피로 note uses 풀리다 only → 쌓이다 framed fresh; 소리치다's note never mentions 지르다 → contrast not cite; 느끼다 is M32 not M41). Review: 8 morpheme-possessive FAILs fixed (the resume dropped that instruction — phrasings normalized to "the X machine (MNN)" style). 34 words (all slice, zero garnish), 8 sentences (미치겠어요 rides -겠-; 라고 불려요; 쌓인 스트레스가 풀려요 closes M53's cycle), 2 gap items (어쩌다 보니 / 산 넘어 산). **124 tests, validate:content, build all green.** Grade-B taught 1,283 → 1,317 (66.0%).
- **2026-08-23 · Session 25 (cont.):** **M62 "The Adverb Drawer" (order 71, ring 2, band 6)** shipped: 35 modifiers as six calibrated trays, with Part 3 naming three word-factories whose members have been shipping unlabeled for bands — the **-이 press** (같이/많이/빨리 → 멀리/가까이/깊이/똑같이, radared against M57's noun-이 rulers), the **-로 tail** (바로/서로/새로/스스로/별로 → 정말로/절대로/함부로/따로), and the -히 rack extending. 막's two B-senses ship in ONE sentence (집에 막 도착했을 때 동생이 과자를 막 먹고 있었어요) plus the 막차 third-career wink; calibration pairs run live (무척 feels/몹시 suffers, 별로 shrugs/그리 measures, 가득 fills a container/잔뜩 loads a person, 마침 coincidence/마침내 release, 게다가 at the table/또한 from a podium). Receipts paid verbatim: M34's "분명히 봤어요 = I DEFINITELY saw it", M39's pre-written "절대(로)" parenthesis opening, M26's "깜짝 is the jump itself", M43's 조금씩 저축하세요. 몰래 = "M4's 모르다 in a trench coat"; 게다가 decoded as 거기에다가 pressed flat; 인제 ties back to S4's dialect ear. 35 words (all slice, zero garnish), 8 sentences (the surprise-party sentence chains 몰래→-아/어 놓다→-자마자→깜짝→무척), 2 gap items (깜짝이야! / 따로 또 같이). **124 tests, validate:content, build all green.** Grade-B taught 1,317 → 1,352 (67.8%).
- **2026-08-23 · Session 25 (cont.):** **M63 "Right and Wrong" (order 72, ring 2, band 6)** shipped — batch 8 complete. The 잘/잘못 machine as centerpiece: M17's skill row (잘하다/못하다) gains a blame row (잘못하다 — "one rung below 미안해요: those regret, this one ADMITS") and a 되다 row (잘되다/잘못되다), hinged on the spacing law (잘 못 해요 skill vs 잘못했어요 fault); the blessing 다 잘될 거예요 ships grep-confirmed fresh, and the calibration sentence is a keeper (한 번은 실수지만 두 번은 잘못이에요). The correctness bar lands with the 옳은=오른 right-hand etymology, 바르다 ships both B-headwords (upright posture + 상처에 약을 바르다), 곱다 thaws from TWO frozen ridings (M57's proverb gap "untaught, riding frozen" + M42's 미운 정 고운 정), 강하다 lands the 強 M56's 강조하다 carried, and 실수 completes the 失-family M35 filed (with the 실수-slips/잘못-offends radar). Agent corrected four brief guesses by grep (틀리다 m15, 사이 m6, 많다 m7, 세다 IS taught m41 → 강하다 radars it). 33 words (all slice, zero garnish), 8 sentences, 3 gap items (잘되면 제 탓 못되면 조상 탓 / 바른 말 고운 말 / 그만하길 다행이에요). **124 tests, validate:content, build all green.** Grade-B taught 1,352 → 1,385 (69.4%) — **batch 8 complete: pool 609.**
- **2026-08-24 · Session 26 (Claude Code + local qwen):** Batch 9 opens. **M64 "The Rule Book" (order 73, ring 2, band 6)** shipped — the first module drafted end-to-end by the local qwen model (via opencode), reviewed and repaired through a new mechanical gate. The institution's kit: the rule ladder (명령 → 허용하다 → 위반, M36's 넘다 drawing the line), the application axis run as one -고/-면 chain (신청 → 등록 → 제출 → 확인 → 전달 — sentence 1 walks all five), the 交-family split three ways (교환 swap / 교류 flow / 외교 the outside-meeting), 강제 vs 권하다 as hard vs soft authority (radar: this 권 is 權, not M5's book-counter), and the -하다 IOU sweep (반대 M24 / 근무 M43 / 활동 M57 / 경험 M33 all gain their verb; 확인 sheds M20's -하다 the other way). Qwen's draft nailed structure and grep-verified citations (it corrected three brief pointers: 권 m5, 확인하다 m20, 반대 m24) but shipped ~12 broken roms, 요-as-"-yes" glosses, and three ungrammatical/unnatural sentences — all caught in review; roms/glosses/id-renames fixed by qwen iterating against the new **lint_language.py** gate (shipped in 9c92618: full RR transliterator + gloss lint, wired into verify-draft.py, `npm run lint:lang`; its calibration surfaced 5 shipped rom typos, fixed there), judgment fixes specified item-by-item by Claude and executed by qwen (청년에게 regrammar, 카드 신청을 허용해요 collocation, en-layer voice + flow). Gap deck: 등록이 안 돼요 / 신청할 자격이 없어요 / 외교의 기본. 33 words (all slice, zero garnish), 8 sentences, 3 gap items. **124 tests, validate:content, build all green.** Grade-B taught 1,385 → 1,418 (71.1%) — pool 576.
- **2026-08-24 · Session 26 (cont.):** **M65 "Where in the House" (order 74, ring 2, band 6)** merged (not yet committed) — the first module *authored* end-to-end by local qwen from the brief with the lint gate in the loop. Both gates were green on delivery and all ~40 cross-module citations grep-verified correct (qwen re-attributed the brief's mostly-wrong hints: 위/아래/앞/뒤/옆/안/밖/문/걷다 all M6, 머리/꿈/방 M8, 가슴 M30, 불 M13, 빛 M49, 쪽 M23, 속 M28 — and its NIKL 지점 dual-sense claim matched the tsv exactly: 支店 C/5557, 地點 B/3298). Two factories as the axes: the -쪽 side factory (위/아래/앞/뒤/안 + M23's 쪽) and the X-속 inside factory (물/꿈/머릿/가슴 + M28's 속); six-way radar patrol (창 窓/倉, 정 正/情, 식 食/式, 양 兩/量, 입 入/口, 눈 目/雪); gap deck 안방마님 / 불야성. Claude's judgment pass specified 10 fixes (기쁨→걱정 for the chest-feels/head-worries idiom, 정문은 출입문이 닫혀요 regrammared to 정문 출입문은 저녁에 닫혀요, en-layer polish, md What's-next pointed at M66); qwen applied them from a fix-list FILE (reference/authoring/fixlist-m65.md — chat-only lists died in a compaction loop, since fixed in opencode config), but compaction drift turned "hangul the citations" into full-Korean prose for 4 sentence notes incl. a wrong 支+點/M42 decode — Claude rewrote those four in house voice (지점 = 支+店; 점 is M32's, uncited). Verifier hardened en route: non-hangul "M-n's X" citations now flag MANUAL (romanized cites had been slipping the grep unverified). 32 words (all slice, 지점 C, zero garnish), 8 sentences, 2 gap items. **124 tests, validate:content, lint:lang corpus-wide 0/0, build all green.** Grade-B taught 1,418 → 1,450 (72.7%) — pool 544.
- **2026-08-24 · Session 26 (cont.):** **M66 "Push, Pour, Run" (order 75, ring 2, band 6)** merged (not yet committed) — batch 9 complete. Second qwen from-brief authoring, fresh session with the fixed opencode limits (no compaction losses or stalls surfaced this run). Structure/gates/citations clean on delivery again (it caught the brief's 29-vs-28 header error and de-collided w_butda → 붙다 M35 is shipped), but this native-root verb slice exposed a NEW failure class the linter couldn't see: **conjugation errors that are rom-consistent** — 찌르요/두드리요 (stemless), 가리키어요/돌려주어요/떨어뜨리어요 (uncontracted), plus 물이 흘러요 conjugating M35's 흐르다 instead of slice-word 흘리다, and 얹다 with no object. Claude fixed all seven sentences directly and added a conjugation lint (warn on [르리]요/리어요/키어요/주어요 endings; 0 false positives corpus-wide). Note quality was the weakest of the three qwen modules — fake etymology (차다 kick/cold/full as "same root"; 줍다/집다 "same 집 root"; 얹다 "same sound as 매다"), the brief's "toothbrush 붓" copied unverified, and missed payoffs Claude restored: 붓다 as the THIRD ㅅ-irregular (낫다 M14 / 젓다 M40), 터뜨리다/떨어뜨리다 = M36's 터지다/떨어지다 + -뜨리다, 달려- = M17's 달리다, 따라- = M32's 따르다 (which also pours — radar in the 붓다 note), 돌려- = M37's 돌리다, 가리다's TWO B-senses (시야를/시비를 가리다 — M63 tie), 차다's B-pair (kick + cold), 몰다 as drive (차를 몰다, M50's 자동차 clipped; passive 몰리다 paid M65's 코너 note). Gap deck: 밀어붙이다 (S2's 밀다 + M37's 붙이다) / 물에 빠지다 (M35's 빠지다) — both qwen's, both correctly cited. 28 words (brief listed 28 despite its header; all B, zero garnish), 8 sentences, 2 gap items. **124 tests, validate:content, lint:lang corpus-wide 0/0, build all green.** Grade-B taught 1,450 → 1,478 (74.1%) — pool 516, batch 9 done.
- **2026-08-29 · Sentence Roles drill (Claude Code):** Nick's tutor exercise — find the subject/object/verb of a Korean sentence — as a third Sentence Anatomy mode, **Label** (`/drill/anatomy?mode=label`, its own hub door "Sentence Roles"), plus **2 labelling questions closing every module test** (`TEST_SHAPE.role`, sentences the translation MCQs didn't use; test is now 17 questions). Zero new content: every chunk already carried a `role`. New drill kind `"role"` (types, schema, review filter `?review=1&mode=label`, Review-area section, daily-queue question, dashboard labels); grading is pure in `src/lib/roleLabel.ts` (+13 tests). Rules: subject/object/place and the sentence-final verb are required; a clause-linking verb tagged `verb` ("소파가 있고,") is optional either way; anything tagged `other` (time words, adverbs, 늦어서-style linking clauses) must be left alone; double subjects (한식은 반찬이) accept both. **Tag audit** of all 751 sentences: fixed 32 chunk roles across 29 sentences — 취미가/전화번호가 had subject↔verb swapped (en split rewritten "What is / your hobby?"); "have"-frame and double-subject 이/가 nouns tagged `object`/`other` despite their gloss reading `-[subj]` (시간이 ×2, 약속이, 시험이, 확인이, 반찬이, 와이파이가, 야경이, 바닷가가, 생각이, 높이가, 앞이; 여기→place); sentence-closing predicates tagged `other` (놓았어요 ×2, 버렸어요, 놀랐어요, 늦었어요., 겨울이 왔어요., 여보세요?, 그래요?, 불금이야!, 공사 중입니다. …). Left alone on purpose: the corpus convention that subordinate verb forms are `other`, and 의사가 됐어요's complement (a deliberate trap the reveal explains). **Gate:** `check_roles` in `reference/authoring/lint_language.py` (so `verify-draft.py`, `--draft`, and `npm run lint:lang` all run it) — FAILs on no-verb sentences, closing predicates tagged `other`, `[subj]`/`[obj]`-glossed nouns tagged otherwise (되다 complement exempt), verb-tagged nouns, cross-layer role drift; WARNs on a likely double subject; calibrated 0/0 on shipped content; rules added to SHARED-BRIEF.md. Verified in headless Chromium: Label mode correct/wrong reveals, Review section, hub, module test q16–17 + results. Tests 138/138, build green.

- **2026-09-26 · Documentation reconciliation (no content change):** the session log above ends
  at M66 (2026-08-24) and the Ring 2 checklist above ended at M39, while `main` had run on to
  **M117**. The intervening ~50 modules are recorded where the work actually tracked them —
  **CURRICULUM.md §2b/§2c** plus one commit per module — so rather than back-fill fifty log
  entries from git, this pass fixed the *summaries*: Band 5, Band 6 and M84 checked off with
  Ring 2 closed and the B-list at 100%; a new **Ring 3** section added (Band 7 shipped in full,
  Band 8 in progress through M117 with M118–M120 reserved); a **Phase D** section added for the
  local-model plan; and the stale PROJECT.md header ("Phase A feature-complete … next: the
  Phase B decision", ~100 modules behind) rewritten to the verified state. The header note at
  the top of this file now says plainly that CURRICULUM.md is the live content tracker and this
  file is the app checklist — the split that caused the drift. **Verified, not asserted:**
  `npm run coverage:nikl` on 2026-09-26 reports grade A 100.0% (894/894), grade B 100.0%
  (1,994/1,994), grade C 48.4% (1,285/2,655), overall 75.3% of 5,543, with 126 module files on
  `main`. Two open items were deliberately left unchecked: the **Ring 2 format** box (the
  trimmed contract has in fact governed M31–M117 — it waits only on Nick's explicit word that
  it stands for the remaining packs) and **Phase B**. One new hygiene item filed: `coverage:nikl`
  WARNs that allowlist entries 전 and 한 are now real headwords.

- **2026-09-26 · Content hygiene:** removed only the two stale taught-as rows for 전 and 한. M117 teaches 전(全) before nouns and 한(限) in -는 한; M5's 오전 and counter-contraction 한 and M13's 전에 continue to teach the older senses. Confirmed the NIKL coverage report has no WARN and its grade A/B/C totals remain 100.0% / 100.0% / 48.4%; `npm run validate:content` and `npm test` pass.

- **2026-09-27 · Two owner decisions recorded (no content or code change):** the two boxes left
  unchecked by the 2026-09-26 reconciliation were put to Nick and answered. **(1) The module
  format stands.** The trimmed contract (CURRICULUM.md §2b, reused as-is by §2c) governs the
  remaining grade-C packs unchanged — no renegotiation, so the Ring 2 format box above is now
  checked and CURRICULUM.md §2c records the confirmation. **(2) Phase B is deferred until Ring 3
  is complete.** Not cancelled and not started: no deploy, no household auth, no state sync, no
  hosting spend and no exposed API key until the grade-C list closes and the §2c closeout is
  done. Content holds the whole budget until then, and Phase D stays behind Phase B as PROJECT.md
  §7 already says. The next revisit of Phase B is the end of Band 8 — nothing else reopens it.
  Net effect: **no decision gates authoring any more.** The next action is the next Band 8 batch
  (M121+), under the contract just confirmed.

- **2026-09-27 · Ring 3 Band 8 batch 8 (M118–M120):** Shipped three 36-word grade-C packs, each with eight sentences and no new glue: M118 *Collection Day* (two gap cards), M119 *Verbs of Doing and Undoing* (three), M120 *The Native Nouns, and the Adverbs of Manner* (three). Two brief defects were fixed in separate commits before the affected modules: M118 incorrectly froze M36's 끊기다; M119 incorrectly froze M57's 예정. Each draft passed `verify-draft.py` (0 FAIL, 0 MANUAL) and `tools/quotes.py` (M118 19/0, M119 11/0, M120 8/0 verbatim/missing); the shipped frozen-word audit has no M118–M120 findings. Removed the stale 인사 taught-as row after M118 gave it a headword. Final gates: `npm run validate:content` 15/15, `npm run lint:lang` 0 FAIL/0 WARN across 4,335 words, 1,159 sentences and 368 gaps, `npm test` 138/138 in 15 files, `npm run build` passed (including 15/15 content tests), and `npm run coverage:nikl` grade C 1,392/2,655 = 52.4% (up from 1,285/2,655 = 48.4%), overall 77.2% of 5,543, no stale-allowlist WARN. The app UI was not run in this headless workspace; manual review should open all three module pages and check their rendered notes, sentence layers and gap cards.
- **2026-09-27 · Ring 3 Band 8 batch 9 (M121–M123):** Reserved the next 108 ranked grade-C words in a separate ledger commit, then committed three briefs after `briefowners.py` checked 30 claims (30 correct, 0 wrong). Shipped M121 *Names on Forms and Stages*, M122 *Attempts, Stops and Institutions*, and M123 *Change, Return and Human Measure* in separate commits. Each has 36 words, eight sentences and no new glue; no gap card was forced. All three drafts passed `verify-draft.py` (0 FAIL, 0 MANUAL) and `tools/quotes.py` (0 missing); a final read-through corrected nine English chunk alignments and rewrote one M123 sentence for natural Korean before closing. `frozenaudit.py` found no new M121–M123 frozen-word problem. Final gates: `npm run validate:content` 15/15, `npm run lint:lang` 0 FAIL/0 WARN across 4,443 words, 1,183 sentences and 368 gaps, `npm test` 138/138 in 15 files, and `npm run build` passed (including 15/15 content tests). `npm run ring3:plan` ended `Ledger clean.`; `npm run coverage:nikl` grade C rose from 1,392/2,655 (52.4%) to 1,500/2,655 (56.5%), overall 79.2% of 5,543, with no stale-allowlist WARN. The app UI was not run in this headless workspace; manually open the three module pages and check rendered notes and sentence layers.
- **2026-09-28 · Doc header sync after batch 9:** Batch 9 updated its own Band 8 checklist item to grade C 56.5% (1,500/2,655) but left two summary headers a batch behind — this file's "verified coverage" line and PROJECT.md's status line both still read grade C 52.4% (1,392/2,655), overall 77.2%, 129 modules, Band 8 "through M120". Both now carry the verified 2026-09-28 figures (grade A 100.0%, grade B 100.0%, grade C 56.5%, overall 79.2% of 5,543, 132 module files, Band 8 through M123), re-measured with `npm run coverage:nikl` on `11a7408`. CURRICULUM.md §2c's contract note also said the contract had governed "M31 through M120" with "~35–37 packs left"; corrected to M123 and ~32. `npm run ring3:plan` ends `Ledger clean.` with an unassigned grade-C pool of 1,155 words and 0 assigned-not-yet-shipped. Documentation change only — no content or code touched. **The recurring lesson: a batch that updates its own checklist item is not done until the file's summary header agrees with it.**
- **2026-09-29 · Ring 3 Band 8 batch 10 (M124–M126):** Reserved 108 ranked grade-C words in one ledger commit, committed three briefs after `briefowners.py` checked 13 claims (13 correct, 0 wrong), then shipped M124 *Routes, Resolve and Weather*, M125 *Evidence, Venues and Motion*, and M126 *Daily Measures and Public Choices* in separate pushed commits. Each pack has 36 words, eight sentences, no new glue and no forced gap card. Each draft passed `verify-draft.py` with 0 FAIL/0 MANUAL and `tools/quotes.py` with 0 missing; `frozenaudit.py` found no new M124–M126 finding. A read-through corrected English/gloss alignment; the content validator also caught and prompted removal of a particle ID from M125's sentence gate. Final gates: `npm run validate:content` 15/15; `npm run lint:lang` 0 FAIL/0 WARN across 4,551 words, 1,207 sentences and 368 gaps; `npm test` 138/138 in 15 files; `npm run build` passed (including 15/15 content tests). `npm run ring3:plan` ended `Ledger clean.` with 1,047 unassigned and 0 assigned-not-yet-shipped. `npm run coverage:nikl` grade C rose from 1,500/2,655 (56.5%) to 1,608/2,655 (60.6%); grades A/B stayed 100.0%, overall rose to 81.1% of 5,543, and no stale-allowlist WARN appeared. A CDP-driven Chromium visual pass opened all three hash-routed module pages with onboarding and vocabulary gates cleared; all 36 checklist rows and eight sentence cards rendered on each page, and full-page screenshots were inspected. Next: reserve the following ranked grade-C batch.
- **2026-09-29 · `npm run visual:pass` — the browser check is now one command:** Three batches in a row recorded the browser check as "the app UI was not run in this headless workspace", and batch 10's QA closed with the independent pass still outstanding, because the recipe (hash route + onboarding flags in `localStorage` + the module's words in IndexedDB) lived only in issue prose and the path to the browser in it had gone stale. `scripts/visual-pass.mjs` now does the whole thing: it starts the dev server, finds the browser under `~/.cache/ms-playwright` (or `CHROME_PATH`), seeds both gates, screenshots each page beyond the viewport into `.visual-pass/` (git-ignored), and exits non-zero if a page shows the onboarding screen, renders nearly empty, misses a checklist row, logs a console error, or is missing any of the module's authored sentences — the sentences are matched against `sentences.json` rather than the markup, so no test hook has to be added to the components. Run as `npm run visual:pass -- m124 m125 m126`. The independent pass on M124–M126 ran green under it: 36/36 checklist on each, all eight sentences present on each, 0 console errors, ~4,000px pages, screenshots read. Two gotchas are written into the script's comments because both cost a run to find: the onboarding flags only apply on a reload, and opening the `daneo` IndexedDB database by name before the app does creates an empty version-1 copy that breaks Dexie's upgrade path. **A Band 8 batch is not done until `npm run visual:pass` is green on its modules and someone has looked at the PNGs** — the script proves a page rendered, not that it reads well.

- **2026-09-29 · Ring 3 Band 8 batch 11, M127–M129:** Reserved the next 108 ranked grade-C words in a ledger-only commit before briefing. All 23 brief owner claims passed `briefowners.py`; `briefquotes.py` found 0 missing citations. Shipped **M127 Broadcasts, Boundaries and Returns**, **M128 Keeping, Including and Preserving**, and **M129 Recognition, Checks and New Beginnings**, orders 136–138, one commit per pack. Each adds 36 words and eight aligned sentences, with no garnish, new glue or forced gap cards. The notes distinguish the listed senses of 용 (dragon), 기호 (symbol), 사상 (in history), 지각 (perception), 조기 (early timing) and 체하다 (pretend). Each sequential draft passed `verify-draft.py` with 0 FAIL/0 MANUAL and `tools/quotes.py` with 0 missing; the before/after `frozenaudit.py` reports are identical. Integration caught a 보다 particle ID in M128 and replaced it with the verb ID before that pack’s commit. **Gates:** `npm run validate:content` 15/15; `npm run lint:lang` 0 FAIL/0 WARN; `npm test` 138/138 across 15 files; `npm run build` passed (bundle-size advisory remains). `npm run ring3:plan` reports **Ledger clean**, 0 assigned-not-yet-shipped and 939 unassigned. `npm run coverage:nikl`: C **60.6% → 64.6% (1,608 → 1,716/2,655)**; A/B stay **100.0%**; overall **81.1% → 83.1%** of 5,543, with no stale-allowlist warning. **Visual:** `npm run visual:pass -- m127 m128 m129` exited 0, all three pages showed 36/36 words and all eight sentences with no console errors; all three PNGs were opened and inspected for readable titles, vocabulary, sentence cards and page endings. The first run, concurrent with build/tests, captured two pages before they rendered; a rerun without that load passed, with no content or tooling change. Updated the curriculum Band 8 summary, checklist, verified-coverage header and project status to agree with the 138-module tree. **Next:** reserve the next ranked grade-C batch after this batch’s review.
- **2026-09-29 · Ring 3 Band 8 batch 12, M130–M132:** Pulled `main` and confirmed the Ring 3 ledger clean with 0 assigned-not-yet-shipped before reserving the next 108 ranked grade-C headwords in a ledger-only commit. Committed separate briefs, then authored **M130 Waiting, Holding and Letting Go**, **M131 Change, Certainty and Careful Work**, and **M132 Public Measures and Private Hopes** (orders 139–141). Each pack adds 36 words, eight three-layer sentences under the settled §2c Band 8 contract, a three-prompt predecessor warm-up, eight practice prompts and two genuine gap cards; no new glue. Notes distinguish the NIKL senses of 박 (overnight stay), 설사 (even if), 유산 (heritage/inheritance), 매 (corporal punishment), 비상 (emergency), and 연장 (extension). `npm run validate:content` passed 15/15; `npm run lint:lang` passed with 0 FAIL/0 WARN across 4,767 words, 1,255 sentences and 374 gaps; `npm test` passed 138/138 in 15 files; `npm run build` passed (existing bundle-size advisory). `npm run ring3:plan` returned **Ledger clean**, 0 assigned-not-yet-shipped and 831 unassigned. `npm run coverage:nikl` reports grade C **64.6% → 68.7% (1,716 → 1,824/2,655)**, A/B still 100.0%, overall **83.1% → 85.0%** of 5,543, no stale-allowlist warning. `npm run visual:pass -- m130 m131 m132` passed all three pages with 36/36 checklist rows and all eight sentences each; all three PNGs were opened and read for title, warm-up, vocabulary, aligned sentence cards, practice and page ending. The first visual attempt could not start a local server inside the sandbox; the required rerun with browser/server access passed. **Next:** independent content review on this batch, then reserve the next ranked slice.

- **2026-09-30 · Ring 3 Band 8 batch 13, M133–M135:** Pulled `main` and confirmed `npm run ring3:plan` ended **Ledger clean** with 0 assigned-not-yet-shipped before reserving the next 108 ranked grade-C words. Committed the ledger, checked briefs, then each pack separately: **M133 Time, Light and Crossed Paths**, **M134 Portraits, Resolve and Helping Hands**, **M135 Rankings, Beginnings and Generations** (orders 142–144). Each has 36 words with sense/usage notes, ten aligned sentences, three predecessor warm-up prompts, eight practice prompts and two gap cards. No new glue or garnish. Sentence counts follow this batch's explicit authoring checklist; the settled vocabulary-first structure remains. Notes distinguish battle-front 전선, wall 담, miracle 기적, talented-person 인재, and the land/athletics senses of 육상. Each draft passed `verify-draft.py` with **0 FAIL/0 MANUAL**; the sentence audit corrected untaught vocabulary, English order/punctuation and a 되다 complement role. **Gates:** `npm run validate:content` **15/15**; `npm test` **138/138 in 15 files**; `npm run build` passed with the existing bundle-size advisory; `npm run lint:lang` **0 FAIL/0 WARN** across 4,875 words, 1,285 sentences and 380 gaps. `npm run ring3:plan`: **Ledger clean**, 0 assigned-not-yet-shipped, 723 unassigned. `npm run coverage:nikl`: grade C **68.7% → 72.8% (1,824 → 1,932/2,655)**, A/B still 100.0%, overall **85.0% → 87.0%**. **Visual:** `npm run visual:pass -- m133 m134 m135` passed **3/3**, with 36/36 words, all ten sentence cards and no reported browser errors per page. Opened and read all three PNGs, including titles, warm-ups, vocabulary lists, sentence cards, practice and endings; no clipped content observed. Local browser/server access required an expanded sandbox run. Updated all five required tracker/status/log locations to agree with the 144-module tree. **Next:** independent content review, then the next ranked batch after that verdict.

- **2026-09-30 · Ring 3 Band 8 batch 14, M136–M138:** Pulled `main` and confirmed the Ring 3 ledger clean with 0 assigned-not-yet-shipped before reserving the next 108 ranked grade-C words. Committed the ledger and three briefs separately, then authored **M136 Signs, Rules and First Impressions**, **M137 Renewal, Work and Fairness**, and **M138 Routes, Measures and Responsibility** (orders 145–147). Each pack has 36 words, ten aligned sentences, three predecessor warm-up prompts, eight practice prompts and two gap cards. No new glue. Sense notes distinguish political 보수, monthly 매달, attributive 일대, formal 본, vendor 장수, and scoop-verb 푸다. `npm run validate:content` passed 15/15; `npm test` passed 138/138 across 15 files; `npm run build` passed with the existing bundle-size advisory; `npm run lint:lang` returned 0 FAIL/0 WARN. `npm run ring3:plan` returned **Ledger clean**, 0 assigned-not-yet-shipped, 615 unassigned. `npm run coverage:nikl` reports grade C **72.8% → 76.8% (1,932 → 2,040/2,655)**, A/B still 100.0%, overall **87.0% → 88.9%**. `npm run visual:pass -- m136 m137 m138` rendered all three pages with 36/36 words each; the PNGs were opened and read for title, warm-up, vocabulary, sentences, practice and page endings. **Next:** independent content review, then the next ranked batch.
- **2026-09-30 · Batch 14 QA correction:** M138's recovery sentence had duplicated “and then” and added “returned to normal” in the English layer. Aligned the three English chunks with the Korean sentence. `npm run validate:content` passed 15/15, and `npm run visual:pass -- m138` rendered the page with 36/36 words. Opened the final PNG and read the corrected card: “Body temperature recovered, and then the patient felt markedly better.” The prior batch's vocabulary and coverage totals are unchanged.

- **2026-09-30 · Ring 3 Band 8 batch 15, M139–M141:** Pulled `main` and confirmed the planner ended **Ledger clean** with 0 assigned-not-yet-shipped before reserving the next 108 ranked grade-C words. Committed the ledger, the three checked briefs, and each pack separately: **M139 Plans, Materials and Changing Days**, **M140 Care, Access and Shared Lives**, **M141 Applications, Memory and New Starts** (orders 148–150). Each has 36 words with usage/sense notes, ten aligned sentences, three predecessor warm-up prompts, at least three predecessor-vocabulary recycling sentences, eight practice prompts and two gap cards. No new glue or garnish. Notes distinguish morale 사기, thread 실, wording 문구, application 원서, intensifier 영 and the two 자취 senses. Each sequential draft passed `verify-draft.py` with **0 FAIL/0 MANUAL** and `tools/quotes.py` with no missing citations; the sentence read-through corrected English punctuation, chunk alignment and lexical gates before integration. **Gates:** `npm run validate:content` **15/15**; `npm test` **138/138 in 15 files**; `npm run build` passed with the existing bundle-size advisory; `npm run lint:lang` **0 FAIL/0 WARN** across 5,091 words, 1,345 sentences and 392 gaps. `npm run ring3:plan`: **Ledger clean**, 0 assigned-not-yet-shipped, 507 unassigned. `npm run coverage:nikl`: grade C **76.8% → 80.9% (2,040 → 2,148/2,655)**, A/B still **100.0%**, overall **88.9% → 90.9%**. **Visual:** `npm run visual:pass -- m139 m140 m141` passed **3/3** with 36/36 words, all ten sentences and no reported browser errors on each page. Opened and read all three full-page PNGs: titles, warm-ups, vocabulary, sentence cards, practice, gap summaries and endings were readable, with no clipped content observed. Git, tsx IPC and the local browser/server needed expanded sandbox access; the required commands then succeeded. All five tracker/status/log locations now agree with the 150-module tree. **Next:** independent content review, then the next ranked batch after its verdict.

- **2026-09-30 · Batch 15 QA correction:** Corrected M139's 사무직 gloss to “office work; clerical job” and its usage note to describe the job category, not the worker. `npm run validate:content` passed 15/15. `npm run visual:pass -- m139` passed 1/1 with 36/36 words; opened the PNG and confirmed the corrected gloss is readable in the vocabulary checklist without clipping. Vocabulary counts and coverage totals are unchanged. **Next:** independent review of the corrected entry.

- **2026-09-30 · Ring 3 Band 8 batch 16, M142–M144:** Pulled `main` and confirmed `npm run ring3:plan` ended **Ledger clean** with 0 assigned-not-yet-shipped before reserving the next 108 ranked grade-C words. Committed the ledger and briefs separately, then authored **M142 Costs, Conditions and Evening Routes**, **M143 Night Work, Family and Small Things**, and **M144 Applications, Places and Working Lives** (orders 151–153), one commit per pack. Each pack has 36 words, ten aligned sentences, three predecessor warm-up prompts, at least three predecessor-vocabulary recycling sentences, eight practice prompts and two gap cards. No new glue or garnish. A browser read-through caught incorrect part-of-speech grouping; this was corrected from the NIKL source, along with sentence and note alignment. **Gates:** `npm run validate:content` 15/15; `npm test` 138/138 in 15 files; `npm run build` passed with the existing bundle-size advisory; `npm run lint:lang` 0 FAIL/0 WARN across 5,199 words, 1,375 sentences and 398 gaps. `npm run ring3:plan` ended **Ledger clean**, 0 assigned-not-yet-shipped, 399 unassigned. `npm run coverage:nikl`: grade C **80.9% → 85.0% (2,148 → 2,256/2,655)**, A/B remain 100.0%, overall **90.9% → 92.8%**. `npm run visual:pass -- m142 m143 m144` rendered all three pages, 36/36 words each; opened and read all three PNGs from title through practice and page ending. **Next:** independent content review, then reserve the next ranked batch.

- **2026-09-30 · Ring 3 Band 8 batch 17, M145–M147:** Pulled `main` and confirmed **Ledger clean** with 0 assigned-not-yet-shipped before reserving the next 108 ranked grade-C headwords. Committed the reservation and checked briefs separately, then each pack: **M145 Exhibitions, Advice and Everyday Care**, **M146 Fresh Starts, Welcome and Looking Back**, and **M147 Shared Ground, Small Details and Change** (orders 154–156). Each has 36 words with usage/sense notes, ten three-layer sentences, three novel predecessor warm-up prompts, at least three predecessor-vocabulary recycling sentences, eight practice prompts and two gap cards. No new glue or garnish. Sense notes distinguish case 갑, labor-pain 진통, weather-clearing 개다, savory 고소하다, postponement 연기하다 and educational-background 학력. Each sequential draft passed `verify-draft.py` with **0 FAIL/0 MANUAL** and `tools/quotes.py` with no missing citations. A sentence read-through corrected English alignment, punctuation and lexical gates before integration. **Gates:** `npm run validate:content` **15/15**; `npm test` **138/138 in 15 files**; `npm run build` passed with the existing bundle-size advisory; `npm run lint:lang` **0 FAIL/0 WARN** across 5,307 words, 1,405 sentences and 404 gaps. `npm run ring3:plan`: **Ledger clean**, 0 assigned-not-yet-shipped, 291 unassigned. `npm run coverage:nikl`: grade C **85.0% → 89.0% (2,256 → 2,364/2,655)**, A/B remain **100.0%**, overall **92.8% → 94.8%**. **Visual:** `npm run visual:pass -- m145 m146 m147` passed **3/3**, each with 36/36 checklist rows and all ten authored sentences. Opened and read all three full-page PNGs: titles, warm-ups, vocabulary grouping, sentence cards, practice, gap summaries and endings were readable, with no clipping observed. Local Git metadata, planner IPC and browser/server checks required expanded sandbox access and then succeeded. All five tracker/status/log locations agree with the 156-module tree. **Next:** independent content review, then the following ranked batch after the verdict.
- **2026-09-30 · M145 gloss correction:** Corrected the two 따름 constructions in `s_m145_noon` and `s_m145_advice` to `quiet | merely-is` and `upset | merely-was`, removing the misleading prospective label while retaining Korean, English, chunk IDs and vocabulary. `npm run validate:content` passed 15/15. `npm run visual:pass -- m145 m146 m147` rendered 3/3 pages with 36/36 checklist rows each; opened and read all three PNGs with no clipping. The module-page screenshots show Korean and natural English, so the corrected gloss text was checked directly in the JSON. Existing batch-wide test/build evidence remains above. Next: independent review of the two corrected glosses.
- **2026-09-30 · Ring 3 Band 8 batch 18, M148–M150:** Pulled `main` and confirmed `npm run ring3:plan` ended **Ledger clean** with 0 assigned-not-yet-shipped before reserving the next 108 ranked grade-C headwords. Committed the reservation and three briefs separately, then authored **M148 Movement, Household and the Weather**, **M149 Care, Change and Days of Learning**, and **M150 Private Lives and Public Rituals** (orders 157–159). Each pack has 36 words with usage and sense notes, ten aligned three-layer sentences, three predecessor warm-up prompts, at least three predecessor-vocabulary recycling sentences, eight practice prompts, and two gap cards. No new glue or garnish. Sense notes distinguish interjection 뭘, postponement 연기되다, rain-washed 씻기다, and 여왕 from 왕비. Each sequential draft passed `verify-draft.py` with **0 FAIL/0 MANUAL**; `tools/quotes.py` found no missing citations. A sentence read-through corrected English order and phrasing before final gates. **Gates:** `npm run validate:content` **15/15**; `npm test` **138/138 in 15 files**; `npm run build` passed with the existing bundle-size advisory; `npm run lint:lang` **0 FAIL/0 WARN** across 5,415 words, 1,435 sentences and 410 gaps. `npm run ring3:plan`: **Ledger clean**, 0 assigned-not-yet-shipped, 183 unassigned. `npm run coverage:nikl`: grade C **89.0% → 93.1% (2,364 → 2,472/2,655)**, A/B remain **100.0%**, overall **94.8% → 96.7%**. `npm run visual:pass -- m148 m149 m150` passed **3/3**, each with 36/36 checklist rows. Opened and read all three full-page PNGs: titles, warm-ups, vocabulary grouping, sentence cards, practice, gap summaries and endings were readable without clipping. All five tracker/status/log locations agree with the 159-module tree. **Next:** independent content review, then the next ranked batch after its verdict.
- **2026-09-30 · M149 sentence clarity correction:** Named the yard as the referent for 양옆 in `s_m149_children`, updating the Korean, English, gloss, romanization and vocabulary gate together. `npm run validate:content` passed 15/15; `npm run lint:lang` reported 0 FAIL/0 WARN. `npm run visual:pass -- m149` rendered 36/36 checklist rows; the full-page PNG was opened and the corrected sentence read in context without clipping. Vocabulary counts and coverage are unchanged. **Next:** independent review of the corrected sentence.

- **2026-09-30 · Ring 3 Band 8 batch 19, M151–M153:** Pulled `main` and confirmed `npm run ring3:plan` ended **Ledger clean** with 0 assigned-not-yet-shipped before reserving the next 108 ranked grade-C words. Reservation and checked briefs were committed separately. Authored **M151 Everyday Care and Shared Spaces**, **M152 Repairs, Seasons and Working Lives**, and **M153 Meals, Places and Family Connections** (orders 160–162), each with 36 usage/root/sense notes, ten aligned sentences, three novel predecessor warm-up prompts, at least three predecessor-vocabulary recycling sentences, eight practice prompts and two gap cards. No new glue or garnish. Sense radar covers luck 재수, outskirts 교외, sidewalk 인도, seal 도장 and father-in-law 장인. All sequential `verify-draft.py` checks returned **0 FAIL/0 MANUAL**; `tools/quotes.py` found no missing citations. **Gates:** `npm run validate:content` **15/15**; `npm test` **138/138 in 15 files**; `npm run build` passed with the existing bundle-size advisory; `npm run lint:lang` **0 FAIL/0 WARN** across 5,523 words, 1,465 sentences and 416 gap cards. `npm run visual:pass -- m151 m152 m153` passed **3/3**, with 36/36 checklist rows each. Opened and read all three full-page PNGs: titles, warm-ups, concept explanations, word groupings, ten sentence cards, practice prompts and endings were readable without clipping. The module screenshots show Korean and natural English; aligned glosses were checked in the source. `npm run coverage:nikl`: grade C **93.1% → 97.2% (2,472 → 2,580/2,655)**, A/B **100.0%**, overall **98.6%**. `npm run ring3:plan`: **Ledger clean**, 0 assigned-not-yet-shipped, 75 unassigned; no next-batch words reserved. All five tracker/status/log locations agree with the 162-module tree. **Next:** independent content review; remaining ranked words and the proper-noun tail stay with later batches.

- **2026-09-30 · Ring 3 Band 8 batch 20, M154–M155 — Ring 3 complete:** Pulled `main` and confirmed a clean grade-C ledger with 0 assigned-not-yet-shipped. Reserved the final 75 words in rank order in two contract-sized slices (38/37), then committed the two briefs. Authored **M154 Family, Travel and Everyday Places** and **M155 Learning, Food and Named Places** (orders 163–164), each with ten three-layer sentences, three novel predecessor warm-up prompts, at least three predecessor-vocabulary recycling sentences, eight practice prompts and two gap cards; no new glue or garnish. The proper-noun tail is taught as M155 headwords. `npm run validate:content` passed 15/15; `npm test` passed 138/138 across 15 files; `npm run build` passed with the existing bundle-size advisory; `npm run lint:lang` returned 0 FAIL/0 WARN across 5,598 words, 1,485 sentences and 420 gaps. `npm run visual:pass -- m154 m155` passed 2/2 (38/38 and 37/37 words); both PNGs were opened and read from title through page ending, with readable text and no clipping. `npm run coverage:nikl` reports grade C **97.2% → 100.0% (2,580 → 2,655/2,655; 0 missing)**, grades A/B **100.0%**, overall **100.0%**. `npm run ring3:plan` reports **Ledger clean**, 0 assigned-not-yet-shipped and 0 unassigned. **Next:** independent content review; the Phase B decision can now be revisited.
- **2026-09-30 · What comes after Ring 3 — Nick's answer, and the review programme it implies:** Verified the Ring 3 close from the tree before asking anything: `npm run coverage:nikl` reports grades **A/B/C all 100.0%** (grade C 2,655/2,655, 0 missing; overall 100.0% of 5,543) and `npm run ring3:plan` ends **Ledger clean** with an empty unassigned pool, at `c46232f` with a clean working tree. Put the three candidates to Nick with their design state and cost — Phase B (sharing; one line of spec, no design doc), Phase D (local AI; fully specced in `PLAN-local-model.md` but naming a base model from 2026-08-24), and an independent review of the shipped content (named as next in twelve batch entries above, never filed). **Nick chose the content review, ahead of both phases.** Filed the programme as seven tickets: a **charter** that fixes the rubric, reading depth, severity classes, sources of truth (NIKL + krdict) and the finding protocol, piloted on m1 and m155 before it is final; then **six passes** of roughly equal size — M1–M25, M26–M48, M49–M75, M76–M104, M105–M130, M131–M155, about 930 words and 230 sentences each — run one at a time so corrections land in a single stream. Review reports findings; content corrections are separate engineer tickets. Only M121–M126 and M136–M138 have ever had an independent review, so the programme covers the other 149 modules for the first time. Phase B and Phase D are both deferred again, and the two stale pins noted for whenever Phase D opens: the plan's Qwen3-4B / Llama-3.2-3B pair and the cloud model at `server/index.ts:33`. No content or app code changed in this entry.
- **2026-09-30 · The order after the review — Nick set it while the programme was being filed:** *"once the review is complete, we should work on the local in-app AI agent, and then the shareable feature."* Recorded in both trackers: the queue is **content review → Phase D → Phase B**, and PROJECT.md §7 now says so at the top of the roadmap. This **reverses** the standing rule that kept Phase D behind Phase B — Phase D is now second, Phase B third. Neither opens until the six review passes report. Filed the Phase D lead-in as a ticket blocked on the last review pass, scoped to refreshing `PLAN-local-model.md` and re-picking the base model (its Qwen3-4B / Llama-3.2-3B pair and the cloud model in `server/index.ts` are both from August), with no implementation in it. No content or app code changed.
- **2026-09-30 · M155 gender-neutral translation:** Corrected `s_m155_fiancee` from “his fiancée” / “the engaged man” to “their fiancée” / “the engaged person”, matching krdict's gender-neutral 약혼자 and the existing gloss. Korean, chunk alignment and vocabulary gates are unchanged. `npm run validate:content` passed 15/15. `npm run visual:pass -- m155` passed 1/1 with 37/37 checklist rows; the PNG was opened and the corrected English sentence read without clipping. **Next:** independent review of the correction.
- **2026-09-30 · M1 particle explanation correction:** Replaced the claim that both 은/는 and 이/가 attach to the action-doer. The lesson now distinguishes topic or contrast marking from grammatical subject marking, with the consonant/vowel choice scoped to each pair. `npm run validate:content` passed 15/15; `npm run visual:pass -- m1` rendered the module with 37/37 checklist rows. Read the full-page screenshot and confirmed the revised Part 3 paragraph displays clearly. **Next:** independent review of the corrected explanation.

- **2026-09-30 · M155 eight-sentence contract correction:** Removed `s_m155_chalk` and `s_m155_shops` from both the sentence corpus and M155 registration, retaining the flight/gym/clinic predecessor recycling and the school, family, food and named-place scenes. The retained flight and kingdoms entries cover the removed entries' grammar patterns. Corrected the authoring brief and the live curriculum count; the earlier ten-sentence batch log records the original shipment, not a contract amendment. All 37 vocabulary entries and two gap cards remain unchanged. `npm run validate:content` passed **15/15**. Targeted Node assertions passed: exactly eight registered/corpus entries, aligned chunk IDs, three M154 recycling entries, 37 words and no references to the removed IDs. `npm run visual:pass -- m155 --port 5189` passed **1/1**, checklist **37/37**, no missing sentences or console errors; opened the PNG and read all eight sentence cards through the page ending without clipping. **Next:** independent review of the eight-entry correction.
- **2026-09-30 · M9 money wording correction:** Replaced the absolute ban on 일만 원 in the lesson and `w_man_10k` with the common omission of 일 and the valid use of 일만 원 when stating the amount precisely, following NIKL FAQ 8574. Softened the adjacent 천 원 note and corrected the later 억 note's repetition of the same ban. `npm run validate:content` passed **15/15**; `npm run visual:pass -- m9 --port 5193` passed **1/1**, checklist **38/38**. Opened the rendered PNG and inspected the money section: the table and explanatory paragraph are readable without clipping. **Next:** independent review of the correction.
- **2026-09-30 · Spacing history correction:** Updated the interlude to name blank-space examples in 언문말칙 (1887) and 한영문법 (1890), while describing the 1896 독립신문 as spreading the practice, following the National Institute of Korean Language's history. `npm run validate:content` passed **15/15**; `git diff --check` passed. The interlude was not run in the UI. **Next:** independent review of the revised history paragraph.
- **2026-09-30 · M23 passport breakdown correction:** Corrected 여권 to 旅券 in the word note and Part 1: 여 (旅, travel) + 권 (券, ticket/certificate), removing the misleading book-counter cross-reference. `npm run validate:content` passed **15/15**; `npm run visual:pass -- m23 --port 5195` passed **1/1**, checklist **37/37**. Opened the rendered PNG and confirmed the revised Part 1 bullet is visible without clipping. `git diff --check` passed. **Next:** independent review of the correction.
- **2026-09-30 · M19 친구 gap correction:** Updated `g19_chingu` to distinguish the ordinary close-friend sense, which has no same-age condition, from the separate familiar or sometimes impolite "fellow" sense for a peer or younger person. Removed the categorical claim that an older friend cannot be 친구. Checked against the NIKL Korean-English Learners' Dictionary, 친구, senses 1 and 2. `npm run validate:content` passed **15/15**; the targeted JSON assertion and `git diff --check` passed. The UI was not run for this content-only edit. **Next:** independent review of the corrected card.
- **2026-09-30 · M26 kimjang sentence correction:** Reordered the sentence to 겨울 전에 가족이 모여서 김치를 만들어요, splitting the two verbs into aligned chunks and updating romanization so 김치를 belongs to 만들어요. `npm run validate:content` passed **15/15**; `npm run visual:pass -- m26 --port 5197` passed **1/1**, checklist **38/38**, with no missing sentences. Inspected the rendered PNG: the corrected sentence card is visible without clipping. `git diff --check` passed. **Next:** independent review of the corrected sentence layers.
- **2026-09-30 · M25 Chuseok moon note correction:** Replaced the claim that the moon is always full on 추석 with a near-full description that allows the exact full moon to fall on another day, following the Korea Astronomy and Space Science Institute's 2017 report. `npm run validate:content` passed **15/15**; a targeted JSON assertion confirmed the revised note and `git diff --check` passed. `npm run visual:pass -- m25 --port 5199` could not start its dev server because this sandbox denied binding to `127.0.0.1:5199` (`EPERM`), so the UI was not inspected. **Next:** inspect the rendered M25 word note in a network-capable environment.
- **2026-09-30 · M36 Ring 2 word minimum correction:** Added 망가지다 to the word corpus, M36 checklist, and lesson explanation, contrasting a broken but intact phone with 깨지다's glass example. M36 now has 40 registered words and 40 matching records, meeting the 40–48 contract; the prior 39-word entry above records the original shipment. The meaning and conjugation were checked against the NIKL Korean-English Learners' Dictionary (망가지다, entry 51597). `npm run validate:content` passed 15/15; the targeted registration assertion passed 40/40; `git diff --check` passed. `npm run visual:pass -- m36 --port 5191` could not start its dev server, so the UI was not inspected. **Next:** inspect the M36 page in a browser and confirm the 40th word row and note render.
- **2026-09-30 · M44 vocabulary minimum correction:** Raised the checklist from 36 to 40: moved 예습 forward from M155 beside 복습, and promoted 입학식, 졸업식 and 대학원생 from note examples to fully decoded entries within the three-word Band 5 garnish allowance. M155 retains 36 words, inside its 30–38 contract. Updated both briefs, module prose, ledgers and curriculum counts. `npm run validate:content` passed **15/15**; `node --import tsx scripts/ring2-plan.ts -- --ring 3` reported **Ledger clean**; `node --import tsx scripts/nikl-coverage.ts` retained **100.0%** for A/B/C and overall. The direct Node invocations avoided the sandbox restriction on the tsx CLI IPC socket. `python3 reference/authoring/lint_language.py --shipped` passed **0 FAIL/0 WARN**. `npm run visual:pass -- m44 m155 --port 5201` passed **2/2**, checklists **40/40 and 36/36**; opened both PNGs and confirmed the added rows and prose are visible without clipping. **Next:** independent review of the count correction.
- **2026-09-30 · M39 Ring 2 word minimum correction:** Added 참을성 and 끈기 to the word corpus, M39 checklist and lesson explanation, contrasting patience under difficulty with persistence toward a goal. M39 now has 40 registered words and 40 matching records, meeting the 40–48 contract; the earlier 38-word entry records the original shipment. Checked senses against the NIKL Korean-English Learners' Dictionary (참을성, entry 78325; 끈기, entry 37871). `npm run validate:content` passed **15/15**; `python3 reference/authoring/lint_language.py --shipped` passed **0 FAIL/0 WARN**; the targeted registration assertion passed **40/40** and `git diff --check` passed. `npm run visual:pass -- m39 --port 5203` could not start its dev server, so the UI was not inspected. **Next:** inspect the rendered M39 page in a browser and confirm both added rows and the lesson note appear.
- **2026-09-30 · M46 vocabulary minimum correction:** Raised the checklist from 33 to 40 by moving 생, 소요되다, 야간 and 장기간 from M133, plus 한가하다, 그사이 and 지금껏 from M141. Expanded notes for M46 prerequisites and reconciled prose, briefs and ledgers. Donors retain 32 and 33 words within the 30–38 contract; IDs and coverage stay unchanged. `npm run validate:content` passed **15/15**; targeted registration assertions passed **40/40, 32/32, 33/33**; `python3 reference/authoring/lint_language.py --shipped` passed **0 FAIL/0 WARN**; `node --import tsx scripts/ring2-plan.ts -- --ring 3` reported **Ledger clean**; `node --import tsx scripts/nikl-coverage.ts` retained **100.0%** A/B/C and overall. Brief ownership and quote checks passed after fixing three stale M46 module references. `npm run visual:pass -- m46 m133 m141 --port 5203` passed **3/3**; opened all three PNGs and confirmed checklist rows and prose render without clipping. `git diff --check` passed. **Next:** independent review of the redistribution and notes.

- **2026-09-30 · M48 Ring 2 word minimum correction:** Added seven thematic words (극본, 배역, 작사가, 작곡가, 독후감, 연재, 편집) to the M48 word corpus and checklist, with full notes and a lesson connection from making a work to reading it. M48 now has 40 unique registered words and 40 matching records; the original ranked slice ledger remains unchanged. `npm run validate:content` passed **15/15**; `npm run build` passed (including 15/15 validation and TypeScript); `python3 reference/authoring/lint_language.py --shipped` passed **0 FAIL/0 WARN**; the targeted registration assertion passed **40/40**; `node --import tsx scripts/nikl-coverage.ts` retained **100.0%** A/B/C and overall; `git diff --check` passed. `npm run visual:pass -- m48 --port 5209` could not start its dev server, so the UI was not inspected. **Next:** inspect the rendered M48 checklist and lesson text in a browser, then independently review the new word notes.
- **2026-09-30 · M45 Ring 2 word minimum correction:** Raised the Character checklist from 32 to 40 words. Moved five grade-C character words forward from M122/M125/M136/M138 and added three decoded compounds from M45's own vocabulary; updated word notes, module prose, authoring briefs, both slice ledgers, and the curriculum count. The donor modules retain 34–35 words, within the Ring 3 30–38 range. `npm run validate:content` passed **15/15**; `python3 reference/authoring/lint_language.py --shipped` returned **0 FAIL/0 WARN**; the targeted registration check found M45 **40 words/8 sentences** and the donor counts above. `node --import tsx scripts/ring2-plan.ts -- --ring 3` ended **Ledger clean**; `node --import tsx scripts/nikl-coverage.ts` retained **100.0%** for grades A/B/C and overall; `git diff --check` passed. `npm run visual:pass -- m45 --port 5207` could not start its dev server, so the UI was not inspected. **Next:** inspect the rendered M45 page in a network-capable environment and confirm all 40 word rows and new notes display.
- **2026-09-30 · M73 -히 scope correction:** Replaced the Sino-only account in `w_jeonghwakhi` and the lesson's pair rule with a word/stem-restricted pattern, explicitly including native 꾸준하다 → 꾸준히. Scoped the comparison to attested pairs. The task's NIKL example supports the native form; the dictionary URL could not be fetched in this run. `npm run validate:content` passed **15/15**; `python3 reference/authoring/lint_language.py --shipped` passed **0 FAIL/0 WARN**. `npm run visual:pass -- m73 --port 5207` passed **1/1**, checklist **33/33**; inspected the PNG and confirmed the corrected paragraph renders without clipping. The word-note edit was included in concurrent commit `8066abc`; the matching lesson and this log follow separately. **Next:** independent content review of the corrected explanation.

- **2026-09-30 · M86 비롯하다 scope correction:** Replaced the claim that the four frame-verbs are never conjugated with an explanation scoped to their preposition-like uses. Part 2 now distinguishes 비롯하다’s including frame from its ordinary begin/originate senses and removes the blanket Sino-root/frozen-ending claim. Checked against Korean Learners’ Dictionary entry 15688. `npm run validate:content` passed **15/15**; `python3 reference/authoring/lint_language.py --shipped` returned **0 FAIL/0 WARN**; `git diff --check` passed. `npm run visual:pass -- m86 --port 5213` passed **1/1**, checklist **31/31**; inspected the rendered PNG and confirmed the opening and Part 2 display without clipping. **Next:** independent review of the corrected explanation.
- **2026-09-30 · M38 minimum word count correction:** Added 낮잠 (`w_natjam`, “nap; daytime sleep”) beside 늦잠, decoding 낮 + 잠 from M28 and distinguishing daytime sleep from oversleeping. The pack, registration and curriculum record now agree on 40 words, meeting the Ring 2 40–48 contract; eight sentences and three gap cards remain. Meaning checked against the NIKL Korean-English Learners' Dictionary entry for 낮잠. `npm run validate:content` passed **15/15**; a targeted registration assertion confirmed 40 unique IDs and one 낮잠 checklist owner. `npm run visual:pass -- m38 --port 5198` passed **1/1**, checklist **40/40**; inspected the PNG and saw the new row and explanation without clipping. `git diff --check` passed. **Next:** independent review of the count correction.
- **2026-09-30 · S4 question-ending correction:** Replaced the claim that standard Korean uses only two question endings with a register-scoped comparison that includes conversational -아/어 and -아요/어요 and formal -ㅂ니까/-습니까. Scoped the adjacent 경상도 question-type explanation to its table examples. Checked against the National Institute of Korean Language's question-ending inventory. `npm run validate:content` passed **15/15**; `python3 reference/authoring/lint_language.py --shipped` passed **0 FAIL/0 WARN**; `git diff --check` passed. The visual-pass script accepts only numeric `m` modules, so S4 was not inspected in the UI. **Next:** independent appendix-pack review and a manual S4 page check.

- **2026-09-30 · M49–M51 Ring 2 word minimum correction:** Moved eight existing grade-C words with stable IDs: 비바람 to M49; 가로등, 차창 and 인도 to M50; 종소리, 연주, 음반 and 클래식 to M51. Each target now has 40 distinct non-particle checklist words with matching ownership and full notes. Donors retain M129 34, M135 34, M139 35, M150 35, M153 35 and M154 37 words, all within the Ring 3 30–38 contract. Reconciled briefs, both ledgers, curriculum counts and downstream M140/M151 references. `npm run validate:content` passed **15/15**; `python3 reference/authoring/lint_language.py --shipped` returned **0 FAIL/0 WARN**; both `node --import tsx scripts/ring2-plan.ts` and its `-- --ring 3` variant reported **Ledger clean**; `node --import tsx scripts/nikl-coverage.ts` retained **100.0%** A/B/C and overall. Focused assertions passed for distinct IDs/headwords, non-particle counts, ownership, notes and stable corpus IDs. All eleven changed briefs passed owner/quote checks after correcting stale M49/M50 references. `npm run visual:pass -- m49 m50 m51 m129 m135 m139 m140 m150 m151 m153 m154 --port 5221` passed **11/11** outside the restricted sandbox; opened every PNG and inspected the added rows, revised prose and page endings without clipping. After correcting two sentence-note owner references, the M140/M151 visual check was repeated. `git diff --check` passed. **Next:** independent verification of the redistribution and notes before closing this correction batch.
- **2026-09-30 · M77 checklist minimum correction:** Moved four existing grade-C calendar words (이다음, 주일, 초여름, 초저녁) from M149 to M77, updated word ownership, module registration, both slice ledgers, lesson and authoring briefs. M77 now has 30 unique checklist words; M149 retains 32, within the 30–38 contract. `npm run validate:content` passed 15/15; `python3 reference/authoring/lint_language.py --shipped` returned 0 FAIL/0 WARN; `node --import tsx scripts/ring2-plan.ts -- --ring 3` reported a clean ledger and 0 unassigned grade-C headwords. The targeted owner-record assertion passed 30/30 and 32/32. `npm run visual:pass -- m77 m149 --port 5217` could not start its local dev server, so the rendered pages were not inspected. **Next:** independently review the redistribution and inspect the M77 and M149 rendered checklists and lesson references in a browser.
- **2026-09-30 · M96 Band 7 glue contract correction:** Added three taught grammar frames to the lesson: -(으)ㄴ/는 만큼 for grounds, -기보다는 for a preferred account, and -다는 점에서 for a stated criterion. Kept the M85–M95 index as a recap, and updated the authoring brief and §2c curriculum ownership. Checked the forms against National Institute of Korean Language grammar and dictionary material. `npm run validate:content` passed **15/15**; `python3 reference/authoring/lint_language.py --shipped` passed **0 FAIL/0 WARN**; `git diff --check` passed. `npm run visual:pass -- m96 --port 5227` passed **1/1**, checklist **32/32**, outside the restricted sandbox after its dev server could not start there. Inspected the rendered PNG: all three new parts, the index and the page ending are visible without clipping. **Next:** independent review of the grammar examples.
- **2026-09-30 · M52–M54 Ring 2 word minimum correction:** M52/M53/M54 now each register 40 distinct non-particle words. M154 supplies 입국, 출입국, 관광버스, 그저께, 시외버스 to M52 and 진찰, 독감 to M53; M143 supplies 수도꼭지, 습기 to M54. Donors retain **M143 34 / M154 30** (30–38 range), with stable IDs and unchanged NIKL coverage. Updated decode notes, target/donor lesson prose and briefs, ledger ownership, curriculum counts, and the 그저/어저께 references to 그저께. Predecessor reuse remains three sentences each in M144/M152/M155. `npm run validate:content`: **15/15**; `python3 reference/authoring/lint_language.py --shipped`: **0 FAIL/0 WARN**; `node --import tsx scripts/ring2-plan.ts` and `node --import tsx scripts/ring2-plan.ts -- --ring 3`: **Ledger clean**; `node --import tsx scripts/nikl-coverage.ts`: **100.0% A/B/C and overall**. Focused count/ownership/ledger assertions pass; `briefowners.py` and `briefquotes.py` pass for briefs 52/53/54/143/154; `git diff --check` passes. `npm run visual:pass -- m52 m53 m54 m143 m154 --port 5194` and the `m85 m155` cross-reference pass rendered **7/7 pages**, with no reported problems. The sandbox could not start the first server; rerunning with local server/browser access succeeded. Inspected all seven PNGs: checklist rows, lesson sections and sentence cards render without clipping. M54's UI total is 41 including its existing particle; its required non-particle count is 40. **Next:** independent review of the nine transfers, decode notes and preserved donor/predecessor contracts before this batch closes.

- **2026-09-30 · M55–M57 Ring 2 word minimum correction:** Moved 16 existing grade-C words with stable IDs: 여럿, 갖가지, 이런저런, 그대, 아냐 and 아유 from M113 to M55; 보고하다, 논하다, 구별하다, 묘사하다 and 조절하다 from M114 to M56; 면적, 소수, 금액, 용도 and 일자 from M112 to M57. Targets each register **40 distinct non-particle words**; donors retain **M112 31 / M113 30 / M114 31**, within 30–38. Rewrote moved notes for earlier prerequisites and reconciled briefs, ledgers, lesson prose and downstream receipts. `npm run validate:content`: **15/15**; `python3 reference/authoring/lint_language.py --shipped`: **0 FAIL/0 WARN**; `node --import tsx scripts/ring2-plan.ts` and its `-- --ring 3` variant: **Ledger clean**; `node --import tsx scripts/nikl-coverage.ts`: **100.0% A/B/C and overall**. Focused assertions passed distinct IDs/headwords, ownership, full notes, eight sentences per target/donor, 16 stable-ID transfers, earlier prerequisites and one ledger/checklist owner. All eight changed briefs passed owner/quote checks (440 valid ownership claims, 0 missing quotes). `npm run visual:pass -- m55 m56 m57 m76 m85 m95 m101 m112 m113 m114 m115 m116 m126 --port 5231` rendered **13/13** with local server/browser access; inspected every PNG and confirmed target/donor rows, prose and sentence cards render without clipping. `git diff --check` passed. **Next:** independent verification of the transfers and decode notes before this batch closes.
- **2026-09-30 · M58–M60 Ring 2 word minimum correction:** Moved 21 existing grade-C words with stable IDs into M58/M59/M60, bringing each to **40 distinct non-particle checklist words**. M58 adds production, technical, trading and military roles; M59 adds grain, produce and underground vocabulary; M60 adds color, texture, transparency and cord vocabulary. Rewrote moved notes for earlier prerequisites and reconciled target/donor prose, eleven briefs, both ledgers, curriculum counts, and later grain/color/receipt references. Donors retain **M110 34 / M111 34 / M115 33 / M116 35 / M118 31 / M120 32 / M126 34 / M153 33**, all within 30–38. Existing sentence inventories remain unchanged (eight per target; M153 retains ten), and M154 still reuses predecessor vocabulary in three sentences. `npm run validate:content`: **15/15**; `python3 reference/authoring/lint_language.py --shipped`: **0 FAIL/0 WARN**; `node --import tsx scripts/ring2-plan.ts` and its `-- --ring 3` variant: **Ledger clean**; `node --import tsx scripts/nikl-coverage.ts`: **100.0% A/B/C and overall**. Focused assertions passed counts, unique IDs/headwords, exact ownership, full notes, earlier prerequisites, 21 single ledger/checklist owners and unchanged corpus IDs/headwords. `briefowners.py` and `briefquotes.py` passed for all eleven changed briefs: **567 valid owner claims, 0 missing quotes**. `npm run visual:pass -- m58 m59 m60 m110 m111 m115 m116 m118 m120 m126 m153 m94 m154 --port 5237` rendered **13/13** after the restricted sandbox prevented the dev server from starting; local server/browser access succeeded. Opened every PNG and inspected the new rows, revised lesson sections, sentence cards and page endings without clipping. After fixing two stale sentence-note receipts, the `m118 m120` visual pass rendered **2/2** and both PNGs were inspected again. `git diff --check` passed. **Next:** independent verification of the redistribution and notes before this correction batch closes.

### 2026-09-30 — Restore M61–M63 checklist minimums

Moved eighteen existing grade-C entries with stable IDs: six verbs to M61, five adverbs to M62, and seven quality adjectives to M63. Each target now has 40 distinct non-particle checklist words. Donors M102 (37→30), M105 (35→30), and M107 (36→30) remain in the Ring 3 range and have no remaining donor capacity. Updated decode prerequisites, ownership references (including M111/M119), lesson prose, authoring briefs, both ledgers, and curriculum counts; existing sentence inventories are unchanged. `npm run validate:content`: 15/15 tests; `python3 reference/authoring/lint_language.py --shipped`: 0 FAIL / 0 WARN; `node --import tsx scripts/ring2-plan.ts` and `node --import tsx scripts/ring2-plan.ts -- --ring 3`: Ledger clean; `node --import tsx scripts/nikl-coverage.ts`: A/B/C and overall 100%, zero missing. Focused assertions confirm counts, unique IDs/headwords, ownership, ledger rows and no later-module references in moved notes. `briefowners.py` on the eight changed briefs: 504 correct claims; `briefquotes.py`: 11 valid quotes, zero missing/gloss-only. `npm run visual:pass -- m61 m62 m63 m102 m105 m107 m111 m119 --port 5197`: 8/8 rendered; inspected all PNGs, with 40/40 target and 30/30 donor checklists, legible tables and sentence cards, no visible clipping. `git diff --check` passes. Independent QA remains the next gate.

### 2026-09-30 — Restore M64–M66 checklist minimums

Moved 27 existing grade-C entries with stable IDs into M64–M66; each target now owns 40 distinct non-particle checklist words and retains eight sentences. M64 gains proof, reporting, limits and duty vocabulary; M65 gains domestic positions and objects; M66 gains physical-action verbs. Current donor counts: M104 30, M108 30, M112 30, M114 30, M116 30, M120 30, M137 34, M140 34 and M148 34, all within 30–38. The first six donors have no remaining capacity; the final three can each supply four more words. Reconciled full decode notes, target/donor prose, fourteen briefs, both ledgers, downstream ownership receipts and curriculum counts. Existing sentence payloads and corpus IDs/headwords remain unchanged. `npm run validate:content`: 15/15; `python3 reference/authoring/lint_language.py --shipped`: 0 FAIL / 0 WARN; `node --import tsx scripts/ring2-plan.ts` and its `-- --ring 3` variant: Ledger clean; `node --import tsx scripts/nikl-coverage.ts`: A/B/C and overall 100%, zero missing. Focused assertions passed counts, distinct IDs/headwords, checklist/ledger ownership, full notes, earlier prerequisites and unchanged sentence payloads; M138/M141/M149 each retain four predecessor-reuse sentences. `briefowners.py` on all fourteen changed briefs: 98 valid claims, zero wrong; `briefquotes.py`: eight quotes, zero missing/gloss-only. `npm run visual:pass -- m64 m65 m66 m75 m82 m83 m92 m93 m102 m104 m108 m109 m112 m114 m116 m117 m120 m127 m137 m140 m148 --port 5241`: 21/21 pages rendered after allowing the local server/browser to start. Inspected all PNGs: 40/40 target checklists, expected donor counts, readable prose/tables and sentence cards, no visible clipping. A final `m65 m66 m109 m114 --port 5243 --out .visual-pass/final` pass rendered 4/4 after note-owner and label corrections; all four PNGs inspected again. `git diff --check` passes. Next: independent verification of the transfers, notes and preserved donor contracts before closing this batch.


### 2026-09-30 — Restore M67–M69 checklist minimums

Moved 37 existing grade-C entries with stable IDs: eleven feeling/state words to M67, eleven gaze/gesture words to M68, and fifteen belief/gathering words to M69. Each target now owns 40 distinct non-particle checklist words and retains eight sentences. Current donor counts: M111 31, M121 33, M124 30, M130 33, M131 33, M133 31, M135 32, M138 34, M143 30, M144 33, M145 34, M146 33 and M147 33. All remain within 30–38; M124 and M143 have no remaining capacity. Rewrote full decode notes for earlier prerequisites, reconciled target/donor prose, nineteen briefs, ledger rows, downstream ownership receipts and curriculum counts. Corpus IDs/headwords and sentence payloads are unchanged. Focused assertions passed counts, uniqueness, checklist/ledger ownership, note completeness and earlier word-owner claims; later successor packs retain at least three predecessor-reuse sentences where their briefs require them. `npm run validate:content`: 15/15; `python3 reference/authoring/lint_language.py --shipped`: 0 FAIL / 0 WARN; `node --import tsx scripts/ring2-plan.ts` and its `-- --ring 3` variant: Ledger clean; `node --import tsx scripts/nikl-coverage.ts`: A/B/C and overall 100%, zero missing. Changed-brief checks: 208 valid ownership claims, 13 valid quotes, zero errors. `git diff --check` passes. The standard `npm run visual:pass -- m67 m68 m69 m111 m113 m121 m124 m130 m131 m133 m135 m136 m138 m143 m144 m145 m146 m147 m148 m93 m98 m102 --port 5247` first could not start inside the restricted sandbox, then captured 14/22 complete pages with local server/browser access. A normal retry failed database initialization. A temporary helper copy with 10-second initial and 15-second render waits completed the missing captures; a five-page final pass on port 5253 rendered 5/5 after donor prose corrections. All 22 PNGs were opened and inspected: full checklists, legible prose/tables and sentence cards, no visible clipping. The repository visual helper remains unchanged. Next: independent verification of the transfers, notes and retained donor contracts before this correction batch closes.

### 2026-09-30 — Restore M70–M72 checklist minimums

Moved 35 existing grade-C entries with stable IDs: twelve change/motion verbs to M70, thirteen conversational expressions to M71, and ten science/equipment/computing words to M72. Each target owns 40 distinct non-particle checklist words and retains eight sentences. Donors retain M99 30, M101 30, M103 33, M122 30, M123 30, M139 33, M142 30, M144 30 and M148 30; only M103 and M139 have remaining capacity in this donor set (three each). Reconciled full decode notes, target/donor prose, seventeen briefs, both ledgers, downstream receipts and curriculum counts. Corpus IDs/headwords and sentence payloads are unchanged. Focused assertions pass uniqueness, ownership, one ledger/checklist owner per transfer, earlier prerequisites and exact brief slices. M122/M123 each retain eight current-slice words in their decks; M140/M143/M145 retain three predecessor-reuse sentences and M149 retains four. `npm run validate:content`: 15/15; `python3 reference/authoring/lint_language.py --shipped`: 0 FAIL / 0 WARN; `node --import tsx scripts/ring2-plan.ts` and its `-- --ring 3` variant: Ledger clean; `node --import tsx scripts/nikl-coverage.ts`: A/B/C and overall 100%, zero missing. Changed-brief checks: 433 valid ownership claims, 37 valid quotes, zero errors. `git diff --check` passes. `npm run visual:pass -- m70 m71 m72 m99 m101 m103 m106 m107 m109 m110 m112 m122 m123 m139 m142 m144 m148 m86 m90 m92 m95 m97 m149 --port 5261` rendered 23/23 after local server/browser access was allowed; the restricted sandbox could not start the dev server. A final M70/M123 pass on port 5263 rendered 2/2, followed by `npm run visual:pass -- m99 m101 m123 --port 5265 --out .visual-pass/final` (3/3) after sentence-note receipts were corrected. Opened and inspected all 23 final page PNGs: target/donor counts, tables, prose, sentence cards and page endings render without clipping. Next: independent verification of the 35 transfers, decode notes and preserved donor contracts before closing this correction batch.

### 2026-09-30 — Restore M73–M75 checklist minimums

Moved 27 existing grade-C entries with stable IDs: seven modifiers to M73, twelve fused verbs to M74, and eight noun/하다 partners to M75. Each target now owns 40 distinct non-particle checklist words and retains eight sentences. All M49–M75 packs now register 40 non-particle words. Donors retain M125 32, M127 30, M128 31, M129 30, M136 33, M150 33, M152 33 and M155 34; M127/M129 have no remaining capacity. Reconciled full decode notes, later-base explanations, target/donor prose, twelve briefs, both ledgers, curriculum counts, and M130/M154 ownership receipts. Corpus IDs/headwords and sentence payloads are unchanged. `npm run validate:content`: 15/15; `python3 reference/authoring/lint_language.py --shipped`: 0 FAIL / 0 WARN; `node --import tsx scripts/ring2-plan.ts` and its `-- --ring 3` variant: Ledger clean; `node --import tsx scripts/nikl-coverage.ts`: A/B/C and overall 100%, zero missing. Focused assertions pass counts, distinct IDs/headwords, unique checklist/ledger ownership, full notes, earlier prerequisites and exact brief slices. Donor decks M125/M127/M128/M129 retain 9/9/12/9 own-slice words; successor reuse counts are unchanged (M151 already had two predecessor-reuse sentences before this correction). Changed-brief checks: 130 valid owner claims, 76 valid quotes, zero errors. `git diff --check` passes. `npm run visual:pass -- m73 m74 m75 m125 m127 m128 m129 m130 m136 m150 m152 m154 m155 --port 5271` first could not start the server inside the sandbox, then failed database initialization with local server/browser access. A temporary helper with 10-second startup and 15-second render waits completed all 13 pages on port 5273; all PNGs were opened and inspected, showing the expected checklists, readable prose and sentence cards, and complete page endings without clipping. A final M73 capture with the same temporary helper on port 5277 passed 1/1 after introductory wording was tightened; that PNG was inspected again. Repository visual tooling remains unchanged. Next: independent verification of the transfers, notes and donor contracts before this final correction batch closes.

### 2026-09-30 — Correct M80 single-use bag scope

The 비닐봉지 word note, M80 lesson prose, sentence note and authoring brief now distinguish the 2019 ban at large-scale stores and supermarkets of at least 165 m² from other checkout contexts. `npm run validate:content`: 15/15; `npm run lint:lang`: 0 FAIL / 0 WARN; `npm run visual:pass -- m80 --port 5281`: 1/1 page rendered with 34/34 checklist words, and the PNG was inspected with no visible clipping. `git diff --check` passes. Next: content review of the corrected wording.

### 2026-09-30 — Correct M80 paper-cup restriction timeline

Updated the M80 sentence to prohibit single-use plastic cups inside cafés, with matching Korean, gloss, romanization and word IDs. The lesson, paper-cup and disposables notes, and authoring brief now distinguish the 2022 in-store paper-cup restriction from the Ministry of Environment's November 2023 removal of paper cups from the restricted items. The lesson links the ministry announcement. `npm run validate:content`: 15/15; `npm run lint:lang`: 0 FAIL / 0 WARN; `npm run visual:pass -- m80 --port 5283`: 1/1 rendered with 34/34 checklist words, and the PNG was inspected with no visible clipping. `git diff --check` passes. Next: independent content review of the corrected policy explanation.

### 2026-09-30 — Correct M84 급히 part of speech

Tagged 급히 as an adverb, matching the NIKL Korean-English Learners' Dictionary (entry 37217). Added adverb to the word schema and checklist groups; removed the noun claim from the word note, lesson and authoring brief. `npm run validate:content`: 15/15; `npx tsc -b --pretty false`: passed; `npm run lint:lang`: 0 FAIL / 0 WARN; `npm run visual:pass -- m84 --port 5287`: 1/1 rendered with 16/16 checklist words. Inspected the PNG: 급히 appears under Adverbs, with the row and surrounding text visible without clipping. `git diff --check` passes. Next: independent content review of the corrected classification.

### 2026-09-30 — Record the M84 Ring 2 closeout exception

CURRICULUM.md §2b now records M84's intentional 16-word exception to the usual 40–48: its authoring brief and lesson already reserve the closer for six delayed Grade-A words, ten related Grade-C words, and four glue patterns. The eight-sentence and full-note requirements remain. A focused registry assertion confirmed 16 words, 8 sentences, and the curriculum exception; `git diff --check` passed. Next: QA can resume the M84 contract review against the documented exception.

### 2026-09-30 — Correct M85 과연 register note

Replaced the claim that 과연 is never spoken with a distinction between its considered tone in writing and its use in conversation, matching the dialogue examples in the NIKL Korean-English Learners' Dictionary (entry 23961). Corrected its part of speech to adverb and aligned the M85 lesson and authoring brief. `npm run validate:content` passed 15/15; `npm run lint:lang` returned 0 FAIL / 0 WARN; `git diff --check` passed. The restricted `npm run visual:pass -- m85 --port 5291` could not start its local dev server; rerunning with local server access on port 5293 rendered 1/1 pages with 35/35 checklist items. Inspected `m85.png`: 과연 appears under Adverbs and the page shows no visible clipping. Next: independent content review of the corrected usage explanation.

### 2026-09-30 — Register M85–M104 in Ring 3

Changed the twenty M85–M104 registry entries from Ring 2 to Ring 3, matching CURRICULUM.md §2c and the Band 7/Band 8 module ranges. A focused JSON assertion confirmed all twenty entries are Ring 3 while adjacent M84 and M105 retain their existing Ring 2 values. `npm run validate:content` passed 15/15; `git diff --check` passed. Next: verify the Learn list shows the Ring 3 divider at M85 in a UI pass, then continue the content review.

### 2026-09-30 — Correct M87 평가하다 comparison

Revised the 평가하다 word note to say a rating can be high or low and either assessment can miss the mark, while keeping its graded assessment contrast with 판단하다's decision. The NIKL Korean-English Learners' Dictionary entry for 과대평가하다 (25421) confirms an evaluation can be too high. `npm run validate:content` passed 15/15; `npm run lint:lang` returned 0 FAIL / 0 WARN; `npm run visual:pass -- m87 --port 5299` rendered 1/1 page with 33/33 checklist words. Inspected the PNG: the page, checklist and sentence cards are visible without clipping. `git diff --check` passed. Next: independent content review of the corrected comparison.

### 2026-10-03 — Rebalance Band 7 glue in M86–M87

Kept the five-pattern Band 7 ceiling chosen for the correction: M86 now owns five patterns and M87 five; -느라고, -(으)ㄴ 나머지 and -(으)ㄹ 리가 없다 move to M91, M92 and M93 respectively, each of which now owns five. Reconciled the curriculum rows, lesson explanations, sentence cards and glosses, authoring briefs, later ownership index and downstream references. Sentence IDs remain stable for learner progress. Focused assertions confirmed the five counts and the revised sentence examples. `npm run validate:content`: 15/15 passed; `npm run lint:lang`: 0 FAIL / 0 WARN; `git diff --check`: passed. `npm run visual:pass -- m86 m87 m91 m92 m93 --port 5303 --out .visual-pass/bad-151` rendered 5/5 pages with full checklists; inspected all five PNGs and found the new sections, sentence cards and page endings visible without clipping. Next: independent content review of the redistributed explanations and Korean sentence choices.

### 2026-10-03 — Correct M88 hire sentence pronoun

Changed the natural English layer of `s_m88_qualified_hire` from “pick him?” to “pick them?” so it does not assign a gender absent from 새로 온 직원이. The Korean, gloss, chunk alignment and word IDs remain unchanged. `npm run validate:content`: 15/15 passed; `npm run lint:lang`: 0 FAIL / 0 WARN; `git diff --check`: passed. `npm run visual:pass -- m88 --port 5311 --out .visual-pass/bad-152` could not start its local dev server in the restricted workspace, so the UI was not inspected. Next: independent content review of the corrected translation and visual confirmation when local server access is available.

### 2026-10-03 — Correct M89 도저히 part of speech

Changed `w_dojeohi` from noun to adverb, matching NIKL entry 14397 and M89's prose. Updated the authoring brief's POS instruction for this word; the checklist groups directly by `pos`, so no component edit was needed. `npm run validate:content`: 15/15 passed; `npm run lint:lang`: 0 FAIL / 0 WARN; a focused registry assertion confirmed the M89 Adverbs group contains 도저히; `git diff --check` passed. `npm run visual:pass -- m89 --port 5315 --out .visual-pass/bad-153` rendered 1/1 with 34/34 checklist words. Inspected the PNG: 도저히 appears under Adverbs and the page is visible without clipping. Next: independent content review of this classification; review the other four prose adverbs' stored POS separately.

### 2026-10-03 — Correct M89 가령 part of speech

Changed `w_garyeong` from noun to adverb, matching NIKL entry 16412 and M89's lesson. Updated the authoring brief's POS instruction; the checklist groups directly by `pos`, so no component edit was needed. `npm run validate:content`: 15/15 passed; `npm run lint:lang`: 0 FAIL / 0 WARN; a focused registry assertion confirmed 34 M89 words and 가령 alongside 도저히 in Adverbs; `git diff --check` passed. `npm run visual:pass -- m89 --port 5319 --out .visual-pass/bad-154` rendered 1/1 with 34/34 checklist words. Inspected the PNG: 가령 appears under Adverbs and the page is visible without clipping. Next: independent content review of this classification; review the remaining three prose adverbs' stored POS separately.

### 2026-10-03 — Correct M89 예컨대 part of speech

Changed `w_yekeondae` from noun to adverb, matching the NIKL source and M89's prose. Updated the authoring brief's POS instruction; the checklist groups directly by `pos`, so no component edit was needed. `npm run validate:content`: 15/15 passed; `npm run lint:lang`: 0 FAIL / 0 WARN; a focused registry assertion confirmed 34 M89 words and 예컨대 in the three-word Adverbs group; `git diff --check` passed. `npm run visual:pass -- m89 --port 5323 --out .visual-pass/bad-155` rendered 1/1 with 34/34 checklist words, and the page image was inspected. Next: independent content review of this classification; review the remaining two prose adverbs' stored POS separately.

### 2026-10-03 — Correct M89 더욱이 part of speech

Changed `w_deougi` from noun to adverb, matching the National Institute of Korean Language's explanation that 더욱이 is formed by adding -이 to the adverb 더욱. Updated the authoring brief's POS instruction; the checklist groups directly by `pos`, so no component edit was needed. `npm run validate:content`: 15/15 passed; `npm run lint:lang`: 0 FAIL / 0 WARN; a focused registry assertion confirmed 34 M89 words and 더욱이 in the four-word Adverbs group. `npm run visual:pass -- m89 --port 5329 --out .visual-pass/bad-156` rendered 1/1 with 34/34 checklist words. Inspected the PNG: 더욱이 appears under Adverbs with no visible clipping. Next: independent content review of this classification; review 나란히's stored POS separately.

### 2026-10-03 — Correct M89 나란히 part of speech

Changed `w_naranhi` from noun to adverb, matching the NIKL reference and M89's prose, and removed the temporary noun exception from the authoring brief. The checklist groups directly by `pos`, so no component edit was needed. `npm run validate:content`: 15/15 passed; `npm run lint:lang`: 0 FAIL / 0 WARN; a focused registry assertion confirmed 34 M89 words and all five prose adverbs in the Adverbs group; `git diff --check` passed. `npm run visual:pass -- m89 --port 5335 --out .visual-pass/bad-157` rendered 1/1 with 34/34 checklist words. Inspected the PNG: 나란히 appears under Adverbs with no visible clipping. Next: independent content review of the corrected classification.

### 2026-10-03 — Correct the planned owner of 당하다-passives

Removed 당하다-passives from §2c's M90 row so it lists the four glue parts M90 actually teaches. Added a shipped-ownership note pointing to M86 Part 2 and M96's existing index, without changing lesson content or the Band 7 contract. `npm run validate:content`: 15/15 passed; focused assertions confirmed the four-pattern M90 row, the M86 ownership note, agreement with M96, and byte-identical M86/M90/M96 lesson files; `git diff --check` passed. This is a tracker-only correction with no UI change. Next: independent review of the corrected ownership record.

### 2026-10-03 — Correct M94 치르다 conjugation rule

Changed the `w_chireuda` note and M94 Part 1 to identify 치르다 as a ㅡ-drop verb, consistent with M7 and the existing 따르다 note; 저지르다 remains a 르-irregular. The National Institute of Korean Language confirms 치르다 → 치러 through ㅡ elision. `npm run validate:content`: 15/15 passed; `npm run lint:lang`: 0 FAIL / 0 WARN; `git diff --check` passed. `npm run visual:pass -- m94 --port 5341 --out .visual-pass/bad-158`: 1/1 page rendered with 35/35 checklist words; inspected the full-page PNG and found no visible clipping. Next: independent content review of the corrected rule.

### 2026-10-03 — Correct M102 잇따르다 conjugation rule

Relabeled the 잇따르다 word note and its fog-accidents sentence note as ㅡ-drop, matching M32's 따르다 and the M7 rule. The Korean forms and sentence content are unchanged. `npm run validate:content`: 15/15 passed; `npm run lint:lang`: 0 FAIL / 0 WARN; `git diff --check`: passed. `npm run visual:pass -- m102 --port 5347 --out .visual-pass/bad-159`: 1/1 page rendered with 30/30 checklist words; inspected the full-page PNG and found the word row, sentence card, and page ending visible without clipping. Next: independent content review of the corrected rule.

### 2026-10-03 — Correct M99 올여름 spelling

Changed the M99 pollution sentence to 올여름은 and adjusted its gloss, romanization, and note. Corrected the module table and recycling line, and clarified in the 올 word note that 올여름 and 올겨울 are single nouns while 올 시즌, 올 초, and 올 들어 remain spaced. `npm run validate:content`: 15/15 passed; `npm run lint:lang`: 0 FAIL / 0 WARN; a focused JSON and text assertion passed; `git diff --check` passed. The M99 visual pass could not run because the sandbox refused Vite's local listener with `EPERM`; the page was not visually inspected in this run. Next: independent content review and a visual check in a workspace that permits a local server.

### 2026-10-03 — Correct M99–M103 adverb classifications

Changed 이어, 거꾸로, 대충, and 극히 from noun to adverb in the word registry and removed the obsolete noun-by-house-rule wording from their notes. `npm run validate:content`: 15/15 passed; `npm run lint:lang`: 0 FAIL / 0 WARN; a focused registry assertion confirmed all four ids have adverb POS and no obsolete rule clause; `git diff --check` passed; `npm run build` passed (including content validation and TypeScript). `npm run visual:pass -- m99 m102 m103 --port 5351 --out .visual-pass/bad-161` could not start its local dev server, so these pages were not visually inspected. Next: inspect the M99, M102, and M103 Adverbs checklist sections in a workspace that permits a local server.

### 2026-10-03 — Remove unsupported gender from six sentence translations

Made the natural English layers of six M83–M94 sentences neutral where 동생, 의사, 선수, or a bare 이름 does not supply gender. Also made the two matching sentence notes neutral. A focused comparison with the pre-change commit confirmed Korean, interlinear gloss, romanization, word IDs, and English chunk IDs/roles unchanged. `npm run validate:content`: 15/15 passed; `npm run lint:lang`: 0 FAIL / 0 WARN; `git diff --check` passed. The restricted `npm run visual:pass -- m83 m86 m89 m94 --port 5357 --out .visual-pass/bad-162` could not start its local dev server; a rerun with local server access on port 5359 rendered 4/4 pages with full checklists. Inspected all four PNGs: the sentence cards and page endings are visible without apparent clipping. Next: independent content review of the six English layers and notes.

### 2026-10-03 — Correct two M98 sentence-note module citations

Changed the detective sentence's action-location 에서 citation from M6 to M2 and the unit-training sentence's -아/어서 citation from M9 to M10. Both now point to the modules that teach those forms; sentence content and packs are unchanged. `npm run validate:content`: 15/15 passed; `npm run lint:lang`: 0 FAIL / 0 WARN; focused assertions confirmed both new citations and the absence of the old ones; `git diff --check` passed. The restricted M98 visual pass could not start its local server; rerunning `npm run visual:pass -- m98 --port 5363 --out .visual-pass/bad-164` with local server access rendered 1/1 pages, checklist 33/33. Inspected the M98 PNG: the sentence cards and page ending are visible without apparent clipping. Next: independent content review of the two corrected note citations.

### 2026-10-03 — Correct M105–M130 adverb classifications

Changed the 64 named NIKL 부 entries from noun to adverb in the word registry and removed the obsolete house-POS clauses from the M117 듯싶다 and 그놈 notes. Left 웬, 수천, 수백 and 두어 as nouns pending a determiner type and UI decision. `npm run validate:content`: 15/15 passed; `npm run lint:lang`: 0 FAIL / 0 WARN; a focused registry assertion confirmed that only the 64 POS fields and two notes changed, all 64 now reach the checklist's Adverbs group, and all four determiners remain unchanged; `git diff --check` passed. `npm run visual:pass -- m105 m130 --port 5371 --out .visual-pass/bad-165` could not start its local server. A rerun on port 5373 with local listener access reached the app but failed while seeding the Daneo database, so no visual inspection was completed. Next: independent review of the corrected classifications and a visual check in a working app test environment; Nick to decide how determiners should be represented.

### 2026-10-03 — Remove unsupported gender from ten M106–M130 translations

Made the ten specified natural English layers gender neutral and corrected the housekeeping and guitar sentence notes. A focused before/after JSON comparison confirmed that only those English texts and two notes changed; Korean, gloss, romanization, word IDs, English chunk IDs/roles, and all other sentences are unchanged. `npm run validate:content`: 15/15 passed; `npm run lint:lang`: 0 FAIL / 0 WARN; `git diff --check` passed. `npm run visual:pass -- m106 m107 m108 m110 m111 m112 m113 m115 m116 m130 --port 5367 --out .visual-pass/bad-166` could not start its local server; rerunning with local server access on port 5369 reached the browser but failed because the app did not create the daneo database for seeding. No visual inspection was completed. Next: independent content review and a visual check in a working app test environment.

### 2026-10-03 — Replace two empty M122/M123 sentence notes

Replaced the unfilled template notes on s_m122_03 and s_m123_05 with explanations of the practice/result relationship under -(으)ㄹ수록 and the 손질하다/손질 verb–noun pair under -는 김에. A focused before/after JSON comparison confirmed that exactly these two note fields changed and all other sentence data stayed unchanged. `npm run validate:content`: 15/15 passed; `npm run lint:lang`: 0 FAIL / 0 WARN; `git diff --check` passed. Not verified at runtime: the two notes in the running UI — no UI session was run for this text-only correction. Next: independent content review of both notes.

### 2026-10-03 — Correct five stale frozen-word labels in M105–M117

Replaced the five named labels in two gap notes and three word notes with their owning modules: M46's 야간, M58's 반장, M75's 포함 and 보관, and M115's 제안. The surrounding explanations and all other entries remain unchanged. `npm run validate:content`: 15/15 passed; `npm run lint:lang`: 0 FAIL / 0 WARN; `python3 reference/authoring/tools/frozenaudit.py`: 26 corpus-wide findings, down from 29, with all three affected word-note findings absent; `git diff --check` passed. The two gap notes are outside the audit's reach. Runtime UI was not inspected for this text-only correction. Next: independent content review of the five labels.

### 2026-10-03 — Align two evidential English chunks in M119/M124

Moved “I noticed” into the English verb chunks of s_m119_bullying_witnessed (v) and s_m124_02 (c), matching the Korean -더라고요 and interlinear gloss. A focused before/after JSON comparison confirmed that only four English text fields changed; chunk IDs, roles, order, Korean, gloss, and all other sentence data are unchanged. `npm run validate:content`: 15/15 passed; `npm run lint:lang`: 0 FAIL / 0 WARN; `git diff --check` passed. Not verified at runtime: tap-to-trace in sentence anatomy — no UI session was run for this text-only correction. Next: independent content review of the two mappings and runtime tracing.

### 2026-10-03 — Correct M109/M111/M112/M126 cross-references and decode

Corrected the three specified module citations: 오염 to M72, 침 to M104, and 훔치다 to M61. Changed 도심's hanja decode to 都 + 心 and replaced 유적's duplicate first claim with a reference to M108's 유물. `npm run validate:content`: 15/15 passed; `npm run lint:lang`: 0 FAIL / 0 WARN; `git diff --check` passed. Runtime UI was not inspected for these text-only corrections. Next: independent content review of the five corrected claims.

### 2026-10-03 — Align M105–M130 lesson claims with their packs

Corrected fourteen reviewed claims across ten module pages and the M127 poor-dream sentence note: counts, prior-module range, adjective arrangement and characters, absent review words, absent particle/pairing, page instructions, and 일 박. The five-verbs character-count sentence is in M117, despite the review naming M114. M117 lists eight characters; its 祭 reference now acknowledges M99's 제사 rather than counting it as new. No packs were padded. `npm run validate:content`: 15/15 passed; `npm run lint:lang`: 0 FAIL / 0 WARN; focused assertions checked all fourteen corrections and confirmed only the M127 note changed in sentence data, with word/gap/module registries unchanged; `git diff --check` passed. Runtime UI was not inspected for these prose-only corrections. Next: independent content review of the corrected claims. Two related claims outside the requested locations were reported on the correction ticket for scope review.

### 2026-10-03 — Remove M130 warm-up and practice sections

Removed the warm-up box and eight-item practice section from M130 to match CURRICULUM.md §2b/§2c. The gap deck and What's next sections remain. A focused section-order assertion passed; `npm run validate:content`: 15/15 passed; `git diff --check` passed. `npm run visual:pass -- m130 --port 5377 --out .visual-pass/bad-172` could not start the local dev server; a retry on port 5379 reached the browser but failed because the app did not create the daneo database for seeding. The rendered page was not inspected. Next: independent content review and a visual check in a working app test environment.

### 2026-10-03 — Remove M131–M155 warm-up and practice sections

Removed the 25 warm-up boxes and eight-item practice sections to match CURRICULUM.md §2b/§2c. All other lesson text, placeholders, gap-deck notes, next steps, and the four content registries remain unchanged; M155 still has eight registered sentences and “the engaged person.” The original 25-pack reproduction now reports False False throughout; focused preservation and section-order assertions passed. `npm run validate:content`: 15/15 passed; `git diff --check` passed. `npm run visual:pass -- m131 m143 m155 --port 5383 --out .visual-pass/bad-173` initially could not start the server under restricted network access, then passed 3/3 with localhost access. Inspected all three screenshots: vocabulary and sentences render without the removed sections, and gap-deck/next-step text remains. Native Tauri runtime and the other 22 pages were not visually inspected. Next: independent content review.

### 2026-10-03 — Align M131–M151 word classes with NIKL

Changed the 35 listed word records (30 adverbs, two pronouns, two determiners, one connective) from the incorrect noun label. Added the three missing POS values to the content schema and checklist groups; the existing notes needed no POS correction. A focused before/after registry comparison confirmed that only those 35 POS fields changed. `npm run validate:content`: 15/15 passed; `npm run lint:lang`: 0 FAIL / 0 WARN; `npm test`: 138/138 passed; `npx tsc -b --pretty false`: passed; `git diff --check`: passed. The first test run overlapped another in-progress sentence-pack edit and reported 44 orphan sentences; rerunning after that edit settled passed. The M132/M145/M150 visual pass could not start its dev server in the restricted sandbox; with localhost access it reached the browser but failed because the app did not create the daneo database for seeding. The checklist was not visually inspected. Next: independent review of the classifications and a visual check in a working app test environment.

### 2026-10-03 — Reconcile M133–M154 sentence counts

Reduced each pack from ten to eight sentences under CURRICULUM.md §2c by retaining its first eight examples and removing the final two records and registrations (44 removed; 176 retained). Retained sentence IDs, text and alignment are unchanged; vocabulary and gap cards are unchanged by this correction. Updated lesson prose to describe the eight-example decks and remove references to omitted scenes, and corrected the curriculum inventory. `npm run validate:content`: 15/15 passed. `npm run lint:lang`: 5615 words, 1439 sentences, 420 gaps; 0 FAIL / 0 WARN. Focused preservation assertions passed for all 22 packs, retained records and other module registrations; `git diff --check` passed. `npm run visual:pass -- m133 m141 m154 --port 5391 --out .visual-pass/bad-174` and a port-5393 retry failed because the app did not create the daneo database. A diagnostic run on port 5395 observed M133 lesson prose, including the eight-sentence introduction, but no vocabulary checklist or sentence cards and no captured console errors. Full rendered decks and native Tauri runtime were not verified. Next: independent content review of the correction; investigate the existing visual-pass initialization/rendering failure separately.

### 2026-10-03 — Qualify M154 flight-time comparison

Changed `s_m154_flights` to say domestic flights **can** have shorter flight times than international flights, using `짧을 수 있어요` with aligned English, gloss and romanization. The note explains that this is a possibility and duration depends on the route. IDs, vocabulary gates and all other sentence records are unchanged. `npm run validate:content`: 15/15 passed; `npm run lint:lang`: 0 FAIL / 0 WARN; `git diff --check` passed. `npm run visual:pass -- m154 --port 5397 --out .visual-pass/bad-176` failed during seeding because the app did not create the daneo database; the rendered sentence and native runtime were not inspected. Next: independent content review of the qualification and alignment, including the runtime verification gap.

### 2026-10-04 — Content review programme closed out, and two things it left behind

Closeout of the six-pass independent review, done from the project home rather than from a pass
ticket, because the thing being fixed is the tracker itself.

**The six pass checkboxes above were all still unticked** while every one of the six tickets was
reported done and all 66 correction tickets had been carried out — the fourth instance of this
project's standing hazard, and the first one where the stale record was a whole programme rather
than a header. All seven items (charter + six passes) are now checked with their dates, the
programme has a closing paragraph naming the classes of finding, and the `PROJECT.md` status line
no longer says the live work is content or that a Phase B decision is outstanding with Nick: the
review is complete, so **Phase D is the live work** under his 2026-09-30 order.

Re-verified on the corrected tree before writing those numbers down, rather than copying them from
the batch-20 entry: `npm run coverage:nikl` — grade A 100.0% (894/894), B 100.0% (1,994/1,994),
C 100.0% (2,655/2,655, 0 missing), overall 100.0% of 5,543, no stale-allowlist WARN. `npm run
validate:content` 15/15. `npm run lint:lang` 0 FAIL / 0 WARN across 5,615 words, **1,439**
sentences (down from 1,485 — the M133–M155 ten-to-eight reconciliation) and 420 gaps. The 66
corrections did not move coverage, which is the expected result: they changed labels, glosses,
claims and pack shape, and removed no headwords.

**`npm run visual:pass` is broken and nobody owned it.** It ran green on every batch from M124 to
M155, then failed on four consecutive 2026-10-03 corrections — the M130 and M131–M155 pack-shape
removals, the M131–M151 word-class alignment and the M154 flight-time qualification — with
`seeding failed: the app did not create the daneo database`. Each one wrote the failure in its log
above and closed with the rendered page unverified; one of them wrote *"investigate the existing
visual-pass initialization/rendering failure separately"* against no ticket at all. So a declared
green gate had been failing for a day with no owner. Now owned, and
`CURRICULUM.md` §4 item 8 carries a note that a failing run is not a pass. The likely cause, from
reading `scripts/visual-pass.mjs:229-246`: the seed step waits a fixed 2,500 ms after the reload
and then asserts the database exists, but Dexie only creates it when a component that reads it
mounts — and these runs were sharing the box with other agents' builds and test suites. The fix is
to poll for the database instead of sleeping; that belongs with an engineer, not here.

**Process, studio-wide:** a ticket may no longer leave active work without a written finish
condition — expected result, evidence and its source of truth, a named owner, and a concrete
closure condition — or be marked blocked with the named unblock owner and action. Nick asked for
the rule on 2026-09-30, after this project parked work with no clear result. The two items above
are the kind of thing it catches.

**Next:** Phase D lead-in — re-read `PLAN-local-model.md` and re-pick the base model before any
implementation.


### 2026-10-03 — Refresh local AI design after the content review

Audited every commitment in `PLAN-local-model.md`, replaced the old standard/Lite pair with Qwen3.5-4B and a Qwen3.5-2B Lite candidate using publisher and GGUF file evidence, and recorded runner-up tradeoffs. Removed unsupported mobile performance and training promises, reconciled the in-process engine choice, and defined a bounded desktop spike with measurable language/runtime acceptance. Identified `claude-sonnet-5-5` as the current cloud target but retained the 4.6 pin: default thinking and tokenization changes need a tested migration beyond a one-line edit. `npm test -- tests/translator.contract.test.ts`: 6/6 passed; `npm run validate:content`: 15/15 passed; `git diff --check`: passed. No model download, inference, cloud call or UI execution occurred; these tests validate existing contracts/content only. Scope-based v0 estimate: 4–7 engineering days plus independent review, conditional on binding compatibility and a usable Linux desktop; Lite qualification adds 1–2 days. Next: independent design review and a separately scoped v0 implementation task.

### 2026-10-03 — Restore the visual browser gate

The reported database error was a timing symptom: on a fresh browser run the database appeared, but the old fixed waits captured blank pages or lesson prose before Dexie's vocabulary query rendered. The browser gate now waits for page load, the module heading, the `daneo` database and `knownWords` store, then the seeded checklist before probing and capturing. Timeout errors include the missing state and browser console errors. Removed the temporary gate caveat from CURRICULUM.md §4. `npm run visual:pass -- m133 m154`: 2/2 pages, 31/31 and 30/30 checklists; both PNGs opened and read through the sentence decks. A second run on port 5187 while `npm test` and `npm run build` ran concurrently also rendered 2/2 with the same checklist counts. `npm test`: 138/138 passed; `npm run build`: passed, including 15/15 content tests, with the existing large-chunk advisory. Next: use the restored gate for future content changes.

### 2026-10-04 — Freeze the Phase D v0 translation evaluation set

Froze ten held-out curriculum sentence inputs (five English→Korean, five Korean→English) in `reference/eval/v0-translation-set.json`, with exact input strings, stable ids, the corpus commit, owning module paths, tested features, expected English readings, and acceptable-answer guidance for English→Korean. The paired rubric defines the proposed 10/10 schema and completeness, 9/10 full correctness, and zero-reversal/invented-rule gates before prompt tuning. A focused fixture check passed: ten unique items, 5/5 directions, valid corpus commit and sentence-to-module links, exact source-language input construction, and all answer notes present. `npm test`: 138/138 passed; `npm run validate:content`: 15/15 passed; `git diff --check`: passed. No model, prompt, shipped content, or app behavior changed; no UI or inference run was part of this input-only slice. Next: use the frozen set for the independent v0 acceptance run after the native translation path exists.

### 2026-10-04 — Nick's free-and-local constraint on Phase D, written into the design

Nick's instruction: *"I do not want a paid model to be the one used in Daneo. I want a free, local model such as qwen to be the one used so that it's free to use the app as a whole. we can train the model on daneo specific things or whatever is needed to make it the best possible model for the app."* The plan already chose Qwen and already put the local engine first, but it described the model as **optional** with the Claude proxy as the baseline, kept an automatic cloud-fallback "Auto" policy, treated the acceptance gate as *"acceptable vs Claude"* with "model unsuitable" as a survivable outcome, left a `claude-sonnet-5-5` proxy upgrade on the board, and specified Phase B as hosting that paid proxy behind household auth. Those five points contradicted the constraint and are now corrected, not reinterpreted. `PLAN-local-model.md` gains an **Owner constraint** section that governs the phase: local is the shipped engine, the cloud adapter is a developer comparison tool that is off by default and never a fallback, **Auto is cancelled**, the cloud pin upgrade is **parked**, the rubric becomes absolute rather than comparative, and a failing gate escalates inside the local track (larger quant → runner-up model → larger class → prompt work → training) because there is no longer anything behind it. Five decision-audit rows were re-dispositioned to match. PROJECT.md §3 is rewritten from *"Translator API access"* to *"Translator model access — local, free, and the default"*, with §1, §7 Phase B/C/D and the status header following. **Training is authorized and free:** verified on this build host — NVIDIA RTX 5090, 32,607 MiB VRAM, Ryzen 7 9850X3D, 60 GB RAM — which holds a 4B QLoRA run with room to spare, so the old *"hardware, cost and schedule require a separate decision"* line is answered on cost and the v1 question is purely evidential. The same card can run a 30B-class Q4 locally, so even a stronger reference baseline for scoring costs nothing. **Gates:** `npm run validate:content` 15/15; `npm test` 138/138 in 15 files; `git diff --check` passed. Documentation only — no app code, content, model or prompt changed, and no inference or cloud call occurred. **Next:** the v0 implementation slices, with the Local/Cloud switch defaulting to Local and no Auto setting; the Phase B shape is an open question to Nick.

### 2026-10-04 — Answer the mobile-bundling question in the v3 section

Nick asked whether the model can be bundled into a mobile version, and guessed it could not be because of its size. Recorded the answer in `PLAN-local-model.md` §v3 rather than in a comment: a phone can run a local model, the phone tier is the **Lite** model and not the standard one, and **nothing should be bundled on any platform** — including desktop, where the design already downloads a hash-verified GGUF once after install rather than shipping weights in the installer. Bundling pays the weight cost on every app update, turns a one-time setup step into a store-size problem, and prevents replacing the artifact later if the v1 fine-tune wins. Store limits point the same way (Play's base-download cap and asset-delivery ceilings, the App Store's over-cellular limits), and the section says to verify those figures at implementation time instead of asserting them. Sizes: Qwen3.5-2B Q4_K_M is **1.28 GB** against the 4B's **2.74 GB**; resident memory is derived arithmetic — under 2 GB versus over 3 GB — and is explicitly marked as unmeasured, because this plan has already had to retire one set of invented mobile throughput numbers. The consequence worth keeping: **BAD-186, the Lite qualification, doubles as the mobile model's qualification.** Also recorded, as an alternative to evaluate rather than plan around, the platform on-device models (Apple Foundation Models, Gemini Nano via ML Kit) — no download at all on recent hardware, at the cost of splitting the single result contract across models and limiting availability by device and OS. Throughput, thermals, battery and OS-kill behaviour stay unknown until a real device exists; mobile stays v3 behind its own owner decision. Documentation only: `npm run validate:content` 15/15, `git diff --check` passed. No app code, content or model changed.

### 2026-10-04 — Nick chose desktop installers; the hosted Phase B design is deleted from the plan

Asked which builds Daneo should ship now that hosting a paid proxy is forbidden, Nick chose
**desktop installers for Linux, Windows and macOS** and selected neither the AI-less web build nor
a phone app. Recorded as a decision rather than a comment: `PROJECT.md` §1, §7 and its status line,
the Phase B section of this file, and `PLAN-local-model.md` §*What Nick chose* (its header too).
Phase B is now packaging and release work with **no server, no accounts, no sync and no hosting
bill**; mobile v3 is closed, not deferred. Four tree-verified blockers to an installer are written
down with the evidence: `tauri.conf.json` bundles `["appimage", "rpm"]` only, the repo has no
`.github/workflows` while Windows/macOS bundles must be built on their own operating systems,
`package.json` `0.0.0` disagrees with `tauri.conf.json`/`Cargo.toml` `0.1.0`, and unsigned
installers warn the user — the signing certificate being the only money anywhere in this choice,
optional, and Nick's to decide when a release is imminent. Nothing is bundled into any installer;
the model stays the post-install hash-verified download. Documentation only — no app code, no
content and no dependency changed. `npm run validate:content` 15/15.

### 2026-10-04 — Verify the pinned native Qwen completion

Added the exact `llama-cpp-2 =0.1.158` CPU binding (bundled llama.cpp `26394b4e6749a41c3633db040e0987500a5f7013`), SHA-256 verification via `sha2`, and a developer example that renders the GGUF’s own template with `enable_thinking=false` using MiniJinja plus Python-method compatibility. The manually provisioned 2,740,937,888-byte Qwen3.5-4B Q4_K_M artifact matches the immutable revision/hash constants in the example and is ignored by git. `cargo build --locked --release --manifest-path src-tauri/Cargo.toml --example verified_completion` passed after supplying Clang 22 resource headers and CMake 4.4.3 on PATH; the README records host prerequisites. `DANEO_MODEL_PATH="$PWD/.local-models/Qwen3.5-4B-Q4_K_M.gguf" /usr/bin/time -v src-tauri/target/release/examples/verified_completion` exited 0: completion `water`, 1 output token, EOG reached, no thinking markers, 1.118 s eager fresh-process load (OS cache warm after the mandatory 6.824 s hash pass), 0.070 s context setup, 1.287 s generation, 3,100,772 KiB peak RSS. Context/output settings are 4,096/1,024 tokens, not qualified product limits. Wrong-size and same-size wrong-hash inputs both exited 1 before inference. `npm test`: 138/138; `npm run validate:content`: 15/15; `npm run build`: passed in 1.12 s with the existing chunk-size advisory; `git diff --check`: passed. App behavior is unchanged; no UI execution or translation-quality qualification is claimed. Next: independent rerun of the native gate, then the separately scoped runtime/command integration.

### 2026-10-04 — Add the native translation request lifecycle

Registered `translate_local`, `cancel_local` and `local_translation_state` with a serialized blocking worker and per-request cancellation. The frontend `localTranslator` adapter returns the existing `TranslateOutcome`, validates final JSON through the existing zod schema, rejects late cancelled replies, and treats token counts solely as progress. The unchanged prompt now lives in shared JSON read by both Rust and `server/prompts/translate.ts`; MiniJinja wraps it with the model's non-thinking chat template. Added `@tauri-apps/api` for the supported IPC bridge, promoted the existing MiniJinja dependencies to runtime use, and shared artifact pins with the compatibility example. CI now runs deterministic native/IPC tests without weights. `npm test`: 146/146 in 16 files (including the original six contract cases and eight new IPC adapter cases); `npm run validate:content`: 15/15; `npm run build`: passed with the existing chunk-size advisory. `cargo test --locked --release --manifest-path src-tauri/Cargo.toml --lib local_translation`: 8 passed, 1 opt-in model test ignored; running `real_model_cancel_allocation_failure_then_success -- --ignored --nocapture` with the pinned GGUF passed in 17.48 s. That native run injected a context allocation failure, cancelled a water request at its first output token, immediately reserved a greeting request, and returned `안녕하세요.` / `Hello.`; the captured final result also passed the shared zod parser. An earlier one-word smoke input expanded into a sentence, so this is lifecycle evidence, not translation-quality qualification. Fault injection proves error handling and cleanup, not survival of an OS OOM kill. App command behavior is new; Explore controls still use the old HTTP adapter pending the next slice. Not verified at runtime: desktop UI — no browser or test device is available. Next: independent native/IPC verification, then Explore wiring and the frozen language gate. See `src-tauri/LOCAL-TRANSLATION.md` for commands, state semantics, cancellation boundaries and native error limitations.

### 2026-10-04 — Connect Explore to the local translation lifecycle

Explore now starts on Local after each reload; its Cloud comparison choice is rendered and callable only in a Vite development build. Local calls use the existing Tauri adapter with a fresh request ID, request-scoped progress, cancellation and the same final-result schema as Cloud. Browser use shows the desktop command to run, and a missing model shows the development provisioning step. Save-to-deck still receives only validated results, including literal gaps. Browser shutdown exposed a rejected asynchronous event-unlisten promise; cleanup now awaits and suppresses that failure, with a regression test. `npm test`: 148/148 in 16 files; `npm run validate:content`: 15/15; `npm run build`: passed with the existing chunk-size advisory. Browser captures inspected on this host show a mocked Cloud result, Local generating state and missing-model error; they verify layout and interaction, not native inference or cloud service availability. Next: complete the separate v0 language/runtime gate with the real model and desktop shell.


### 2026-10-04 — Measure the real offline v0 acceptance baseline

Ran the ten frozen items through the real Tauri WebKit commands and production adapter on nobara-pc, with network namespaces disabling network/proxy access, one cold process request and three warm runs per item. Retained all 31 raw replies and per-item verdicts in `reference/eval/`; repeated text is identical. Baseline fails language qualification: 9/10 schema-valid, 8/10 correct direction, 0/10 fully correct, zero meaning reversals, four items with invented rules. Warm p95 is 18.922 s; cold verified-load readiness 1.820 s, first token 5.425 s, completion 17.093 s. Peak sampled process-tree RSS is 3,617,072 KiB for the baseline and 3,744,856 KiB for the UI demonstration; no supported-memory minimum is asserted. Real Explore DOM controls translated/saved offline, cancelled in 28 ms, completed the next request and kept saved count at one; native cancel acknowledgment was 1 ms. Missing/corrupt model errors rendered without crashes. Controlled allocation/cancel/recovery passed in 16.48 s; deterministic native tests 8 passed/1 opt-in ignored, with that opt-in test separately run. `npm test` 148/148, `npm run validate:content` 15/15, strict acceptance-driver typecheck and `git diff --check` passed. Added a feature-gated raw recorder and reproducible developer runner; no default app behavior, prompt, model or learner schema changed. Rendered DOM evidence was inspected; no screenshot review is claimed. Next: independent re-scoring, then compare a larger quantization or the recorded runner-up inside the local track; never tune on the held-out set or add a cloud fallback.

### 2026-10-04 — Repair the shared translation prompt and re-run the frozen v0 gate

Repaired the one shared JSON prompt with explicit requested direction, closed role wording, noun-particle rules, romanization and literal-gap checks; added deterministic Hangul-script direction through the Explore Local adapter, Tauri command/native worker and developer comparison path. This changes the app's `translate_local` IPC request and result direction behavior; the role enum and all learner data schemas remain unchanged. Built a separate six-item corpus development set, ran two prompt candidates there, restored the better observed first candidate, then ran the ten frozen items once without further prompt edits. `reference/eval/v0-prompt-repair-results.md` and its raw/scored siblings record **10/10 schema, 10/10 app direction, 1/10 fully correct, zero meaning reversals, three false rules**; the ≥9/10 language gate still fails. Native warm p95 was 73.568 s, peak process RSS 3,009,504 KiB, cancellation <1 ms at integer resolution. A later offline WebKit Explore smoke on separate development inputs rendered/saved a Hangul translation, cancelled a request in 43 ms, completed a greeting, and kept one saved card; it did not rerun the frozen set. `npm test`: 151/151; `npm run validate:content`: 15/15; `npm run build`: passed with the existing chunk-size advisory; `cargo test --locked --release --manifest-path src-tauri/Cargo.toml --lib local_translation`: 8 passed, 1 opt-in model test ignored; `python3 reference/eval/summarize-prompt-repair.py`: 10 scored; `git diff --check`: passed. Next: test a larger quantization of the same free local model on a new frozen language gate, and measure a matched desktop runtime; keep the paid proxy outside the shipped app.

### 2026-10-04 — Retire the burned v0 gate; recommend deterministic fields (owner's choice open)

Documentation and scope decision only — no app code, content, dependency or schema changed. The
repaired-prompt run cannot serve as an acceptance result: `dev-translation-set.json`,
`dev-prompt-iterations.md`, the final prompt change, the held-out raw replies and
`v0-prompt-repair-results.md` all first appear in the same commit (`017eb4e`), so no commit order
proves the development set and final prompt preceded the held-out run, which the rubric requires.
The frozen `reference/eval/v0-translation-set.json` is therefore **retired as a gate** and retained
for reporting and regression; a replacement set is frozen first, in its own commit, by an agent who
does not tune prompts. The rung choice is **Nick's and is open** on a pending card: deterministic fields in code
(recommended), a larger quantization, the authorized QLoRA fine-tune, or a larger 8B/14B local model.
The previous entry's "test a larger quantization" next step is therefore **not** superseded by a
decision; it is one of the four levers on that card. The six-item development
set contains no frozen item and shows the same systematic failures across two prompt candidates —
malformed romanization on five of six, subject 가 called a topic, an omitted 도, an honorific
statement rendered as a request — so moving romanization and particle identity out of
the model into application code, generated from and validated against the reply's own `korean` line,
is the **recommended** lever. Measured per-dimension failures computed from
`reference/eval/v0-prompt-repair-review.json`: romanization 8/10, gloss 6/10, particles 5/10,
literal gap 3/10, register 2/10, meaning 1/10, invented rules 3/10, with all three invented-rule
items being the same particle error. Computing the two deterministic fields would move fully-correct
items from **1/10 to 2/10** and invented rules to zero — not to the ~5/10 estimated earlier, which was
wrong in the flattering direction and is withdrawn. **Gloss at 6/10 is what then binds**, so a second
lever is certain. v2 slice 1 (the model downloader) is unblocked under an authorized scope
change: it is built against a reproducible 1,048,576-byte fixture pin with a guard that refuses to
download on any missing pin field, and the single real end-to-end download moves to its own child
chained to artifact selection. No artifact is selected and no paid model or new spend is involved.
`PLAN-local-model.md` carries the decision, the fixture hashes and the pin contract.

### 2026-10-04 — Fixture-qualified model downloader

Added an unset production manifest and a complete immutable pin contract, native download/cancel/cache commands, and a typed frontend adapter. The cache lives in platform app data; an OS lock prevents concurrent recovery from deleting an active partial, and size plus SHA-256 verification precede flush/sync and atomic publication. Recovery removes stale partials and treats corrupt cache files as absent. Free-space preflight and typed storage/network/cancellation failures are covered with the reproducible 1 MiB fixtures; their generator is committed, not the blobs. Verified: `BINDGEN_EXTRA_CLANG_ARGS=-I/usr/lib/clang/22/include cargo test --locked --manifest-path src-tauri/Cargo.toml --lib model_download` (with `CMAKE` pointing to a temporary CMake installation) **10 passed**, including real loopback interruption/cancel and a mock-runtime Tauri IPC refusal; `npm test` **186 passed / 18 files**, `npm run validate:content` **15 passed**, `npx tsc -b --pretty false`, focused oxlint and rustfmt checks passed. Initial native builds required host Clang headers and CMake; no product workaround was added. A transient test failure in concurrent translation edits disappeared on the final full run without changing those files. No desktop UI or production model transfer was exercised: the production pin remains null, with storage controls and selected-model integration separate. Next: independent fixture/contract review, then the selected artifact's real transfer after its language gate. Dependency rationale and rerun commands are in `reference/downloader/README.md`.

### 2026-10-04 — Compute translator romanization and noun-particle roles

Added a shared post-parse pass for Local and developer comparison translations: it generates Revised Romanization from the returned Korean line, extracts noun particles and code-owned role wording, and removes model claims about absent particles. The prompt no longer asks for romanization; `translationResultSchema` and saved-card shapes are unchanged. The corpus comparison found 1,297/1,439 exact matches (90.13%), with all 142 mismatches recorded in `reference/eval/romanization-audit.md`; 80 are only final punctuation. Replaying the six retained development replies corrected five malformed romanizations, an absent 을 claim, omitted additive 도 and a false 가 topic claim; meaning, gloss, register and literal-gap output did not change. `npm test`: 187/187 in 18 files; `npm run validate:content`: 15/15; `npx tsc -b --pretty false`, `npm run build` and `git diff --check`: passed. The native after-run and desktop UI were not observed: the available build environment lacks CMake, so warm latency after the shorter prompt is unmeasured. Next: restore CMake in the native build environment, rebuild the acceptance runner, run only the six development inputs through the desktop path and record matched before/after warm latency and language verdicts.

### 2026-10-04 — Hold deterministic translation wiring pending owner choice

Restored the previous default prompt, Local and developer comparison adapters, and parser contract after the lever choice was clarified as open on the owner card. The romanizer, particle pure functions, tests, 1,439-pair corpus audit and offline development replay remain available for that decision; the app-facing translation and saved-deck behavior is back to its prior contract. The audit remains **1,297/1,439 exact (90.13%)**, with all 142 mismatches in `reference/eval/romanization-audit.md`; no corpus entry changed. The gloss overlap audit in `reference/eval/deterministic-dev-replay.md` finds five of six frozen gloss failures coincide with particle failures, but the current pass repairs **0/2** failed development glosses because it does not edit `gloss[]`. `npm test`: **187/187**; `npm run validate:content`: **15/15**; `npx tsc -b --pretty false` and `git diff --check`: passed. The desktop UI was not run; this change restores the previously tested app path. The earlier paragraph describes the temporarily pushed implementation and must not be read as the current app behavior. Next: Nick chooses the Phase D lever; Chani then applies the chosen behavior and measures a native development run when the build toolchain is available.

### 2026-10-04 — Nick chose the lever: mechanical fields in code, then train

Documentation and scope decision only — no app code, content, dependency or schema changed. Nick answered the pending card on [BAD-208](/BAD/issues/BAD-208) with **"the app calculates the mechanical fields, then we train the model"**, so the deterministic rung is the decision and the authorized QLoRA fine-tune is the sequenced second rung. A larger quantization of the same 4B and a larger 8B/14B local model were the two unchosen levers; neither is declined on the merits, and a quantization probe waits for a clean post-extraction baseline to isolate its effect against. The hold placed on the deterministic wiring in the previous entry is **released**. Two measured rungs need two uncontaminated gates and both already exist: `v0`, `dev`, `v1` and `v2` are **pairwise disjoint on `corpusSentenceId`**, verified over the four fixture files, so **`v1` gates the deterministic rung and `v2` gates the fine-tune**, with `v1`'s items excluded from training data exactly as `v0`'s are. Reusing one set for both would burn it the way `v0` burned, because the fine-tune's error analysis reads the deterministic rung's results.

Correction recorded against my own framing of the decision: romanization was described as "a table's job" alongside particle identity. That holds for particles — 은/는 topic, 이/가 subject, 을/를 object is a closed lookup — and understates romanization, which needs a phonology layer. Classifying all 142 mismatches in `reference/eval/romanization-audit.md`: **80 are corpus defects** (`rom` drops a terminal `?`/`!`/`.` that `ko` carries), **7 are spacing or inner punctuation**, and **55 are missing rules in `src/lib/romanize.ts`** — nasalization of ㄱ/ㄷ/ㅂ before ㄴ/ㅁ is 29 of them, ㅎ coalescence and aspiration most of the rest, then ㄴ-insertion, ㄴ+ㄹ → ㄴ+ㄴ, ㅅ tensification, and a jamo-only run such as ㅋㅋㅋ passed through unromanized. The closure bar is therefore **1,439/1,439 under terminal-punctuation normalization** with every residual row attributed, not the current 90.13%: the reason to move a field out of the model is that it becomes exact, and a wrong romanization from code carries no uncertainty to warn the learner. The 80 corpus rows are separate content hygiene and must not be fixed inside the romanizer ticket. **No artifact is selected**; `reference/model-pin.json` remains `null` and nothing in this decision authorizes the provisional 4B pin. No paid model, no cloud fallback, no new spend. Verified: `npm run validate:content` 15/15. Next: Chani re-wires the computed fields and closes the 55 rule gaps; Thufir scores the `v1` gate independently.

### 2026-10-04 — Repair the held-out provenance instrument

Updated the evaluation checker to verify the selected frozen set and its matching SHA-256 manifest, made the shared v0 rubric's reuse explicit for both rungs, and made the acceptance harness issue exactly one request per held-out item with v1/v2 selection. Replaced the synthetic invalid-hash negative case with a temporary Git-history test: an ordered HEAD passes and a valid later branch HEAD fails ancestry. Verified: `python3 -m unittest discover -s reference/eval -p 'test_provenance.py'` (**2 passed**), `python3 -m py_compile reference/eval/check-provenance.py reference/eval/test_provenance.py`, `npm test` (**187 passed / 18 files**), `npm run validate:content` (**15 passed**), and `git diff --check`. The app checklist is unchanged because this ticket changes no default app behavior. No model was run. Remaining: bind the runtime stamp to the actual prompt and selected fixture executed by the prebuilt native binary; the acceptance recorder file has concurrent edits and must be coordinated before that change.

### 2026-10-04 — Idle unload and storage settings

The native translator now keeps the verified GGUF in memory between requests and evicts it after the chosen quiet period; a later request enters Loading and reloads it. Cancellation and errors release the resident model. Settings adds a compact local-model panel for state, storage path, selected artifact, disk use, verified SHA-256, download/cancel/delete, and 1/5/15-minute idle selection. The production pin is still `null`, so the browser screenshot truthfully shows “No production model selected,” and download/delete are disabled there; no paid engine, cloud fallback, or Auto option was added. The fixture cache test deletes a verified file, observes absent, then downloads again; the Local adapter test proves a model-missing error makes no network request. Verified: `cargo check --locked --manifest-path src-tauri/Cargo.toml --lib` with temporary CMake and Clang headers passed; `cargo test --locked --manifest-path src-tauri/Cargo.toml --lib` **19 passed, 1 ignored** with loopback access; the opt-in real-GGUF test **1 passed in 194.34 s**, including resident state, idle eviction, and successful reload; `npm test` **188/188**, `npm run validate:content` **15/15**, `npm run build`, and `npx tsc -b --pretty false` passed. I inspected and attached a headless browser screenshot of Settings; a native desktop screenshot and production transfer remain unobserved. Next: qualify and select an immutable production pin, then exercise the native settings controls and capture its installed-model state.

### 2026-10-04 — Activate computed translation fields and measure the development run

Nick selected app-computed mechanical fields, so the shared parser, Local adapter and developer comparison adapter now run the TypeScript post-processor; the prompt no longer requests romanization. The app result schema and deck shape are unchanged, and `gloss[]` is untouched. The Romanization pass now covers stop nasalization, selected ㅎ coalescence, copula chunk attachment, compound insertion and laughter jamo. `node --import tsx scripts/romanization-audit.ts` reports **1,350/1,439 raw** and **1,431/1,439 after terminal punctuation normalization**; all eight residual rows and their evidence are in `reference/eval/romanization-audit.md`, with no content edits. The six synthetic development inputs ran through the production native worker and were replayed through the shared post-processor: particles and romanization pass 6/6, but gloss passes only 2/6 and meaning/register remain 5/6; see `reference/eval/deterministic-dev-after.md`. Matched six-sample native warm p95 fell from **21,838.8 ms to 17,680.2 ms**. `npm test` passed **199/199**; `npm run validate:content` passed **15/15**; `npx tsc -b --pretty false`, `npm run build`, and `git diff --check` passed. CMake was temporarily installed after the first sandboxed download attempt failed DNS, and the native probe built after clearing stale generated CMake state. No desktop display socket was available, so the UI and desktop latency were not observed. Next: adjudicate the eight reviewed-corpus conflicts, reach the exactness closure bar without changing the corpus in this ticket, then verify Explore in a desktop session and obtain independent v1 scoring.

### 2026-10-04 — Reconcile the residual Romanization audit with house exceptions

Reviewed the eight residual corpus rows against `reference/authoring/rom-exceptions.json` and recorded the existing accepted spellings in `reference/eval/romanization-audit.md`. Five rows have explicit house exceptions; another `막혀요` row conflicts with that file and with an identical token elsewhere in the corpus, while `아아` hyphenation and an omitted comma are formatting choices. No corpus or product code changed in this session. `node --import tsx scripts/romanization-audit.ts` still reports **1,350/1,439 raw** and **1,431/1,439 after terminal punctuation normalization**, with all eight rows listed; `npm test -- --run` passed **199/199** and `npm run validate:content` passed **15/15**. Desktop rendering and matched desktop latency remain unobserved because this run has no display session. Next: Bad Dong decides whether a separate content review will resolve the eight rows or whether documented exceptions define this ticket's closure; Chani then finishes the selected branch and obtains desktop evidence.

### 2026-10-04 — Translation adapter parity and degradation tests

Added 35 synthetic adapter/render cases covering both input directions, identical result-schema fields, missing required fields, malformed replies and errors, every shared error code, unavailable HTTP, absent models, native rejection and non-JSON HTTP replies. HTTP and IPC are substituted; the real adapters, shared postprocessor and alert rendering execute, without a proxy, API key or model file. Both adapters now validate a closed error union, preventing malformed cloud messages from crashing React; the missing-model alert renders a Settings downloader link. The original contract suite remains unchanged with all nine current cases. `npm test`: **234 passed / 19 files**; `npm run validate:content`: **15 passed**; `npx tsc -b --pretty false`, focused oxlint, `npm run build` and `git diff --check` passed (build retains its chunk-size advisory). No native desktop interaction or actual offline inference is claimed by these transport-boundary tests. Next: independent review of the parity/degradation suite; production artifact and native Settings verification remain in their existing slices.

### 2026-10-04 — Bind acceptance inference to embedded prompt and selected fixture

Added an acceptance-only preflight handshake before any translation call. The launcher’s expected prompt hash must match both the prompt bundled in the acceptance JS and the prompt embedded in the running native binary; the JS fixture path/hash must match the launcher selection. Added negative native identity tests and a provenance test that verifies the handshake precedes translation. No model was run and default app behavior is unchanged; the app checklist remains unchanged. Verified: `python3 -m unittest discover -s reference/eval -p 'test_provenance.py'` **3 passed**, the documented Vite acceptance bundle build passed, `npm test` **234 passed / 19 files**, and `npm run validate:content` **15 passed**. Rust tests and formatting could not run because `cargo` and `rustfmt` are unavailable in this environment. Next: Duncan reviews this acceptance-only identity guard and its negative tests; run `cargo test --locked --manifest-path src-tauri/Cargo.toml --features acceptance --example acceptance` where the Rust toolchain is available.

### 2026-10-04 — Close the headless provenance bypass

The headless `prompt_probe` now hashes the exact fixture bytes it parses and checks the selected repository-relative path/hash plus the running binary's embedded prompt hash against launcher values before constructing the translator or issuing requests. Added in-example matching, stale-prompt, and fixture-mismatch unit cases; updated the evaluation instructions and removed the obsolete repeated-held-out-round description. No model was run and the app checklist remains unchanged. `python3 -m unittest discover -s reference/eval -p 'test_provenance.py'`: **3 passed**; `npm test`: **234 passed / 19 files**; `npm run validate:content`: **15 passed**; `git diff --check` passed. The acceptance-gated Rust example tests could not run because `cargo` and `rustc` are unavailable in this environment.

### 2026-10-04 — Ask Daneo tutor surface and known-word boundary

Added `/tutor` with a cancellable local-model request and a read-only Dexie snapshot of known words, due cards, misses and module-test progress. The tutor response is English prose plus curriculum sentence IDs; generated Korean is removed from prose (and Korean-only replies fail closed), and each cited sentence is resolved through the shipped content and checked against the learner's known-word set before rendering. No learner table, migration or write funnel changed; Explore remains unrestricted. The committed regression test feeds an unknown-word sentence and generated Korean, then confirms neither appears in rendered tutor output; a second test compares all learner tables before and after the context read. `npm test`: **236 passed / 20 files**; `npm run validate:content`: **15 passed**; `npx tsc -b --pretty false` and `git diff --check` passed. Headless Chromium rendered `/tutor` with M1 known words (37/37); I inspected the initial screen and its browser-only submitted-question error screenshot. A temporary user-space CMake plus the installed clang 19 headers unblocked native `cargo check --offline`, which passed; native lifecycle tests passed 7/7 (1 ignored). A direct Qwen tutor probe returned valid JSON but included a Korean parenthetical, so the answer sanitizer was added after that run. The observed model reply is now a sanitizer test case. The browser tutor screen was inspected, but a full desktop answer and cancellation have not yet been observed. Next: Chani asks for QA review of this slice, then verifies full desktop answer/cancel when a GUI session is available before calling the tutor runtime qualified.

### 2026-10-04 — Settle the headless runner review and repair the native build cache

The review escalation named two defects, and both were already fixed in `526614d`; the review was made against its parent `af801e2`. `rustc --edition 2021 --emit=metadata` on `src-tauri/examples/prompt_probe.rs` at both revisions returns an identical diagnostic set — the expected unresolved `app_lib`, `serde_json` and `sha2` imports of a bare invocation — except that `error[E0433]: cannot find type File` appears at `af801e2` and is absent at `526614d`, so the restored `use std::fs::File` is the proven difference. The documented invocation now sets one `SET` variable that drives the fixture argument, `DANEO_ACCEPTANCE_SET_PATH` and `DANEO_ACCEPTANCE_SET_SHA256` together so the three cannot disagree, and names v1 for the deterministic rung and v2 for the fine-tune rung.

The complete example compiles, and the reason it previously could not is recorded here because it had blocked several runs. The cached CMake build directory under `src-tauri/target/release/build/llama-cpp-sys-2-*/out/build` held `CMAKE_COMMAND` and `CMAKE_ROOT` values inside `/tmp/paperclip-run-bad-211-ac4906f4-7c0-l995xu/cmake`, a deleted per-run scratch path left by an earlier temporary CMake install, so every later build script run died in `cmake --build` with `Error 127`. CMake 4.4.4 is now installed at the stable path `~/.local/share/uv/tools/cmake` with a `~/.local/bin/cmake` link, and the build directory was reconfigured against it, so the cache no longer references run scratch. This host has `libclang.so.22.1` but no `clang` driver to auto-detect resource headers, so bindgen needs `BINDGEN_EXTRA_CLANG_ARGS=-I/usr/lib/clang/22/include`. With those two conditions, `cargo build --locked --release --manifest-path src-tauri/Cargo.toml --features acceptance --example prompt_probe` from a clean detached worktree at `526614d` finished **exit 0** in 9.44 s, and the same `cargo test` invocation reported **3 passed; 0 failed** for the matching, stale-prompt and fixture-mismatch cases from the integrated build rather than an extracted copy.

Running the built probe proved the documented invocation end to end short of inference. With matching artifacts the identity preflight passed and execution stopped at `DANEO_MODEL_PATH`, confirming the guard admits a correct selection and that the README's `sha256sum src/lib/translation-prompt.json` equals the hash embedded in the binary (`81f525b2fb54ac5b1a16d3cfb7ba2fc28ed88db156156cff5fbddb9ff043e669`). A stale prompt hash, a wrong set hash, and a path stamp naming `v1-translation-set.json` while the argument named the dev set each exited **2** with no results file and no raw file created, so rejection precedes any write or model touch. `python3 -m unittest discover -s reference/eval -p test_provenance.py`: **3 tests, OK**; `npm test`: **236 passed / 20 files**; `npm run validate:content`: **15 passed**; `git diff --check` passed. Those two suites ran in a working tree that also carried another run's uncommitted tutor changes, which is why the counts match that entry. No model was run, and only `reference/eval/README.md` and this log changed, so the app checklist stays as it is. Next: review `526614d..HEAD` rather than `af801e2`, and note that native verification on this host now needs no temporary CMake install.

### 2026-10-04 — Audit desktop closeout without claiming shipment

Checked the tree at `ef4e0cd`: `npm test` passed **236/236 across 20 files**, `npm run validate:content` passed **15/15**, and `npm run build` passed (existing large-chunk warning). `npm run tauri:build` exited **1** before compilation: Cargo metadata could not be launched (`No such file or directory`, os error 2), including a retry with the installed toolchain on PATH and the documented bindgen include path. Direct Cargo metadata succeeds, so this is a build-launch environment problem, not an established product-code failure. No display session or Xvfb was available; no packaged app was launched and no artifact size or screenshot is claimed. Production JS contains zero occurrences of the checked proxy address, translation URL, cloud model identifier and developer Cloud label; this static check does not replace offline packaged execution. The production model pin remains null. Reconciled README, PROJECT, TASKS, the local-model plan, evaluation README and a new desktop-closeout report; no app behavior changed. Recommend retaining the dev-only proxy as the result-contract comparison tool, with no fallback and no model upgrade. Next: finish model selection and the real verified download, then rerun the packaged checks in the report on a usable desktop build host. Phase D remains open.

### 2026-10-04 — Route the deterministic translation residuals to independent review

The owner chose a separate review of the eight corpus residuals and a real desktop session for Explore verification. Re-ran `node --import tsx scripts/romanization-audit.ts`: **1,350/1,439 raw exact, 1,431/1,439 after terminal punctuation normalization**; the eight rows remain enumerated in `reference/eval/romanization-audit.md`, and no corpus content changed. The shared postprocessor commit `dde287b` is already in `origin/main`, and the app checklist above records its behavior. Created the independent eight-row adjudication task [BAD-218](/BAD/issues/BAD-218); its verdict will determine any code or content correction. `npm test -- --run`: **236 passed / 20 files**; `npm run validate:content`: **15 passed**. No display session is attached to the issue or exposed through `DISPLAY`, `WAYLAND_DISPLAY`, or `XDG_RUNTIME_DIR`; an issue question now requests its access path. Next: apply the reviewed row verdicts and run the six development inputs through Explore in the supplied desktop session, recording rendered fields and matched warm latency. The frozen v1 gate remains separate.

### 2026-10-04 — Apply the independent romanization row verdict

The [BAD-218](/BAD/issues/BAD-218) review accepted five existing house exceptions and approved three corpus `rom` corrections: remove the `아아` styling hyphen, use the established `makyeoyo` spelling for `막혀요`, and preserve the comma in `연필, 공책`. Updated only those three `rom` values and the audit record; the Korean chunks, transliterator, and Explore behavior did not change. `node --import tsx scripts/romanization-audit.ts` reports **1,353/1,439 raw exact** and **1,434/1,439 after terminal punctuation normalization**; the five remaining rows are listed in `reference/eval/romanization-audit.md` and in the house exception file. `python3 reference/authoring/lint_language.py --shipped` reports **0 FAIL / 0 WARN**; `npm test -- --run` passed **236/236 in 20 files**, and `npm run validate:content` passed **15/15**. No desktop session has been supplied yet, so rendered Explore output and matched desktop warm latency remain unobserved. Next: Chani runs the six development inputs through Explore in the requested desktop session and records the rendered fields and matched latency; the frozen v1 gate remains separate.

### 2026-10-04 — Correct the desktop Explore gloss particle identity

Desktop QA of the six development inputs found `한국어를 공부해요` rendered with a correct computed `를` role but an incorrect standalone `을` gloss chip. The shared postprocessor now aligns a standalone particle chip with the immediately preceding Korean noun when that noun plus an equivalent particle appears in the reply; it changes the displayed surface marker and any explicit marker in that chip's gloss text, without changing other gloss content. A focused regression asserts `object marker 를` and tests that unaligned chips remain unchanged. `npm test` passed **238/238 in 20 files**, `npm run validate:content` passed **15/15**, `npx tsc -b --pretty false` and `git diff --check` passed. The updated desktop result has not yet been observed; QA owns the rerun on the same input. The five completed desktop checks in the prior run were at 30.10–30.11 s observation points, which do not establish a matched desktop latency delta. Next: QA confirms the chip in Explore, then Chani closes this issue with the recorded corpus and native-probe evidence; the frozen v1 gate remains separate.

### 2026-10-04 — Run the frozen v1 artifact-selection gate once

Fetched `origin/main` and confirmed all inputs at `da957d4` before running: frozen v1 fixture, unchanged rubric, final prompt, deterministic postprocessor, and local artifact identity. Rebuilt the opt-in Tauri WebKit acceptance example and v1 JS bundle, then submitted each of the ten exact v1 items once offline inside a new network namespace on nested display `:7`. The run exited **0** and retained ten pre-parse raw held-out replies, ten parsed app results, the cancellation/recovery rows, process-tree memory sample, and my item-level rubric judgments in `reference/eval/`. First score: **10/10 schema, 10/10 direction, 2/10 fully correct, zero reversals, one invented-rule item**; gloss passes **2/10**. The candidate is **not selected** on this score, and `reference/model-pin.json` stays null. Warm p95 was **17.544 s**, below the proposed 30 s usability gate; first-process ready/first-token/completion were **1.531/6.980/16.318 s**, peak sampled tree RSS **3,561,956 KiB**, and cancel acknowledgment **1 ms** with successful recovery. `npm run build` passed, including `npm run validate:content` **15/15**; `npm test` passed **238/238**. After the report commit, run the provenance checker against that commit; then Thufir independently scores the retained evidence and posts the gate verdict. The next authorized language rung is the fine-tune on the residual gloss and meaning errors under [BAD-193](/BAD/issues/BAD-193); do not rerun v1.

### 2026-10-04 — Close the frozen v1 artifact-selection gate

Thufir's independent score on [BAD-212](/BAD/issues/BAD-212#comment-a3007e09-76fc-4f94-b62e-07642a1d0043) confirms **not selected**: 10/10 schema and direction, **2/10 fully correct** against a ≥9/10 requirement, zero reversals, and **one invented-rule item** against a zero requirement. He corrected the particle dimension from my 9/10 to **8/10** because `KE-05`'s assembled result describes living-location `에` as an action location; the frozen fixture and `s4_family_korea` note make the distinction explicit. His provenance check passed **11 raw rows** against report commit `575fcd0`. Updated `reference/eval/v1-results.md` with the independent verdict while retaining the original score as first-pass evidence. `npm test` passed **239/239 in 20 files**, `npm run validate:content` passed **16/16**, and the provenance command passed **11 raw rows** again. `reference/model-pin.json` remains null; no artifact was selected, and v1 is spent as a gate. Next: the owner of [BAD-193](/BAD/issues/BAD-193) uses the 2/10 gloss and other residual errors for the authorized fine-tune, then gates its artifact on the separate frozen v2 set. No v1 retry.

### 2026-10-04 — Freeze independent evaluation reservations before adapter training

Reserved 60 additional corpus-grounded evaluation anchors in `reference/eval/training-independent-set.json`, pinned by `training-independent-set.sha256` to corpus commit `6587c1f9ef471eb9e50b7059fd99ee745d4c2a64`. The freeze has 15 primary review items each for gloss, semantic fidelity, register and literal gap. `reference/eval/training-independent-freeze.md` records the normalization and exclusion rules and class review notes. `python3 reference/eval/check-independent-freeze.py` passed: **60 new anchors, 36 prior reservations, 96 unique IDs, normalized English and Korean texts**, plus pinned corpus/module provenance and manifest. A synthetic clear candidate passed the optional candidate check; a reserved anchor was rejected. `python3 -m py_compile reference/eval/check-independent-freeze.py` and `git diff --check` passed. No model was run, training examples constructed or scoring performed. The frozen v2 ten remain the artifact gate. Next: independent review of the freeze, then the compatibility smoke uses the reusable exclusion preflight before any training.

### 2026-10-04 — Bound local BF16 adapter compatibility proof

Added `reference/training/` with a pinned Python 3.12.13 environment, public base revision and SHA-256 manifest, four corpus-derived examples excluded from all 96 evaluation reservations, strict model-owned target validation, and reproducible training/merge/export/runtime launchers. BF16 LoRA completed four finite-loss steps, changed 256 adapter tensors, and merged successfully; training took 48.317 s at 60.103 input tokens/s, peak allocated 10,125,327,872 bytes. Official pinned llama.cpp conversion and Q4_K_M quantization passed (2,783,446,368 bytes; manifest in the report). New Python dependencies are isolated under ignored `.local-models/compatibility`, not app dependencies. The first native load correctly rejected the new artifact against the original hard-coded base hash. Added an acceptance-feature-only bytes/SHA-256 pair override with normal production identity unchanged; focused native tests passed 3/3. `validate:content` passed 16/16; four target schemas and reservation checks passed. Next: run this new artifact through the rebuilt pinned production worker, record the schema outcome, then independent review. No held-out inference, full dataset/training, production pin or UI run.

### 2026-10-04 — Compatibility result: Q4 schema failure, BF16 alternative verified

The exported Q4_K_M loads in pinned `llama-cpp-2 = 0.1.158` and returns valid JSON, but omits `gloss[]`; `node --import tsx reference/training/validate-runtime.mjs` exits 1 after the production postprocessor rejects it. Preserved raw replies, exact hashes, process measurements and reproduction commands under `reference/training/evidence/` and `results.md`. Tested the same input/prompt/merged weights in Hugging Face BF16 (strict model-owned and assembled schemas pass) and BF16 GGUF through the same offline native worker: `node --import tsx reference/training/validate-runtime.mjs --bf16` passes; the smoke reply took 20.013 s, versus Q4's invalid-shape reply at 7.675 s. BF16 is a measured local alternative, not a shipping decision or language-quality pass. Production native integrity tests pass 2/2; acceptance tests pass 3/3. Next: independent review of the precise failure and tested alternative; full training stays blocked until the Q4 contract gate is resolved or another export path is authorized. No held-out inputs, prompt tuning, production pin or learner data were used.

### 2026-10-04 — Diagnose Q4 with the exact runtime-matched exporter

Resolved pinned `llama-cpp-sys-2 0.1.158` to llama.cpp `26394b4e6749a41c3633db040e0987500a5f7013`; all 1,865 vendored files match the complete source archive, which supports Qwen3.5 conversion. Reused the existing merged weights/environment and exported one separate matched Q4 artifact, preserving the earlier evidence. Conversion/quantization passed in **40.175/35.071 s**. All **441 tensor payloads** at each precision are identical to the baseline exports; only tokenizer metadata differs. The matched Q4 ran through the unchanged offline native worker on the same non-held-out input and returned the same JSON **without `gloss`** in **7.721 s**, peak RSS **2,975,516 KiB**. `node --import tsx reference/training/validate-matched.mjs` exits **1**: strict model-owned and assembled schemas fail, production postprocessor returns null; the retained BF16 control passes both. Reservation checks pass **96 exclusions / 4 clear candidates**. Python compilation and `git diff --check` pass. `reference/training/results.md` and new `evidence/matched-*` / `runtime-matched-*` files carry revisions, hashes, raw output and measurements. No runtime/prompt/pin change, new training, held-out inference or UI run. Next: independent review of the negative result and an explicit export-path decision before full training; BF16 remains only a tested alternative.


### 2026-10-04 — Run the bounded matched Q8_0 contract probe

Exported the same merged weights with matched llama.cpp into a separate Q8_0 artifact: **4,610,579,744 bytes**, SHA-256 `26e1c9db711b5fc43dc2b373bae825e506d55129b735a1bfe2bafce732e5fd4d`. Conversion/quantization took **30.294/43.039 s**. The unchanged pinned native worker returned a schema-valid `gloss` on the same non-held-out smoke input in **14.102 s**, max process RSS **4,707,140 KiB**; its existing backend is CPU. `node --import tsx reference/training/validate-matched.mjs` exits **0** with Q8 strict/postprocessor/assembled all passing and prior Q4 failures intact. `node --import tsx reference/training/validate-runtime.mjs --q8` passes. The exclusion checker passes **96 reservations / 4 candidates**; all **13 baseline evidence files** are unchanged. Python compilation and `git diff --check` pass. The unscored greeting still omits gloss, so this establishes only the fixed-input contract path, not language quality. Results, raw output, identities and measurements are in `reference/training/results.md` and `evidence/`. Next: independent review before resolving the export gate; no training, held-out inference, production selection, runtime change or UI run occurred.

### 2026-10-04 — Verify retained Q8 source derivation

The read-only `compare-export-tensors.py --q8` check exits **0**: required BF16 and quantizer hashes match, the recorded Q8 command uses the byte-identical BF16 copy, and all **441 source tensors** plus metadata match. New `evidence/q8-tensor-comparison.json` preserves prior evidence. The fixed-input schema review passed, but the completed probe reconverted BF16 instead of reusing the existing file required by the addendum. Documented that procedural deviation without another export or inference. Next: decision owner accepts or rejects the existing result for gate closure; no full training or production selection follows automatically.

### 2026-10-04 — Finalize post-extraction training decision

Published `reference/training/error-analysis.md`: **go**, with per-item attribution for all ten retained v1 results, the single-dimension near miss, and the independent particle-score correction. Gloss fails **8/10**, meaning **2/10**, register **2/10**, literal gap **3/10**; mechanical field defects remain separate. The accepted Q8 fixed-input contract supplies the measured export path, without selecting a production artifact. Rechecked provenance (**11 rows PASS**), reservation exclusion (**96 / 4 clear candidates**) and both Q8 schema validators (**exit 0**). No inference or training rerun. Next: reviewed corpus dataset and manifest, preserving all 96 exclusions and the frozen evaluation protocol before full training.

### 2026-10-05 — Build the corpus-derived training dataset

Generated `reference/training/dataset-v1.json` from the pinned shipped corpus with `build-dataset.mjs`; the manifest records 27 strict model-owned targets (10 gloss, 6 semantic fidelity, 6 register, 5 literal gap), the corpus commit, output hash, source provenance and linguistic sample notes. The independent 60-item freeze remains byte-pinned, and `check-independent-freeze.py --candidates reference/training/dataset-v1.json` reports all 27 clear of 96 reservations. `dataset-v1.md` records the held-out protocol. No training, model inference or evaluation ran. Next: independent review of the dataset and manifest before the training slice.

### 2026-10-05 — Prepare three-platform desktop bundles

Set `package.json` as the 0.1.0 version of record; `check:version` fails when either native manifest disagrees. Configured AppImage/rpm, NSIS and DMG targets and extended the existing `test.yml` with native-platform builds, extracted-resource checks and artifact uploads. Updated the Rust Tauri dependency/lockfile to match the JavaScript API minor version. Local gates: 239/239 tests, 16/16 content checks, production build/typecheck and version check pass. Linux produced `daneo_0.1.0_amd64.AppImage` (147,028,472 bytes) and `daneo-0.1.0-1.x86_64.rpm` (36,906,708 bytes). Extracted regular files: AppImage 450, rpm 5; no model weights, `.env` or API-key markers found. Host build required invoking npm's CLI entry point directly because its wrapper drops Cargo/CMake paths, plus `BINDGEN_EXTRA_CLANG_ARGS='-isystem /usr/lib/clang/22/include'`. No UI installation was performed. The locked native gate passes 9 tests with 1 real-model test ignored. Native macOS CI required a minimum deployment target of 11.0; it now builds a DMG, whose contents are audited by mounting the image read-only because Tauri removes its intermediate app. Next: confirm the complete native CI artifact set and inventories from one commit; Windows/macOS remain build evidence only.

### 2026-10-05 — Train and export the reviewed QLoRA candidate

Trained the reviewed 27-row dataset with NF4 QLoRA on the RTX 5090 after a two-step adapter passed the matched Q8_0 export and pinned native-worker gate. The fixed three-epoch candidate completed 81 updates in 17.579 s, peak allocated GPU memory 4,277,922,816 bytes, then merged and exported a 4,610,579,744-byte Q8_0 file (SHA-256 `1b6a3bf392e872eede021b70294b8611ea82743412a0215807f4f55d8d64e0d7`). The unchanged worker answered the non-held-out smoke input in 15.553 s; strict model-owned, postprocessor, assembled and direction checks all passed. The first full attempt failed only in report serialization before adapter saving; retained its losses and repeated the same configuration after fixing dtype serialization. `reference/training/v1-results.md` and `evidence/v1*` preserve settings, losses, hashes and raw replies. Exclusion check: 96 reservations / 27 clear candidates; postprocessor tests: 45/45; content validation: 16/16; Python compilation and diff check pass. No held-out scoring, runtime/prompt/pin change or UI run. Next: independent verification, then frozen scoring of this exact candidate; production selection remains separate.

### 2026-10-05 — Nick's engine decision: ship with the AI off, train again

Four candidates have now declined against the unchanged `reference/eval/v0-rubric.md` — prompted
base 0/10, repaired prompt 1/10, code-extracted fields 2/10, and (after the independent re-score on
BAD-233) the prompted base and the 27-row Q8_0 fine-tune both 4/10 against a ≥9/10 bar, the
fine-tune with one actor reversal. On sixty fresh items never run before, the literal-gap field is
correct **1/15** for both engines and polite register 6/15 and 5/15. Put every number, the cost of
each failure mode to a learner, and six free-and-local ways forward to Nick on BAD-231; a paid
engine was not offered. **He chose option E in parallel with A: ship Daneo now with the AI features
off, and train the model again at the same time.** Consequences recorded here, in PROJECT.md §7 and
its status line, in `PLAN-local-model.md` §*Ship with the AI off, train again*, and in
`reference/eval/engine-decision.md` §*Nick's decision*: the first release disables the translator
and the tutor **in code**, **Phase B stops waiting for Phase D** because the installer carries no
weights and needs no pin, and the engine programme continues on a much larger dataset drawn from the
1,439 glossed sentences and 420 gap items the corpus already holds — only 27 rows have ever been
trained on. `reference/eval/v2-translation-set.json` is the one unburned gate and is run **once**,
on the finished artifact; iteration uses a separate development split and the burned v0 items are
never a gate again. `reference/model-pin.json` stays null, which is what makes the downloader refuse
by design. Documentation only in this entry — no app code, content or model artifact changed.

### 2026-10-05 — Scaled training candidates and development separation

Extended `reference/training/build-dataset.mjs` with `--v2-candidates`, retaining
the v1 mode, source hash pins and strict target validation. Pinned v2 candidates
to current corpus snapshot `5f5bef4`; selected 250 training candidates (100 gap,
60 register, 45 gloss, 45 semantic) plus 40 development candidates. All 290 are
explicitly pending review and not approved for training. Added full-row review
criteria in `reference/training/dataset-v2-review.md`.

Verification: builder 290/290 schema pass; independent checker zero overlap
against all 96 reserved anchors, internal candidate keys and v1 training;
`npm run build` exit 0 (16 content tests, TypeScript, Vite). No sealed gate
content was displayed, no inference or training ran, and no UI changes belong
to this slice. Next: complete every-row linguistic review, integrate corrections,
then publish the final dataset and hashed development freeze.

### 2026-10-05 — First-release AI gate

Production uses Vite's `import.meta.env.DEV` gate in `src/App.tsx`, `src/components/AppShell.tsx`, `src/features/explore/ExplorePage.tsx` and `src/features/settings/SettingsPage.tsx`. Conditional imports omit the translator, tutor and model panel entirely; no user setting or populated model pin can enable them. Explore retains its saved discoveries deck and says “The AI translator and tutor are not in this release.” Existing translator code moved intact into `TranslatorPage.tsx`; saved-card browsing moved into `SavedDeck.tsx`. Local and Cloud development paths remain. No curriculum, drill, SRS, gap, stats or backup behavior changed.

Verification: `npm test -- tests/release-features.test.tsx` **3/3**, including rendered release routes and an actual production bundle check that excludes AI modules/transports and retains all non-AI feature modules; `npm test -- tests/translator.parity.test.tsx tests/translator.local.test.ts tests/tutor.test.tsx tests/model-download.test.ts` **52/52**; `npm run build` **pass**, including content validation **15/15** and TypeScript. `npm run visual:pass -- m1` **1/1 rendered**, 37/37 words, 7,870 characters, 497 Hangul, all expected sentences present and no console errors. Inspected the captured full-page module layout: vocabulary, grammar and sentence cards render. This visual check used the development server; the production configuration is covered by the release regression test. Packaged desktop verification belongs to the release packaging step; no installer or native UI claim is made here. Next: package the AI-off desktop release while model qualification continues separately.


### 2026-10-05 — Close Phase D documentation with AI excluded from release one

Reconciled README, PROJECT status/architecture/roadmap, TASKS header/checklist, PLAN-local-model, the engine decision and desktop closeout; refreshed the evaluation README boundary too. The component inventory distinguishes implemented runtime, cancellation, downloader, storage, Explore, tutor, deterministic fields, evaluation and training from the model and packaged evidence still required to enable them. The old Cargo-discovery failure is historical; later packaging records successful Linux artifacts, not installation. v1 training/export completed and its candidate declined. Retain the DEV-only Cloud result-contract reference with its unchanged pin and no fallback; no product code changed or was deleted. `npm test`: **242/242, 21 files**; `npm run validate:content`: **16/16**; `npm run build`: **exit 0**, including typecheck (existing large-chunk warning); `git diff --check`: passed. No model gate was opened, inference rerun or packaged launch claimed. Next: the Phase B release chain owns installation and offline/no-paid-model proof; the trained-engine verdict owns future offline translator/tutor verification. Phase D is implemented, measured and not shipped.

### 2026-10-05 — Training v2 corrections and finalization gate

Integrated the full row review and its 28 target corrections, preserving explicit
patch provenance. Follow-up review accepted the fixes and identified one
development weather variant too close to training; replaced it with the pinned
art-description sentence `s_m153_art`. A narrow replacement review remains open.
Added `--v2-final`, requiring independent approval of the exact candidate hash
and all 290 rows before producing final training/development files and manifest.
The bare exclusion checker now validates final file hashes, review linkage,
counts, targets and split placement when those files exist. Development bytes
are immutable once frozen.

Verification: corrected/replaced candidates 290/290 schema pass; exclusion
checker exit 0; missing approval correctly prevents finalization; syntax checks
pass; `npm run build` exits 0. Candidate tooling commit `261b6e6` passed all four
Actions jobs. Next: approve the single replacement, finalize and freeze, then
verify final hashes/exclusions and the final pushed commit's CI. No training ran.

### 2026-10-05 — Final training v2 dataset and development freeze

Replacement review passed for development 062; the other 289 reviewed rows
carry forward unchanged. Finalized 250 training rows (100 literal-gap, 60 polite
register, 45 gloss, 45 semantic-fidelity; 76 en-to-ko / 174 ko-to-en) and froze
40 development rows (10 per class; 15 en-to-ko / 25 ko-to-en). Hash-bound
approval and both row-review reports are retained.

Training SHA-256: `0e4509055cf8074676505af1068b460726d35154b75c896edefccb2a8704f57e`.
Development SHA-256: `f9b83bd52dce8a3f4c557af27ea94c4fe4226b41d796ebc566b0d1a8337e343d`.

Verification in the repository root: `node --import tsx
reference/training/build-dataset.mjs --v2-final` passed 290/290 strict targets;
`python3 reference/eval/check-independent-freeze.py` exited 0, verifying final
hashes, review linkage and zero reservation/v1/cross-split overlap. No training,
inference or model-pin change. Next: training/export from the exact manifest;
all iteration uses development, with the final v2 evaluation gate still sealed.


### 2026-10-05 — Train and export the scaled local candidate

Reused the v1 pipeline on 250 frozen training rows with 40 separate development
rows. Two rates × four epochs cost 2,000 updates / 368.364 seconds including
development evaluation; selected LR 0.0001, epoch 2, development loss 0.210300.
Retained every loss/configuration and restored that checkpoint before merge.
Matched Q8_0 export is 4,610,579,744 bytes, SHA-256
`025935d6c8477d70946b0e97fddcac318ddbd04630a496bd011f488ef39020c5`.
The unchanged native worker loaded it with networking isolated and replied to
the non-held-out smoke input in 15.982 seconds; all four contract checks passed.
The artifact stays in ignored local storage; its manifest and measurements are
in `reference/training/v2-results.md` and `reference/training/evidence/`.
Build (including TypeScript) passed; tests 242/242, content 16/16, dataset targets
290/290, freeze/exclusion checker and retained smoke validator passed. No UI
run and no held-out inference/scoring; model pin stays null. Next: independent
evidence review, then the separate sealed gate on this exact hash.


### 2026-10-05 — Once-only paired v2 engine gate

Admitted the sealed v2 fixture and selected Q8_0 artifact to the existing native
harness without changing prompt, rubric or postprocessor. Ran ten inputs once
per engine sequentially on one host. First-pass result: base 2/10, scaled
fine-tune 3/10 against ≥9/10; final schema 9/10 versus 10/10; literal gap 3/10
both; polite register 8/10 versus 10/10. Base has one reversal and three
invented-rule flags; fine-tune has zero reversals and one rule flag. The latter
emits no gap explanation on any item. Neither qualifies and the pin stays null.
Raw replies, assembled outputs, six-dimension judgments, resource logs and
identity manifest are under `reference/eval/raw/`; report and item tables are
`reference/eval/v2-results.md`. Warm p95: 18.743 s / 14.926 s; cold first token:
6.846 s / 7.817 s. `npm run build` passed including typecheck and content 16/16;
`npm test -- --run` passed 242/242 in 21 files. Native runs exited 0. No UI run.
Post-commit provenance and own-commit CI were the recorded release gates for
the run commit. Next: independent re-score of saved evidence, then the engine
decision; never rerun or tune against v2. Release one continues with AI off.


### 2026-10-05 — Independent re-score of the sealed v2 gate

Independently scored the ten retained raw replies per engine against the
unchanged v0 rubric; did not rerun inference. Verdict matches the original
per-item judgments: base 2/10 and Q8_0 fine-tune 3/10, both below ≥9/10. Base
has one meaning reversal and three invented-rule flags; fine-tune has no
reversal and one invented-rule flag. Fine-tune register is 10/10 vs base 8/10
on v2, but literal-gap dimension remains 3/10 for both (base 1/7 and fine-tune
0/7 on applicable gap explanations). On the separate 60-item fresh set, gap is
1/15 for both and register is 6/15 vs 5/15; the training target improvement
did not generalize there.

From the repository root, the three v2/head-to-head provenance checkers and
`python3 reference/eval/check-independent-freeze.py --candidates
reference/training/dataset-v2.json` all exited 0. They confirmed the fixture and
artifact identities, 10 scored rows plus warmup per stream, 250 training rows
with no overlap with the 96 reservations, and no training/development overlap.
Full verdict and per-item dimensions: `reference/eval/v2-independent-review.md`.
No inference or build was run; model pin remains null. **Review complete.**

### 2026-10-05 — Engine verdict after the v2 decline: option A spent, choice routed to Nick

The terminus of the training chain (BAD-240). Case B of the two it was written
for: the retrained artifact does not clear the bar, so **no pin was written**.
`reference/model-pin.json` stays null, the rubric is unchanged, and no paid or
cloud engine was reopened.

The source of truth is the independent re-score on BAD-239,
`reference/eval/v2-independent-review.md`, which agreed with the first pass on
every per-item dimension and flag: prompted base **2/10**, 250-row Q8_0
fine-tune **3/10**, against an unchanged **≥9/10**. Training moved five of six
dimensions to 9 or 10 and removed the meaning reversal, but the fine-tune emits
an empty literal-gap field on all ten items, passing **0/7** items that need a
gap explanation. On the separate sixty fresh items the gap dimension is **1/15
for both** engines and register fell 6/15 to 5/15. Scaling reviewed data
**9.3×** at the measured-worst dimension bought **+1 fully-correct item** and no
generalized gain on the target.

Recorded in `reference/eval/engine-decision.md`: new section *Option A measured
and declined*, rungs 6 and 7 added to the candidate table, the title corrected
from "three rungs", and the stale caveat that v2 "was never run" rewritten —
v2 is now spent and a further rung needs a newly reserved set. Five candidate
scores, nothing above 4/10. Spent: prompting, a repaired prompt, code-extracted
fields, a 27-row fine-tune, a 250-row fine-tune.

Unspent options put to Nick as a card on BAD-240: a larger parameter class
(costs the learner download and memory), a different model family with the
licence question answered first, narrowing the product claim to what measures at
100%, or stopping the engine programme with the app as it shipped. BAD-213 and
BAD-188 stay blocked and now name that card as their unblock condition rather
than a finished ticket. Release one is unaffected — it already ships with AI
off and is not re-cut.

No code changed; documentation only. `npm run build` PASS including typecheck.

### 2026-10-05 — Nick's engine decision: option C, a different model family

Nick answered the BAD-240 card: **"Try a different model family."** That is
option **C** of the four unspent free-and-local options. BAD-240 is closed as
Case B — the retrained artifact declined, no pin was written, and the choice is
now made. `reference/model-pin.json` stays null until a candidate clears the
unchanged rubric.

**The licence precondition is settled, and it needed nothing from Nick.** Option
C was written as a tradeoff: EXAONE is the strongest Korean-oriented bet at this
size but is non-commercially licensed, so taking it would have required deciding
that Daneo will never be sold. It is not a tradeoff. Two Korean-specialised
families publish commercially usable weights — **Mi:dm 2.0 Mini** (KT, published
as `K-intelligence`, **MIT**, 2.3B, `"architectures": ["LlamaForCausalLM"]`,
32,768 context) and **A.X 4.0 Light** (SKT, **Apache-2.0**, 7B, Qwen2.5
derivative, 16,384 context). The shortlist can be run without foreclosing a
sale, and EXAONE and Kanana (CC-BY-NC-4.0) are **held, not rejected** — they
return only if the permissive two decline and Nick states the product will never
be sold. HyperCLOVA X SEED is excluded for now: gated download plus a bespoke
unreviewed licence, and the shipping downloader has no interactive consent step.

Mi:dm Mini leads on four counts: Korea-centric by construction rather than by
multilingual coverage, a **smaller** download than the incumbent 4B (2.3B,
inside the 2.5–3 GB standard envelope — to be measured, not assumed), a `llama`
architecture the pinned `llama-cpp-2 0.1.158` worker already supports, and the
least restrictive licence in the field. A.X Light's Korean gains over its own
base are directly measured (KMMLU 64.15 vs Qwen2.5-7B's 49.56, CLIcK 68.05 vs
60.56, KoBALT 30.29 vs 21.57), but at 7B a Q4_K_M is roughly 4.7 GB, so a
qualifying score there reopens a download-budget decision rather than closing
one. Neither family publishes an official GGUF; local conversion from the MIT
weights is the safer path and is available.

Written up in the new `reference/eval/engine-family-survey.md` — candidates,
licences, architectures, download costs, exclusions and publisher sources, with
the standing constraints the next rung has to respect. `engine-decision.md`
gains §*Nick's decision — 2026-10-05: option C* and its §*Option A measured and
declined* now points forward to that answer instead of to a pending card.

**Two facts shape the chain.** All 96 reserved rows are burned — 10 v0, 10 v1,
6 dev, 10 v2 and the 60 independent items have every one been run and read — so
no gate score is possible until a new set is authored and frozen. And four of
five declines died on the literal-gap dimension, so candidates are screened on a
development split before a sealed set is spent on them.

Chain filed under the project home: **BAD-244** (freeze a new reserved gate set
and a development split, Chani) in parallel with **BAD-245** (screen the two
licence-cleared families, Duncan), then **BAD-246** (one gate run, Duncan,
independently re-scored by Thufir as a comment), terminating on **BAD-247**
(write the pin or return the last options to Nick, Bad Dong). A screen that
shortlists no candidate skips BAD-246 and lands on BAD-247 directly. BAD-213
and BAD-188 now name BAD-247 as their unblock condition.

The rubric is unchanged, option F stays measured-closed, no paid or cloud engine
was reopened, and release one is not re-cut — it already ships with the AI off.
No code changed; documentation only. `npm run build` PASS including typecheck.

### 2026-10-05 — Family-screen compatibility preflight

Recorded immutable publisher revisions and measured tokenizer/template hashes for Mi:dm 2.0 Mini and A.X 4.0 Light. Both offline vocabulary-only GGUF exports pass the matched converter; neither is a full model or an inference result. Found the native worker hard-codes a Qwen thinking suffix which both family templates fail. Requested a narrow scope decision before changing that worker; no runtime bump, gate read, training or pin change. `npm run build` passed. Next: resolve the worker constraint, then acquire full artifacts and measure the development split. Evidence: `reference/eval/v3-screen-results.md` and `reference/eval/raw/v3-screen-preflight.json`.

### 2026-10-05 — Freeze a fresh gate and candidate development split

BAD-244: added `reference/eval/v3-translation-set.json` (10 reserved rows),
`v3-dev-set.json` (30 development rows), both SHA-256 manifests and
`v3-freeze.md`. All anchors come from corpus commit
`bcd70d8dd1e46a9b6f94c9d7bc092a0b29b8fac1`. Four gate items require explicit
literal-gap explanations: takeout wrapping, ability as existence, losing the
road, and post-meal gratitude. The freeze names each and its expected distinction.
The gate is a reservation only; it grants no scoring authorization. No inference
ran, and no rubric, prompt, model pin or release setting changed.

Extended `check-independent-freeze.py` validates both new sets, provenance,
directions, hashes, gap weighting and zero intersections across 136 reservations.
It also checks all 27 v1 training, 250 v2 training and 40 v2 development rows
against the expanded exclusions, preserving the candidate-preflight interface.

Verification from the repository root: `python3 reference/eval/check-independent-freeze.py`
PASS (136 unique ID/normalized English/Korean keys);
`python3 -m unittest discover -s reference/eval -p test_independent_freeze.py`
PASS (9 tests, including byte tampering, rehashed wrong provenance/input,
 cross-split duplication, gap weighting, single-key normalization attacks and
reserved source aliases hidden behind rewritten candidates);
`npm run build` PASS (16 content checks, TypeScript, Vite; existing chunk-size warning).
Next: candidate screening consumes the development split; keep the gate sealed
until a separate qualification task authorizes its one-time use.

### 2026-10-05 — Nick's engine clarification: free and small are the constraints, the family is not (BAD-240)

He posted on BAD-240 after the option-C chain was filed: *"the model itself
doesn't necessarily matter. I just want it to be free and small enough to make
sense for a language app like this. ZDR and stuff like that is also important but
I think if we're using local models that part shouldn't really matter too much."*
Recorded as governing text in `PLAN-local-model.md` §*Clarification — 2026-10-05*
and applied in `reference/eval/engine-family-survey.md`.

It narrows the programme rather than widening it. Candidate eligibility is a
filter — free, local, inside the *"approximately 2.5–3 GB"* envelope — and no
family is privileged or required; Korean-first training stays Mi:dm 2.0 Mini's
*reason to expect* a literal-gap gain, not an entry rule. **A.X 4.0 Light (7 B,
~4.7 GB) is demoted**: outside the envelope Nick restated himself, so it is the
fallback if Mi:dm Mini declines and an in-envelope free candidate outranks it even
then. Option B (a larger parameter class) is not revived, and EXAONE/Kanana stay
held — a non-commercial licence is a sale decision, not a family preference.

ZDR needs no work and his reading is verified in code, not promised: the cloud
adapter is reachable only under `import.meta.env.DEV`
(`src/features/explore/TranslatorPage.tsx:202`, sole caller of
`src/features/explore/api.ts`), the tutor has no network call, and the only
shipped network use is `src-tauri/src/model_download.rs` fetching model bytes
down. A production build has no code path that sends learner text off the device;
evaluation runs additionally use `unshare --net`. Release one ships with the AI
off (BAD-234).

Also unstuck the family screen: Nick answered Duncan's worker-scope question on
BAD-245 at 10:36 — *allow the narrow template change* — eight minutes before the
comment that said the question was still pending, so BAD-245 was sitting in
`in_review` with its decision already taken. Returned to `in_progress` with
Duncan holding it. The Qwen-only suffix guard in
`src-tauri/src/local_translation/native.rs` becomes family-aware with tests;
crate `llama-cpp-2 0.1.158`, CPU, greedy sampling and thinking-off stay fixed, and
a family template is not disguised with a Qwen suffix.

Documentation only; no code, rubric, gate set, prompt or model pin changed.
`reference/model-pin.json` stays null. Verification from the repository root:
`npm run build` PASS (content checks, TypeScript, Vite).

### 2026-10-05 — Complete the two-family development screen

Converted immutable publisher weights to local Q4_K_M artifacts, verified source LFS hashes, and ran Mi:dm then A.X offline through the pinned 0.1.158 CPU worker (eight threads, greedy, no thinking). The approved template compatibility change supplies standard inputs and validates the prompt contract without a vendor-prefix allowlist; a third-prefix test and all 62 recorded prompt hashes pass. After a two-item Mi:dm development pilot exposed copied placeholders, a concise zero-shot field contract was fixed for both complete 30-item screens. Mi:dm/A.X: fully correct 0/30 and 0/30; literal gap 0/30 and 3/30; register 22/30 and 25/30; schema 26/30 and 11/30; warm p95 18.808 s and 34.803 s. Shortlist none. Both GGUFs are local-only; the A.X download is 4,435,826,208 bytes, above the standard envelope. No gate was read or run and no pin was written. Six native tests, 21 focused translator tests and `npm run build` passed; implementation CI run 37300167464 succeeded on all platforms. Raw replies, per-item reviews, artifact and prompt hashes, runtime records and rerun commands are in `reference/eval/v3-screen-results.md`. Next: the existing verdict ticket uses the measured none shortlist; no sealed gate run is justified.

The late size-first clarification was read during closeout, after both screens completed. Mi:dm had been measured and declined before A.X inference; A.X acquisition had already occurred under the initial scope. Its measurements remain as fallback evidence only, with no further A.X run. Future in-envelope candidates take precedence. The renderer generalization preserves every recorded prompt byte-for-byte.

### 2026-10-05 — Preserve the v3 gate after the empty shortlist

Recorded the explicit no-candidate branch in `reference/eval/v3-results.md`.
Both development candidates scored 0/30 fully correct; no gate inference,
paired control or independent gate re-score applies. The reserved fixture was
not opened, and the rubric, prompt, model pin and release remain unchanged.
`python3 reference/eval/check-v3-screen.py --report-commit 01b89eb` passed for
both families, 31 raw rows each, without reading the gate. The prerequisite's
Actions run 37304361085 succeeded. Next: BAD-247 takes the measured none
shortlist to the engine verdict; the gate remains unused.

### 2026-10-05 — Engine verdict round two: option C declined, Nick holds the last four options

The option-C chain terminated with **shortlist none**, so no production pin was
written and `reference/model-pin.json` stays null with the reserved v3 gate
unused. Recorded the verdict in `reference/eval/engine-decision.md` §*Option C
measured and declined*: six declines now, nothing above 4/10 against ≥9/10 —
prompting, a repaired prompt, code-extracted fields, a 27-row fine-tune, a
250-row fine-tune and a second model family. Mi:dm 2.0 Mini, Korean-native from
KT, scored 0/30 on literal gap, so Korean specialisation did not buy the failing
dimension; both families invented a grammatical rule on 15 of 30 items, which is
a hallucination profile rather than a capability gap. Neither local GGUF is
pinnable in any case — the scored filenames do not exist at the publisher URLs.

Option E, pretraining our own model, is answered and declined on measured
grounds (`reference/eval/from-scratch-feasibility.md`): 240,331 authored Hangul
syllables against a ≥1-trillion-token floor. Recorded the delegation pattern
that should decide the next step — romanization 30/30 in `romanize.ts`, particle
roles 23–25/30 in `particlesIn()`, literal gap 0–3/30 from the model — and
verified by counting the committed content files that the failing dimension's
reviewed answers already exist here: 420 `src/content/gap.json` entries each
carrying `lit`/`real`/`note`, 1,439 sentences with a gloss on every one, 5,615
taught words. Option D is therefore reframed as a deterministic engine
(`lindera` plus corpus lookup) that cannot invent a rule and needs no download,
with coverage as its honest cost.

Took Nick a pending card on BAD-247 with the measured numbers and only the four
options genuinely left — a larger parameter class, the deterministic engine, the
held non-commercial families if Daneo will never be sold, or stopping the engine
programme — recommending D or stopping rather than a seventh rung. The rubric is
unedited, no paid or cloud engine is reopened, and release one is not re-cut.
BAD-213 and BAD-188 stay blocked on his answer rather than being cancelled,
since option B would still need both. Next: Nick's choice on BAD-247.

### 2026-10-05 — the training data never taught the field that fails (BAD-15)

Nick asked why the KT model is not simply trained on the one dimension that
fails. Auditing our own supervision to answer him found a defect that changes
what the two fine-tune declines are evidence of. Source of truth, re-runnable:
`node reference/training/audit-gap-supervision.mjs`.

Across all **317** rows either fine-tune ever trained on or was selected
against, exactly **10** show an aligned multi-chunk gloss together with a
non-empty `literal_gap` — the pair every reply must carry. Two construction
faults in `reference/training/build-dataset.mjs` cause it: sentence-derived rows
hardcode `literal_gap: ''` (line 139), and gap-derived rows hardcode
`direction: 'ko-to-en'` with the whole sentence as a single `other` chunk
(lines 154–156), because `gap.json` entries are patterns rather than sentences
— only 2 of 420 match a full corpus sentence, so the builder had nothing to
align. Result: `en-to-ko` carries a literal gap on **2 of 110** rows, and
**113 of 123** gap rows carry a gloss shape the rubric fails. The manifests
record class and direction counts as independent marginals, so neither the
dataset review nor the training report could have seen the cross-tabulation.

This explains both halves of the v2 result: four of the seven gap-requiring gate
items are `en-to-ko`, where the field was demonstrated empty 108 times out of
110; and in `ko-to-en` a gap was 92% co-located with the degenerate gloss, so
learning the gloss (4/10 → 9/10) and emitting a gap were in opposition. The
artifacts stay declined — those are measurements of artifacts. What is no longer
supported is the inference that a 4B model cannot learn this dimension from
examples, since 115 of 123 gap rows taught it attached to a rejected output
shape.

A corrected rebuild is buildable from committed content: **200** of 1,439
glossed sentences exhibit a reviewed gap pattern, reaching **48** gap entries,
so **400** rows across both directions against 10 today — a lower bound, since
substring matching misses inflected forms. Recorded in
`reference/eval/engine-decision.md` §*The training data never contained the
output the rubric asks for*. Nothing Nick closed is reopened: no paid or cloud
engine, no relaxed rubric, no pretraining, `model-pin.json` still null, release
one not re-cut, and `v3-translation-set.json` still unused. Next: the pending
card on BAD-247 carries this as a measured option.

### 2026-10-05 — Diagnose literal-gap supervision

Reproduced the historical supervision confound (10/317 multi-chunk gloss + gap pairs), verified the exact v2 Q8 artifact and retained native worker, and launched exhaustive replay of 108 training / 10 development gap rows. A response-token audit reproduces all historical training token lengths and the development total: every gap field is labeled, maximum input 747/1,024 tokens, no truncation. Diagnosis remains pending full replay; no rebuild, training, gate access or pin change. Evidence and next step: `reference/training/evidence/v2-gap-diagnosis.md`. `npm run build` passed; `npm run validate:content` passed 16/16.

### 2026-10-05 — Confirm backup writes before reporting Saved

Replaced the desktop anchor download with a native Save dialog and an awaited
file write/sync. The pinned Tauri/Wry shell only registers WebKit download
handling when supplied a download callback; this app supplied none. The old
frontend also revoked the Blob immediately and reported Saved without any
completion signal. Added `tauri-plugin-dialog` for the cross-platform picker;
the Rust command only writes the user-selected path. Cancellation is explicit,
snapshot/write errors are caught, and browser development reports only a
download request with delayed Blob cleanup. Focused Vitest checks pass 8/8,
native `cargo test --locked --release --manifest-path src-tauri/Cargo.toml --lib backup`
passes 1/1, and `npm run build` passes content validation 16/16, TypeScript and
Vite. Native checks need this host's existing CMake path and Clang 22 resource
headers. CI now includes the backup writer test. Next: packaged offline UI
export/cancellation/failure and fresh-profile restore comparison, followed by
the remaining clean-first-run matrix. No packaged acceptance pass is claimed
by these unit/build results.

Packaged follow-up: local release AppImage SHA-256
`52037941c1421cdf1b1643b946d6052385d734eb9a88eb6297e8b68c692a8706`
ran offline in a fresh Bubblewrap home without the checkout. Native export
created a parseable 1,009-byte file containing two known words, one wrong drill
result, one SRS card and changed settings. Cancellation and an unwritable
`/proc/backup.json` destination displayed distinct non-success messages. A
second fresh profile imported that actual file and re-exported it: all five
tables and six settings matched exactly (only the export timestamp changed).
The picker initially used AppImage's read-only working directory, so it now
starts at the user's home; the native test still passes. This verifies an
extracted Linux AppImage with the recorded host Wayland preload, not Windows,
macOS, ordinary double-click launch or the full remaining acceptance matrix.
Next: verify final CI and the picker default in its artifact; continue the
parent's remaining offline feature matrix. Evidence is attached to BAD-251.

### 2026-10-05 — Complete the v2 training/development gap replay

Recovered an interrupted run without overwriting its 83 completed source replies;
a provenance-bound continuation completed the other 35. All 118 native results
pass. Non-empty gaps: training 101/108, development 9/10; exact targets 17/108
and 0/10; gap plus multi-chunk gloss 7/108 and 1/10. The observed pattern is the
direction/gloss-shape confound, not universal field deletion or empty-on-fresh
memorisation. This is emission evidence, not a language pass rate or proof of a
complete causal explanation. Five summary regression tests, build and content
validation (16/16) pass. `reference/training/evidence/v2-gap-diagnosis.md` records
the measured limits and an incident: reading the v3 freeze document exposed
reserved descriptions, though the sealed JSON was not opened and no reserved
inference ran. No rebuilding or retraining followed. Next: settle a clean
continuation context and a permitted exclusion check before further training;
unchanged checksum bytes alone do not prove the gate remained unseen.

### 2026-10-05 — Rule on the v3 description exposure; the gate stays eligible

Settled the scope question the replay run escalated. Re-ran
`python3 reference/eval/check-independent-freeze.py`: exit 0, all 136 reservations
intact with zero intersections, and the 27 v1 and 250 + 40 v2 rows all clear. The
exposure was §*Frozen gate items and coverage* — ten one-line descriptions and their
coverage classes, no inputs, expected readings or Korean source; a scan of every
tracked file for that text found no copy outside the freeze document itself. Ruled
not a gate spend, with three rules recorded in `reference/eval/v3-freeze.md`
§*Custodian ruling*: a subprocess may read the sealed sets and a context may not, so
the required preflight is not a reserved read; the exposed context does not author
the rebuild; and `build-dataset.mjs` asserts 96 reservations in process while 136
exist, so it must be extended before a rebuild or the `--candidates` preflight is the
only thing between a rebuilt dataset and a burned gate. Added an operator note at the
top of the freeze document naming which sections exclusion work needs, so the next
reader does not have to open the descriptions. No gate inference, no training, no
rubric or model-pin change. Next: BAD-249 rebuilds supervision in a fresh context and
scores on development only; BAD-247 posts no replacement card until that number lands.

### 2026-10-05 — Paired literal-gap supervision candidates

Extended the builder from 96 to all 136 reservation exclusions, including normalized
English/Korean and in-process checksum checks. Added a separate deterministic paired
candidate build, leaving historical datasets frozen: 500 rows, including 254 aligned
multi-chunk/non-empty-gap rows split 127/127 by direction and 246 inherited empty-gap
controls. The manifest includes the joint split/direction/class/gap/gloss table.
Pattern-only translations were replaced with each matched sentence's own literal and
natural readings; contextual adequacy remains an independent target-review question.
Candidates are explicitly not trainable pending review. Builder regression tests (5),
checker tests (7), both exclusion checker forms, build/typecheck and content validation
(16/16) pass. Details and exact commands: `reference/training/evidence/paired-supervision-rebuild.md`.
Next: review targets, apply corrections, then bounded development-only training and
comparison. No gate inference, production pin or release change.

The independent target review rejected that first candidate slice: its gap fields
only echoed glosses and translations. Corrected the same work by explicitly
authoring contextual explanations for 80 retained anchors and recording removal
of 47 unsupported matches in `paired-target-decisions.json`. Ability and compound
adjective examples now cite their actual reviewed constructions; a room-number
substring false match is removed. Rebuilt candidates: 406 rows, 160 paired gap/gloss
rows (80 in each direction), with 246 unchanged no-gap controls. Seven dataset and
seven checker tests pass; exclusion checks and build/content validation pass again.
Training remains forbidden pending the corrected-target review. No model run occurred.

The corrected target review passed all 203 anchors / 406 rows without changes.
Finalized `dataset-paired.json` with a hash-bound approval and manifest; the checker
verifies final targets against the exact reviewed candidates. The training runner
now validates the actual configured dataset and rejects unapproved targets before
model load. Predeclared the same two-rate/four-epoch development-loss selection
protocol for 406 rows, with no extra retry after the native development verdict.

### 2026-10-11 — Start Typing after learned words load

The Typing session captured an empty pool before the asynchronous known-word
query resolved, leaving the route blank even after reload. Mount the session
only with a resolved non-empty eligible pool; changes to that pool start a fresh
session. The source was unchanged from the failed 2060b79 artifact. Added jsdom
as a development-only dependency to exercise real React updates with Dexie and
fake IndexedDB, rather than only static rendering.

`npm test -- tests/typing.test.tsx` passes 3/3: asynchronous loading of the
Module 1 words 저, 물, 마시다, physical-key composition and persisted scoring
before/after remount, learning while mounted, and empty review state. Before
the repair the two normal-mode cases reproduced the blank route.
`npm run build` passes 16 content checks, TypeScript and Vite (existing chunk
size warning). Next: verify CI and a replacement artifact offline on the
selected Fedora workstation; the DOM regression is not packaged GUI acceptance.

### 2026-10-11 — Pin distribution AppImages to Ubuntu 22.04

Split AppImage packaging into an Ubuntu 22.04 container on the existing CI
runner; retain RPM on the native Ubuntu 24.04 runner from the same source.
Jammy's official package index provides WebKitGTK 4.1; the container checks
its installed package version and glibc 2.35 before building. Added a per-file
ELF requirement report and gate (including the AppImage runtime), rejecting
versions above GLIBC_2.35 and unsupported ABI tags. A clean Ubuntu 22.04 CI
launch job uses ordinary FUSE launch with an isolated profile and records
its mount, hash, window, log and screenshot. README records the distribution
baseline and distinguishes build checks from runtime acceptance.

Local checks: four baseline regression tests pass; shell syntax and workflow
YAML parse pass; `npm run validate:content` passes 16/16; `npm run build`
passes typecheck/content/Vite (existing chunk warning). `npm test` and a
bounded-worker rerun hit the release-feature import's 5-second timeout;
`npm test -- --maxWorkers=2 --testTimeout=15000` passes 249/249 without code
changes. Local Docker access is unavailable. Next: verify the pushed CI run,
inspect the generated ELF report and ordinary-launch screenshot; no new
packaged launch result is claimed by this entry.


### 2026-10-11 — Close Linux AI-off first-run acceptance

The independent Linux matrix passes onboarding, learned-word unlock, Typing,
anatomy, arrangement, roles, Review and Stats persistence. Earlier packaged
checks cover flashcards, gap browsing/quiz, Module 1 scoring and backup/restore.
All 164 module resources are present; content validation passes 16/16. This is
resource/content coverage, not a claim of manually answering every module test.
Two traced feature sessions contain 22,472 and 6,729 lines with zero Internet
sockets or non-UNIX connects. Explore explains that translator and tutor are
absent; production DEV gates and the bundle regression exclude AI frontend
transports and the cloud adapter. Native local AI commands remain compiled.

Feature evidence uses source dd36189 (CI 38119223541). Replacement source
15a8766 (CI 38158221011, success) has no changes in src, src-tauri, package.json
or package-lock.json. Its AppImage SHA-256 is
c7431957768557348535b185c5b67062fe165ad659355781f7ad4e197792adbd.
Independent packaging review confirms 171 ELF files, maximum GLIBC_2.35, no
GNU2 TLS requirement and zero rejected requirements. Ordinary FUSE launch on
Ubuntu 22.04.5/glibc 2.35 reaches onboarding with fresh HOME/XDG directories,
without extract-and-run or LD_LIBRARY_PATH. Declared desktop/FUSE prerequisites
are installed; rendering is software. CI npm test passes at its default timeout;
the recorded local bounded-worker run passes 249/249.

Acceptance evidence and reproducible scripts are retained with the first-run,
independent Linux matrix and baseline-repair records. Korean speech, actual
RPM installation, physical GPU rendering and Windows/macOS runtime remain
unverified. The AppImage fulfills the ordinary-launch-or-RPM requirement.
Next: prepare checksums and honest unsigned-installer release notes; publishing
and tagging still require approval.

### 2026-10-11 — Release 0.1.0 preparation

- Staged the four installers from successful CI run `38158221011`, source `15a8766`, under `src-tauri/target/release-staging/38158221011/installers/`. The AppImage hash matches the accepted Ubuntu 22.04 replacement.
- Added `reference/releases/0.1.0/README.md` and `SHA256SUMS`: exact byte sizes, hash commands, unsigned-installer warnings, platform steps and explicit runtime-test limits. Release one has no AI or model download; Windows setup may need WebView2 if it is absent.
- Verification: all four `sha256sum -c` entries OK; documentation whitespace checked with `git diff --check`. Existing CI and Linux acceptance evidence are reused, not represented as fresh GUI testing.
- Release preparation does not authorize a tag or publication. Next: review the exact staged candidate and optional signing costs before deciding whether to publish.

### 2026-10-11 — Reconcile staged-release documents; install closeout remains open

Reviewed all six closeout documents. Updated README installation guidance,
PROJECT status/Phase B, this header/checklist/log, the local-model plan's packaging
status and the release notes. CURRICULUM §4 is unchanged because no curriculum
or green-gate requirement changed. All four staged installer hashes match
`reference/releases/0.1.0/SHA256SUMS`; `npm run check:version` reports all manifests
use 0.1.0. The exact AppImage launched with an empty HOME/XDG profile and cleared
environment on Ubuntu 24.04.5 exits 127: `libharfbuzz.so.0` is missing. No UI opened;
this runner also lacks a desktop display/Xvfb and has no Docker access. Earlier
Linux acceptance is preserved, not relabelled as a new closeout run.

Verification in `/srv/projects/daneo`: `npm run build` passed content validation
16/16, TypeScript and production bundling (existing large-chunk warning).
`npm test -- --maxWorkers=2` and the single-worker retry each passed 248/249;
`release-features.test.tsx` exceeded its unchanged five-second timeout while
importing the app. Diagnostic `npm test -- --maxWorkers=2 --testTimeout=15000`
passed 249/249. This does not claim a local default-timeout pass and no test was
edited. `git diff --check` passed. Remote default-timeout CI is checked separately.

Next: supply a usable clean Linux desktop, use the staged hash-matched AppImage,
complete a module, drill and review, and capture the AI-absence behavior in Explore
and navigation. Closeout ends when that evidence and per-platform verdicts are
recorded and reconciled into these documents. Windows/macOS require their own
real-machine installation/use and remain unverified; publication is separate.

### 2026-10-20 — Complete the staged AppImage end-to-end closeout

Ran the unchanged 0.1.0 AppImage from the release staging directory on Ubuntu
24.04.5 under Xvfb with software rendering, a cleared environment and empty
HOME/XDG learner storage. Its SHA-256 matches the accepted manifest:
`c7431957768557348535b185c5b67062fe165ad659355781f7ad4e197792adbd`.
This is a clean learner profile on the existing host, not a new OS installation.
Onboarding, all 37 Module 1 vocabulary checks, a mixed module test (17/17 on the
passing attempt), confusables correct-answer feedback and a nine-item review
session were exercised through the UI. Intentional wrong choices in the first
test fed Review; that session completed at 3/9 and rescheduled misses. Restart
retained the 37/37 count and 100% module result. Explore showed the AI-absence
notice; navigation/settings had no tutor/model controls. Speech synthesis was
unavailable; physical GPU rendering was not tested.

Reconciled README, PROJECT header/§7, this header/checklist, PLAN-local-model and
release notes. CURRICULUM §4 was reviewed and unchanged: no content gate changed.
`npm run build` passed, including `validate:content` 16/16 and TypeScript; the
existing large-chunk warning remains. Initial `npm test` during build contention
passed 248/249 with the previously recorded 5-second App import timeout in
`release-features.test.tsx`. Rerun `npm test -- --maxWorkers=2`, without a concurrent
build or timeout override, passed **249/249 across 23 files**. `git diff --check`
passed. Screenshots and launch/test logs accompany the installation record.
Windows/macOS and RPM installation remain unverified: Nick must run each matching
installer on the corresponding real machine and record checksum, warnings and
module/drill/review evidence. Publication remains a separately approved action.


### 2026-10-22 — Prepare resumable paired training recovery

Verified the dedicated local GPU account and retained Python/Torch stack on the
RTX 5090 (30,141 MiB free at first check). Added atomic optimizer/adapter/RNG and
selection checkpoints plus hash-bound local preflight receipts, so the GPU host
needs no reserved evaluation files. The original interrupted evidence is
preserved; the two frozen rates, dataset, development split and selection rule
are unchanged. The interrupted-loop regression matches uninterrupted losses and
selected weights exactly and rejects changed settings; receipt and existing
preflight tests pass. Build/content results and training progress are recorded
with the recovery evidence. Remaining: execute the frozen comparison, export the
selected adapter, and measure development explanation correctness in the native
worker. No gate or production qualification is claimed.


### 2026-10-22 — Stop paired recovery on inherited prompt mismatch

The recovery completed the first fixed-rate training run, then detected that the
prompt already present at the paired freeze differs from the incumbent v2 prompt.
The second run was stopped at logged update 204 (checkpoint 200). No export or
native inference followed. Preserved loss/checkpoint identities and the exact
prompt hashes are in `reference/training/evidence/paired-recovery/`. Added a
fail-fast incumbent-prompt check; its regression confirms rejection before model
loading. The dataset and diagnostic slices remain valid, but the controlled
comparison is incomplete. Next: a scope decision on corrected same-rate reruns
with the incumbent prompt, or stopping as inconclusive; do not retry automatically.


### 2026-10-22 — Authorize corrected same-rate experiment

The scope decision authorizes only the same two fixed rates with the original
incumbent prompt in a separate workspace, preserving the invalid attempts.
The runner now accepts an explicit frozen prompt path while enforcing its exact
incumbent hash. The product prompt stays unchanged. Corrected outputs use
`paired-corrected-lr1` and `paired-corrected-lr2`; development-loss selection,
dataset, base and epoch bound do not change. Next: complete those corrected runs,
export the selected run, and compare the preserved development replies.


### 2026-10-22 — Corrected paired experiment reaches negative stop condition

Both authorized corrected runs completed with the exact incumbent prompt. The
fixed loss-only rule selected rate 0.0001 / epoch 1 (0.360212 versus 0.365144).
Its Q8 export loaded in the unchanged, hash-verified native worker and all ten
preserved development replies passed schema/provenance checks. Correct gap
explanations were 0/10; non-empty gaps 1/10; gap-plus-multi-chunk replies 1/10;
correct-gap-plus-multi-chunk replies 0/10. The preserved v2 engineering review is
2/10 correct, with one broad paraphrase explicitly awaiting independent review.
The requested measures did not improve; no additional candidate or gate run
follows. Evidence and limits: `reference/training/evidence/paired-development-comparison.md`.
Next: independent comparison review, exact-commit CI, and the development result
on the existing decision issue. The product prompt, rubric and null pin remain
unchanged; the release remains AI-off.


### 2026-10-22 — Independent review confirms paired-development decline

Independent review of the recorded comparison confirmed v2 2/10 versus corrected
0/10 literal-gap correctness, joint gap/multi-chunk output flat at 1/10, and
correct-gap/multi-chunk output falling from 1/10 to 0/10. The borderline baseline
paraphrase remains a failure. Selection, export/native provenance and the stop
result were verified. The review binding is recorded in both semantic review
JSON files and the comparison report. No further candidate or gate inference is
part of this work; the existing decision issue receives the reviewed result
once final exact-commit CI is confirmed. The shipped app remains AI-off.


### 2026-10-22 — Seventh engine decline recorded; the decision card goes back to Nick

The corrected-supervision result closes the last live branch of the engine
programme. The repair is confirmed from the committed dataset — 406 approved
rows, 160 carrying an aligned multi-chunk gloss with a non-empty literal gap, 80
per direction, zero single-chunk gap rows — and the retrained artifact still
scored 0/10 correct literal-gap explanations against the v2 artifact's 2/10 on
the same preserved development inputs. Gloss shape rose and gap emission
collapsed, so the two dimensions traded rather than combining. The reserved v3
gate was re-verified unspent: the freeze preflight exits 0 over all 136
reservations and all 406 rebuilt rows avoid every one of them. `engine-decision.md`
now records the seventh decline, and the superseded diagnosis section carries a
pointer to it. The four remaining options and the recommendation of a
deterministic engine or stopping are unchanged. No pin was written, the rubric is
unedited, and the release stays AI-off. Next: Nick answers the decision card;
BAD-213 and BAD-188 stay blocked until he does.


### 2026-10-22 — Nick stops the engine programme; Phase D engine work is closed

Nick answered the seventh-decline card by choosing to stop: *"we can just forget
about the AI features. it would be nice to have but is apparently difficult to
get working."* The Phase D engine programme is closed rather than paused. The
deterministic in-code engine was the standing recommendation and was **not**
chosen, so it is not started; a larger parameter class and the held
non-commercial families are closed with it. No eighth candidate, screen,
fine-tune, gate run or model pin follows from any option on record.

Recorded in `reference/eval/engine-decision.md` as §*Nick's decision —
2026-10-22: stop*, with a closure banner at the head of that file and a
superseding note on the option set he was shown; `PLAN-local-model.md` carries
the same closure at its head, so the plan reads as history rather than a backlog.
Verified unchanged in the same commit: `reference/model-pin.json` is
`{"pin": null}`, `reference/eval/v0-rubric.md` is unedited, and
`python3 reference/eval/check-independent-freeze.py` exits 0 over all 136
reservations — the sealed v3 gate was never opened and survives unspent. No paid
or cloud engine is reopened and nothing is deleted: the datasets, harness, native
worker and every numbered result stay committed as the evidence for the decision.

The release is unaffected — the AI translator, Ask Daneo and the model controls
are already excluded from production builds, and re-enabling them needs an owner
decision that does not exist. BAD-213 and BAD-188 are cancelled, since both exist
only to serve a pin that will not be written. Next: nothing on the engine. Daneo
continues on content, drills and the remaining Windows/macOS runtime
verification.

### 2026-10-22 — The accepted 0.1.0 installers survive on one machine only

The release candidate accepted on 2026-10-20 cannot be re-downloaded. This
repository keeps Actions artifacts for seven days, so
`gh api repos/nwilliams22/daneo/actions/runs/38158221011/artifacts` now reports
`total_count: 0`. The four accepted installers exist only on this build host, and
a fresh CI build would produce different bytes — which voids
`reference/releases/0.1.0/SHA256SUMS` and the clean-profile acceptance recorded
against it. They were held in `src-tauri/target/`, which `cargo clean` empties, so
a verified copy now sits in `.release-staging/0.1.0/` (ignored; `sha256sum -c`
re-checked all four as `OK` after copying) and `.gitignore` covers the path so a
`git add -A` cannot commit 217 MB of binaries. The release notes record the same
facts. Publication is still a separate owner approval and is what would make these
bytes durable. Also pushed with this: the shared working tree had diverged from
`origin/main` — six local commits were already upstream by patch-id and one,
`chore(qa): run the desktop QA session on Xvfb on headless hosts` (2026-10-19),
had never been pushed. The tree was reset to `origin/main` and that one commit
replayed, so no work was lost and the next engineer here can push.

### 2026-10-22 — Nick stops the model programme, names the in-code translator, and takes platform verification

Two owner decisions, hours apart, and they move in different directions on
different options. **The model-based engine programme is stopped** after seven
measured declines against an unchanged ≥9/10 bar — *"we can just forget about the
AI features. it would be nice to have but is apparently difficult to get
working."* No eighth candidate, no screen, no training run, no pin;
`reference/model-pin.json` is permanently `{"pin": null}`. **Then, asked what
Daneo should do next, he selected option D — *"Build the translator in code, with
no AI model"* — and runtime verification of the Windows, macOS and RPM
installers, in that order.** Naming option D is exactly the condition
`engine-decision.md` §*What reopening it would take* set, so it is started, as
**Phase E** above; the stop section's *"option D is not started"* bullet is
corrected in place rather than left to contradict it. Phase D's section header
now says CLOSED and carries the same correction, and `PROJECT.md`'s status line
and §7 Phase D entry are rewritten — its closing *"No decision is outstanding
with him"* was wrong in the flattering direction twice over, since platform
verification is outstanding **with Nick personally** and nobody else can do it.
Recorded in `reference/eval/engine-decision.md` §*Nick's decision — 2026-10-22:
build the translator in code*, which also names the two problems this plan has
that a model-based plan did not: every frozen gate set is drawn from the corpus
that is this engine's own lookup table, so a new recombination set has to be
authored before any score means anything; and conjugation, not segmentation, is
where option D can fail on measurement, because `words.json` holds dictionary
forms while the corpus holds polite forms and the irregulars exist only as human
prose in each entry's `notes`. The release notes gained an *Owner platform
verification* section with the per-platform steps, the expected results and an
empty verdict table, because the previous record stated the requirement in prose
and gave him nothing to work through. Documentation only: no app code, no
content, no eval set, no model artifact and no 0.1.0 installer touched.

### 2026-10-22 · Deterministic translator feasibility

Measured the closed-vocabulary probe and pinned Lindera 6.2.0 against all 1,439 corpus surfaces without sentence lookup. Exact ID recovery is poor (28.28% / 28.49%); recommend corpus-sentence lookup and refusal, with no novel-input engine implementation. Audited 1,646 predicates: 120 own-inflection prose descriptions under the documented marker audit, zero structured conjugation fields, ten engineering cases (eight irregular families plus two predictable deletion cases). The report separates semantic chunk/partial word-list label limitations from morphology errors and prices B’s bundleable dictionary. No application, release-staging, sealed-set or rubric changes. Checks: measurement commands and syntax check pass; `npm test` 23 files / 249 tests pass; `npm run validate:content` 16/16 pass; `npm run build` passes including typecheck (existing large-chunk warning). Next: confirm this commit’s CI, then the next slice needs a scope decision for lookup/refusal rather than continuing the novel-input engine plan.

### 2026-10-22 — Freeze the Phase E recombination development population

Authored 24 distinct development prompts (12 recombinations, 6 out-of-course refusals, 6 near-misses), with both translation directions for taught inputs, word/chunk IDs, last-vocabulary and grammar modules, expected readings, and explicit unresolved tokens. Added a SHA-256 manifest, pinned source/lesson hashes, and a checker that invokes the existing 136-reservation collision check without emitting sealed content. The companion document preserves the unedited rubric and makes taught-input refusal a failure and correct out-of-course refusal a pass; no engine, model, release artifact or sealed gate run changed. Verification: `python3 reference/eval/check-recombination-freeze.py --self-test` passes, including six rejected negative controls. `npm test` passes 249/249 across 23 files; `npm run validate:content` passes 16/16; `npm run build` passes TypeScript and the production build (existing bundle-size warning). Remote CI is recorded in the task closeout. Next: use this fixed population for the later engine measurement, preserving the known feasibility limitation.

### 2026-10-22 — Exact course-sentence translator core

Implemented the owner-approved narrowed Phase E core in `src/lib/corpus-translator.ts`: exact Korean surface lookup, reviewed English/chunk assembly by ID, existing romanization/particle helpers, empty gap fields and typed refusals for unmatched, ambiguous or invalid source rows. No general morphology or novel-input coverage is claimed. `src/lib/corpus-translator.test.ts` passes 17 tests, including all stored surfaces as a contract/provenance regression (not a translation evaluation); the recombination and sealed sets were not read. From the repo root, `npm test` passes 266/266 in 24 files, `npm run validate:content` passes 16/16, and `npm run build` passes content validation, TypeScript and the frontend build with the existing large-chunk warning. The translation schema, model code and staged release files are unchanged. No UI was added or exercised; adapter integration is a later slice. Remote CI and independent verification are recorded on the task; next is independent review of the pure core.


### 2026-10-22 — Reviewed gap lookup for the exact-sentence translator

Added pure gap lookup and integrated it into course-sentence assembly. Slash and middle-dot alternatives match literally at Unicode word boundaries, preserving punctuation; attached particles, inflections and notation are not inferred. The longest matching alternative wins (specific phrase before a contained word); equal lengths use ascending entry ID, independent of corpus/input order. The literal gap formats verbatim `lit` and `real` with a presentation arrow, and the cultural note copies `note` unchanged. Tests verify source-field identity across all 420 reviewed entries and all successful corpus translations, alternatives, duplicates, overlapping matches, misses and near-misses. From the repo root: `npm test` passes 282/282 in 25 files; `npm run validate:content` passes 16/16; `npm run build` passes typecheck and production bundling (existing large-chunk warning). `src/content/gap.json` remains unchanged. No UI added or exercised. Next: independent review and the later adapter slice; exact-commit CI is recorded on the task.

### 2026-10-22 — Course translator in Explore

Explore now defaults to exact Korean course-sentence lookup through `course-api.ts`, using the existing typed translation envelope and extracted result card. The scope text and refusal identify unsupported whole sentences without claiming token diagnosis. Saved discoveries and gap-deck filing use the unchanged storage flow; development model UI remains behind the build-time gate. From the repo root, `npm test` passed 289/289 in 26 files, `npm run validate:content` passed 16/16, and `npm run build` passed (existing large-chunk warning). The full-app import test now allows 30 seconds after a measured 5-second import timeout on this host. Production-bundle regression confirms course code is included and model adapter, tutor and controls are excluded. Desktop QA used `scripts/qa-desktop-session.sh` under Xvfb with the production frontend served to the existing debug shell: 친구가 학교에 가요 showed the reviewed meaning, gloss, particles and gap note; saving created a gap-deck discovery; quantum spaceship showed a legible refusal while retaining that discovery. This is frontend/runtime evidence, not a rebuilt installer. Release staging, checksums, rubric and sealed set were untouched. Next is independent review and the separate recombination evaluation.

### 2026-10-22 — Measure the course adapter on frozen recombinations

Captured all 24 unchanged inputs through Explore's `translateCourse` adapter at
`671db30`; initial rubric score **0/24** (class 1 0/12, class 2 0/6, class 3 0/6).
All inputs refused. The six out-of-course responses avoid invented answers but
do not identify the unknown word required by the frozen refusal rule. Report:
`reference/eval/recombination-course-results.md`, with raw outputs and initial
per-dimension verdicts retained. No engine tuning, fixture/rubric change, sealed
set access or installer rebuild. Extended the provenance checker to accept this
exact frozen set path; its four regression tests pass, including manifest
corruption rejection. `npm test`: 26 files / 289 tests pass;
`npm run validate:content`: 16/16 pass; `npm run build`: pass, including typecheck.
Independent re-score on the task agrees on all 24 items, with no disagreements.
Initial verdicts are preserved. The task thread records final own-commit Actions
confirmation before closure; the next slice owns the shipping decision.

### 2026-10-25 — Module-test misses: show them, and practise exactly those

A failed module test scheduled its misses into the review queue and said so in
one line of small text; nothing else in the app named what the test caught. The
attempt's misses are now persisted beside the score (`ModuleTestResult.misses`,
optional, so no Dexie migration and old rows still read), listed on the results
screen and on the module page, and practisable in one click at
`/learn/:moduleId/practice` — the review session's own question components over
exactly that list. Items leave the list the moment they come back correct
anywhere, because `logDrillResult` clears them in the same transaction that
moves the SRS card. The checklist keeps its ticks and carries a PRACTICE flag
instead: un-ticking would re-lock the module's sentences and drills through
`lib/gating`, and "studied" is not "proven". Review-queue scheduling is
unchanged. Checks: `npm test` 31 files / 367 tests pass (9 new across
`src/lib/testMisses.test.ts` and `tests/module-misses.test.tsx`, the latter
driving the real module page and practice route); `npm run build` passes
including typecheck (existing large-chunk warning); `npm run visual:pass -- m1
--fail-test` renders the missed block and the checklist flags — the new flag
seeds a failed attempt so this UI is reproducible in a browser.

### 2026-10-25 — The module's door to Review

Nick found his Module 1 misses in the Review tab only after being told to look
there: scheduling worked, the path to it did not exist. Both module surfaces now
carry one — the module test card and the Test Complete block show
`n items from this test are waiting in Review (1 due now, the rest in 8 min) →`,
linking to `/review?module=<id>`, where the Review page leads with that
module's items and a pass over just those. The count and the due split come
from `missQueueStatus` over the attempt's misses and their SRS cards, so the
line never claims an item the queue is not holding; a miss with no card is not
counted. `formatDueIn` moved into `lib/srs` and `moduleLabels` out of
`LearnPage` into `lib/moduleLabel`, so Review names the module the way the
course does ("Module 1", not its prose title) rather than duplicating either
helper. One door per page: the module page's block defers to its test card.
Checks: `npm test` 33 files / 381 tests pass (6 new across
`src/lib/testMisses.test.ts`, `src/lib/moduleLabel.test.ts` and
`tests/module-misses.test.tsx`); `npm run build` passes including typecheck;
`npm run lint:lang` 0 FAIL / 0 WARN; `npm run visual:pass -- m1 --fail-test`
now asserts both links exist on the real module page and seeds the SRS cards a
real attempt would write, and a browser pass confirms the hash-router link
lands on `#/review?module=m1` with the three seeded items named.

### 2026-10-25 — Reset all progress

There was no way to wipe learner data from inside the app: Settings offered a
backup and an onboarding re-run, and clearing the real thing meant renaming
`~/.local/share/app.daneo.desktop` from a terminal. Settings now carries
**Reset all progress**, directly under Backup because the export is the only
way back. Two deliberate steps: the first opens a panel that counts what will
go ("37 known words, 1 drill answer, 1 review card, 1 module test score, 1
saved discovery"), offers `Export a backup first` through the same
`exportBackupFile` the Backup panel uses, and says that downloaded model files
are kept; the second erases and reloads. The counts are read *before* the panel
opens — a destructive confirmation that flashes "0 known words" is worse than a
beat of nothing.

`clearAllProgress` empties `db.tables` in one transaction rather than a
hand-written list, so a table added to `db/db.ts` later is cleared too, and
`tests/reset-progress.test.tsx` seeds whatever `db.tables` holds and asserts all
of it goes — a new table cannot be missed in silence. Clearing beats
`db.delete()`: a deleted database that anything reopens by name comes back as an
empty v1 schema. `resetAllProgress` (in
`features/settings/resetAllProgress.ts` — *not* `resetProgress.ts`, which would
differ from the `ResetProgress.tsx` component only in casing and broke the
Windows and macOS bundles on the first push; Linux typechecks it happily) is the
single funnel over Dexie plus the persisted settings store, `onboardingDone`
included, and is where a profile id will arrive when accounts land. `DEFAULT_SETTINGS` is now named in `state/settings.ts`, so
a reset and a first run cannot drift apart.

Checks: `npm test` 33 files / 381 tests pass (4 new in
`tests/reset-progress.test.tsx`, which also proves the first click erases
nothing and Cancel is a real exit); `npm run build` passes including typecheck;
`npm run lint` clean; `npm run lint:lang` 0 FAIL / 0 WARN. `npm run check:reset`
is new and drives the whole thing in a real Chrome — seeds a learner with 37
known words, clicks through both steps, and reads the screens after the app's
own reload: onboarding shows, every module reads `0/N`, Review says "Nothing to
review", Stats say "Nothing scheduled yet", the persisted settings key is gone
and the Dexie database is still at v2 (IndexedDB 20), not a fresh v1. It found
two bugs this session that the unit tests had not: the zero-count flash and a
"0 saved discoverys" plural. Its chrome profile lives in the system temp dir on
purpose — a profile under the repo makes vite's watcher reload the page forever,
and `scripts/visual-pass.mjs` had the same trap waiting in `.visual-pass/`; it
is moved there too.

### 2026-10-26 — The module test: readable Korean, a layout that fits, and the gate it never had

Nick took a module test and reported two formatting faults. Auditing them found
a third thing he had flagged as a question — *"which I think isn't supposed to
be allowed?"* — and he was right.

**The gate.** `/learn/:moduleId/test` checked only that the module existed and
had words. It never looked at the learner's known-word set, so Nick reached a
module test with nothing checked off and was asked to translate 음악을 들었어요
— a sentence built from words he had never marked as learned. That is PROJECT.md
§1 rule 1, and §5 *Known-word gating* says the Learn area shows a module's
sentences only after its checklist is done. Three places in the app already
assumed it: `SentenceList` withholds the sentence layer with an explicit
message, `VocabChecklist` promises "this module's sentences and drills are
unlocked", and `LearnPage` only badges a module "test due" when it is complete.
The test route was the one path that did not check. It is enforced in two places
now, deliberately: the rail card shows `Locked` with the distance (`0/32 so
far`), and the route itself redirects, because a route is reachable from history
and a bookmark whatever a card does. The route returns `null` rather than
redirecting while Dexie's first query is in flight, and the card withholds its
button over the same gap — offering a link the route then bounces is worse than
a beat of nothing, and the first draft of the card did exactly that.

**Korean answers were half the size of Korean prompts.** `QuizOptions` rendered
every option at the UI size; a pick-the-Korean answer came out at 16px while the
same word as a prompt renders at 34px. Hangul packs two or three jamo into one
em square, so it reads smaller than Latin at the same point size — the gap was
real, not fussiness. Korean options now take 26px, the app's Korean prompt size,
into vertical space the question already had spare. Exactly one Tailwind text
size is emitted per button: two size utilities on one element resolve by
stylesheet order, not by the order they appear in the class attribute.

**Four stacked pills for four short sentences.** The sentence MCQ was pinned to
one column, so "I listened to music" got a full-width row and the correction and
the Next button opened below the fold. `columns="auto"` takes two columns when
every option is at most 72 characters — the 88th percentile of the 1,439 shipped
readings, measured, not guessed. The long tail keeps the single column, where a
143-character reading belongs. The review queue's `anatomy` question is the same
question and gets the same rule. Separately, `ChoiceQuestion` now scrolls its
correction into view with `block: "nearest"`, which moves nothing when the
correction is already visible — so a question longer than any threshold still
cannot open its feedback off-screen.

Checks: `npm test` 37 files / 430 tests (8 new in
`tests/module-test-gate.test.tsx` — the route bounce, the absence of any
question, the unlocked run, both states of the card, and the column threshold
asserted against the whole shipped corpus rather than a sample); `npm run build`
green including typecheck; `npm run lint` has no warning in `src/` or `tests/`;
`validate:content` 16/16. Driven in a real browser at the app's own 1100x800
window via `visual:pass --route ... --act ...`: the pick-the-Korean options
measure `fontSize: 26px` in `grid-cols-2`; the sentence question renders
`grid-cols-2`, and after a wrong pick the Next button's bottom edge sits at
**757px of an 800px viewport with `scrollY: 0`** — the whole question, both
halves of the correction and the button in one screen, which is what Nick asked
for. The gate was confirmed live too, by accident: the first run seeded m1 and
the `/learn/m2/test` route bounced to the module page on its own.

Not done here, and flagged rather than fixed: **the Dancheong re-skin (BAD-281)
shipped without a session-log entry.** Four commits, a theme replacement and a
new page shape are recorded in `PROJECT.md` §2 but nowhere in this log. Writing
someone else's closeout from the diff would be worse than naming the gap.

### 2026-11-02 — Windows clean-host C++ runtime dependency

The CI Windows installer at `60fd2f3` installed successfully on a clean Windows
11 VM but exited with `3221225781` (`0xC0000135`). Its installed `daneo.exe`
imports `MSVCP140.dll`; that DLL and both `VCRUNTIME140` variants are absent from
the clean host. Windows builds now select the static MSVC runtime for both Rust
(`crt-static`) and the pinned native C++ dependency (`LLAMA_STATIC_CRT=1`). The
latter has its own CMake switch, independent of Rust's setting. No new dependency
or prerequisite download is added. WebView2 remains a system prerequisite.

CI inspects every EXE/DLL extracted from the NSIS installer with `dumpbin
/DEPENDENTS` and rejects Visual C++ redistributable imports, including delayed
imports. This catches the original `MSVCP140.dll` dependency even on a runner
where that DLL is installed. Clean-VM GUI acceptance remains necessary; import
inspection alone does not establish a working screen. The staged 0.1.0 release
and its checksums are unchanged; a corrected installer needs separate release
handling before it can replace the staged Windows artifact.

Local checks: `npm run build` passed (including TypeScript and content 16/16),
and a separate `npm run validate:content` passed 16/16. `npm test` passed
429/430; the production-bundle test exceeded its 60-second timeout while builds
ran concurrently. An isolated rerun is recorded in the acceptance follow-up.
The original failure evidence is retained with the packaging task; corrected
installer verification follows the CI build.

The first CI run exercised the new guard and correctly rejected the remaining
`MSVCP140.dll` import. The pinned llama.cpp enables CMake policy CMP0091: the
MSVC runtime target property defaults to the DLL runtime and can override the
legacy `/MT` flags set by the Rust cmake crate. Set
`CMAKE_MSVC_RUNTIME_LIBRARY=MultiThreaded$<$<CONFIG:Debug>:Debug>` explicitly as
well. The guard stays unchanged; a successful compile is not enough.

### 2026-11-13 — Review answer inclusion regression coverage

Investigated the reported missing “to sleep” answer in the Windows Review Queue.
Both attached screenshots actually show 작다 (jakda, “to be small”), and both
include “to be small”; 자다 (jada, “to sleep”) is a different vocabulary item.
The existing generator includes its target, so no application behavior was
changed. Added `tests/review-answers.test.tsx`: every one of the 5,615 vocabulary
items produces four distinct meanings with exactly one correct answer; actual
due-card route tests render both words on repeated visits and verify that
selecting their meaning records a correct result. `npm test --
tests/review-answers.test.tsx` passed 3/3; `npm run validate:content` (through the
build) passed 16/16; `npm run build` passed TypeScript and the production
bundle; `npx oxlint tests/review-answers.test.tsx` passed. The first
test run exhausted the heap because a random-number spy retained shuffle calls;
a plain seeded generator fixed the test harness. UI coverage here is jsdom,
not a new Windows installer run. Independent review of the screenshot reading
and the regression coverage is the next acceptance step.

### 2026-11-14 — Clipboard input in typing questions

Module Test/Review typing questions and the standalone typing drill now accept
plain-text clipboard paste. The composer commits any active syllable, appends
the pasted text with NFC normalization, and retains its existing jamo editing
rules. Paste leaves other editable controls alone and cannot change an answered
question. Regression coverage checks the reported 좋아하다 answer, correct and
incorrect scoring, Unicode normalization, answer locking, handler cleanup,
backspace/retyping, and standalone drill persistence. Focused typing tests pass
8/8 and the existing composer suite passes 19/19; focused oxlint passes. Content
validation passes 16/16; `npm run build` passes TypeScript and the production
bundle. Windows visible-desktop acceptance remains required
against the resulting installer; automated component tests do not establish it.

### 2026-11-14 — Windows artifact checksum republishing

Added a manually dispatched checksum workflow that downloads the Windows artifact
from a specified build run, generates `SHA256SUMS.txt`, verifies it, and publishes
a replacement `Daneo-Windows-X64` artifact. This preserves the original installer
bytes so runtime verification can keep using the same build. The first source
run is 43585688628. Acceptance is a fresh replacement-artifact download passing
`sha256sum --check SHA256SUMS.txt` and byte comparison with the source installer.

### 2026-12-03 — Android emulator verification lane

Added a disposable-emulator runner, a dependency-free Node CDP driver, and an
`android` push workflow using android-emulator-runner (new CI action supplies the
hardware-accelerated Android test environment). The runner captures native
screenshots, logcat, APK hash and DOM evidence with bounded waits and cleanup;
AGENTS.md documents setup and custom journeys. A clearly labelled minimal Android
WebView fixture proves infrastructure until the native scaffold lands; it does not
count as Daneo feature acceptance. Shell/Node syntax, workflow YAML and fixture APK
build passed locally. CI evidence and actual Daneo first-screen acceptance remain
tracked on the Android emulator verification task.

### 2026-12-03 — Android build scaffold

Added the generated Tauri Android project and `npm run android:build` for debug
APKs covering arm64 phones and x86_64 emulators. Setup and fresh-checkout commands
are in `reference/android-build.md`. The Android target excludes the experimental
local model runtime and its dependencies, command registration and startup;
desktop registration remains unchanged. Build outputs and signing keys stay out
of git. Mobile feature acceptance and release signing remain separate work.

Local frontend gates: `npm test` passes 39 files / 438 tests; `npx tsc -b` passes.
The Linux packaging attempt reaches native compilation but this environment lacks
`gobject-2.0` and WebKitGTK development packages, so local packaging is unverified.
APK and CI evidence is recorded with the build task after verification.

### Android lane verification follow-up

Lane verification follow-up: `npm test -- --maxWorkers=2` passed 39 files / 438
tests; `npm run validate:content` passed 16 tests. The real API 35 emulator fixture
journey passed in CI run 47172591584 (8b5eb27), with native screenshot, CDP DOM
snapshot and logcat downloaded and inspected. The first SDK setup attempt exposed
an obsolete `tools` package default; setting `packages: platform-tools` fixed it.
Two Python failure-path checks also pass (reject physical devices, preserve install
failure evidence without stopping a CI-owned emulator). Daneo acceptance still
requires the scaffold APK; the fixture is not a substitute.

The scaffold has now landed; removed the temporary fixture and its automatic
fallback so the workflow requires the real Daneo APK on every subsequent run.

The first Daneo emulator launch rendered onboarding correctly (run 47173137836).
Its assertion was not verified because `innerText` includes the CSS uppercase
transformation; corrected the expected heading to the observed uppercase text.
The saved screenshot and DOM showed the app working, not a product failure.

### 2026-12-03 — Android phone layout and input

Added phone-only bottom navigation, safe-area spacing and 44px controls below
640px, wrapping each 2-beolsik row to preserve key order on a 360px portrait
screen. Added a Space tap control, kept typing displays non-editable, suppressed
the Android system-IME warning, and left editable fields/composition alone.
The Android CI journey now exercises onboarding, Learn, two learned words typed
with real taps, Review, Stats, Settings and hardware Back at 360dp. Local tests:
438/438 passed before the focused Android regression test; TypeScript passed.
Emulator evidence and screenshot review remain the completion gate.

### 2026-12-03 — Android daily practice reminders (implementation)

Added an opt-in reminder prompt after placement and a separate Settings control,
with a local time picker. An Android-only Kotlin scheduler stores seven one-shot
alarms, skips any day with a drill answer, refreshes from FSRS due dates, and
restores pending alarms on reboot or APK replacement. It uses inexact
`setAndAllowWhileIdle`, with no exact-alarm permission. Notification taps open
Today, including a cold launch. Permission denial leaves the switch off and
explains Android's notification settings. No dependency or backup schema change;
the native preference is per-device. Desktop scheduling is not enabled.
Validation: `npm test` 40 files / 445 tests passed, including seven schedule tests;
`npx tsc -b` passed. Real APK cases (delivery/tap, answer cancellation, reboot,
denial) are exercised by `scripts/android-reminders-journey.mjs` in the dedicated
Android practice reminders workflow; emulator evidence is required before closure.

The phone APK journey passed all screen, input and Back checks. Its round-end
snapshot also exposed an existing typing reset bug when the next round starts
with the same word. The composer now clears on the answered-to-ready transition;
a one-word-pool regression test proves the next Check button is disabled until a
fresh answer is typed. Focused typing suites pass 10 tests and `npx tsc -b` passes.
The final journey also asserts 100% accuracy and an empty next-round composer.

## 2026-12-03 — Android speech, storage and backup transport

- Added Android Korean TextToSpeech discovery/playback/cancellation and a visible missing-voice retry state. Desktop speech remains on speechSynthesis.
- Android backup export uses the system create-document picker and ContentResolver; completion follows the UTF-8 write, and cancellation is distinct from success. Desktop JSON schema is unchanged.
- Request persistent IndexedDB storage without treating denial or an absent API as a fatal error.
- Native emulator journey records WebView speech support, restart/reinstall retention and SAF export/cancellation. The verification gate requires real Korean playback and unchanged desktop-backup import as well as restart/reinstall retention; screenshots and logs are retained with the task evidence.
- Checks: existing `npm test` 452/452; focused speech/persistence/backup transport tests 8/8; `npx tsc -b` passed. Debug x86_64 APK built successfully. Runtime verification uses `.github/workflows/android-native.yml`.

### 2026-12-03 — Local KVM Android emulator

Installed Android Emulator 37.3.10 and `system-images;android-35;google_apis;x86_64`
revision 9 in `/opt/android-sdk`; created `daneo-qa-api35` (Pixel 2). Documented
`ANDROID_AVD_HOME` for the command-line tools' XDG AVD location and host device
access. Enabled verbose emulator logs so the local journey records its actual
CPU acceleration backend.

`emulator -accel-check` reports KVM version 12 usable. A real debug APK built
from Android source `b37c7d4` with `npm run tauri -- android build --debug --apk
--target x86_64` passed `scripts/android-journey.sh`: boot 80.274 seconds, total
journey 120 seconds, exit 0, onboarding text verified at 412×732 CSS pixels and
screenshot visually checked. The emulator log records CPU acceleration working,
KVM usable and QEMU `-enable-kvm`. `bash -n scripts/android-journey.sh` and both
`python3 tests/android/test-journey-runner.py` tests pass. Emulator and the adb
server started for this run were stopped. Next: use this local AVD for Android
feature verification alongside CI.

### 2026-12-03 — Android release signing

Added Gradle release signing from an external properties file, documented key
custody and the release build command, and added sideload/backup instructions in
`reference/android/install.txt`. Signing material remains outside git; existing
ignore rules cover keystores and properties. The release key is RSA 4096 with
25-year validity. Content validation passed 16/16 and the frontend typecheck/build
passed. Release APK signature and clean emulator onboarding evidence belong to
the Android delivery task before distribution; password storage awaits approval
of the two company secret proposals. Next: verify the built APK and attach the
APK, checksum, install instructions and emulator evidence to the Android plan.

### 2026-12-04 — Android launcher branding

Regenerated all five Android launcher densities from the desktop
`src-tauri/icons/icon.png`, added adaptive launcher resources and selected the
round icon in the manifest. The generation procedure is in
`reference/android-build.md`. Retained `app.daneo.desktop` so existing signed
sideloads update in place; a renamed ID would create a separate app and data store.
Content validation passed 16/16 and TypeScript/Vite passed. Signed APK build,
update-install verification, emulator launcher screenshot and checksum delivery
are tracked on the Android delivery task; those checks must pass before closure.

### 2026-12-04 — Android system chrome and touch polish

Reserve the native status-bar/cutout inset above the scrolling WebView and match
system icon appearance and the inset background to the resolved app theme.
Hide keyboard shortcut hints on coarse-pointer devices while preserving desktop
hints. Centre Review recovery links in their touch targets. Clarify the paired
family/home meaning and analogous grouped gap meanings so quiz options read as
meanings rather than shorthand labels. The dedicated Android polish journey
uses real taps, theme changes, scrolling and an earned review miss; runtime
screenshots and verification results are recorded with the task.

### 2026-12-04 — Android Korean speech discovery and voice help

- Keep engine initialization failures distinct from missing Korean voice data;
  select an installed Korean voice after initialization and recheck before playback.
- Preserve the first play tap while discovery is pending, with cancellation on stop.
- Use compact retry speaker icons and Android-specific voice installation help.
- Added a real-interface Android TTS journey and five focused store regressions.
- Validation: `npm test` passed 458 tests before the final cancellation regression;
  the focused audio suite then passed all five tests. Real-emulator results are
  recorded with the task evidence after APK verification.
- Cold-start emulator reproduction found Google TTS can complete its init callback
  before the Korean catalog is usable. Added a bounded five-second catalog recheck
  before resolving initial status; unavailable engines remain retryable.

Verification: committed snapshot `55997f9` passed `npm test -- --maxWorkers=1`
(43 files / 456 tests), content validation (16/16), and TypeScript/Vite build.
The exact CI APK passed the real API 35 phone journey: light/dark theme changes,
scrolled Today/Settings/Learn, quiz hints hidden and an earned-miss Review CTA
centred. The CI AppImage was exercised through onboarding and a quiz in Xvfb;
number-key and Enter hints remain visible. This host required its Wayland client
library for Mesa compatibility when launching the AppImage. Screenshots, hashes
and journey logs are attached to the task. The phone-polish journey now runs in
the Android workflow as a regression gate.
- Real API35 emulator: fresh install with Google Korean pack played the first tap
  (`init success=true` → `ko-KR available=true` → utterance start/finish). Captured
  Learn, Typing, Literal-vs-Real and Settings; compact icons replace row warnings.
  Engine-disabled run verifies Android help and the system voice-installer action.
  The journey accounts for the WebView visual viewport offset when tapping.

### Android reminder reset (2026-12-04)
- Reset all progress disables native reminders through the serialized reminder
  queue before clearing learner data. Cancellation errors leave progress intact.
- Reset also clears the native onboarding choice; stale receiver deliveries read
  current opt-in state and log when reminders are disabled.
- Settings explains hour-or-longer inexact delivery under Android restrictions.
- Focused reset/reminder tests: 13 passed; `npx tsc -b` passed. The Android reset
  journey records alarms before/after reset, Not now, and a stale receiver event.

### 2026-12-04 — Literal-vs-Real phone viewport

Browse card headings now wrap Korean/audio and romanization onto separate lines
when needed; romanization can shrink and break instead of expanding the page.
The Android viewport journey checks all three categories and an expanded card,
then taps each of the six bottom destinations from browse in light and dark.
It compares document/inner widths and navigation bounds with visualViewport,
so Android layout-viewport expansion cannot masquerade as a passing width check.
The emulator workflow runs this regression at 360px. Frontend build (including
16 content checks and TypeScript), 16 gap lookup tests, and lint pass (existing
lint warnings remain). Real APK measurements and independent QA are tracked on
BAD-584 before closure.
- Real API 35 emulator acceptance passed using the CI APK for `50fe683`:
  7 active alarms before reset, 0 after reset, 0 after Not now, 0 after a stale
  broadcast; receiver logged reminders disabled and no notification appeared.
  Android retains cancelled-alarm history in dumpsys, so the journey checks
  standalone active tag lines and preserves complete raw dumps for review.

### 2026-12-04 — Android replacement APK notification branding

- Replace the system bell with a white-on-transparent 단 vector for reminder
  status icons. Expanded reminders reuse the full-colour launcher tile and jade
  accent. The release keeps the existing application ID and signing key so the
  phone-QA replacement can update installed copies without resetting progress.
- Verification: release APK build, matching-certificate check, emulator upgrade
  with retained learner data, and notification shade/status-bar inspection are
  recorded with the replacement artifact on BAD-583 and BAD-569.
### 2026-12-04 — Lesson engine and first playable lesson screen

Added deterministic, authored-order lesson splitting (37 words → 6 lessons;
46 → 8), a shared Meet/Recognise/Recall/Build/Use-it/Mix-in sequence, and
retry-until-correct practice. Sentence steps use the existing known-word gate;
missing eligible sentences or prior review words do not introduce unknown
content. Both Build slots use the existing typing question until tile spelling
lands. Module pages now link to the minimal lesson player. Lesson attempts
resume from local storage; answers, review scheduling and first-try XP commit
atomically. Completion stores learned words, early review for shaky words,
stars and finish bonuses. Passing a module test awards 50 XP. Backup/restore
and reset include the new tables. Focused engine/persistence, reset, module-gate
and backup tests passed 32/32; the screen journey passed 1/1 (miss, reload,
typing, completion); content validation passed 16/16. Real Linux and Android
app verification and commit CI remain outstanding. Android currently lives on
a separate branch; its integration path needs a recorded decision.

### 2026-12-04 — Lessons Android integration

Merged the shared lesson engine into the Android line, retaining persistent
storage and the platform-specific app shell. TypeScript passed; the full suite
passed 45 files / 468 tests. APK lesson acceptance is recorded with the task.

### 2026-12-04 — lesson journey CI synchronization

Linux and Android built-app lesson acceptance passed with seven learned words,
two stars and 140 XP persisted (evidence on BAD-589). A subsequent Android CI
retry exposed a test timing race: the lesson journey assumed IndexedDB and React
updates completed within 20 ms. The journey now waits for navigation to settle
and for answers to persist before reloading. Product code is unchanged.

### 2026-12-04 — Lesson exercise variety

Lessons now include five-pair matching, syllable tiles with distractors, conditional
letter contrasts from the confusables data, and both Myeongjo and handwriting
recognition prompts. Matching rejects wrong pairs without consuming them; a round
with a miss returns at the end. Tile spelling supports repeated syllables,
removal, keyboard selection and answer locking. Existing typing/paste, listening,
role-label sentence gating and retry persistence remain shared across platforms.
Backup parsing preserves the new step fields. Pair rounds log practice for each
word. Focused exercise and lesson tests, local typecheck, delivered-commit CI and
real Linux/Android lesson acceptance are the verification gates for this slice.

### 2026-12-04 — Module lesson path and existing-learner migration

Lessons is the default module section, with sequential start links, completion stars,
a six-question test-me option, and the module checkpoint at the end. Guide retains
module notes; Word list is read-only. Database v4 grants one star for fully learned
lessons without changing learned words or review cards. Checkpoint passes retain
the existing +50 XP award. Focused tests cover upgrade preservation, pass/fail
checks, path gating and the rendered check flow. Real Linux/Android verification
and CI results are tracked with the implementation task before closure.

### 2026-12-04 — Android lesson evidence capture

- Wait for WebView font/frame painting and a visible vocabulary row before native screenshots; DOM insertion alone could capture a blank Word list.
- `node --check scripts/android-lesson-path-journey.mjs`, `npx tsc -b`, and `git diff --check` pass. Real emulator capture verification remains in CI.

## 2026-12-04 — Lesson rewards and daily goal

Added Today continuation and the local-day XP ring, a saved daily-goal choice, header XP, reduced-motion-aware finish celebration, and hard replay of every lesson word. Unavailable speech falls back to typing, not a reading-choice question. Replay completion preserves the highest stars and records an idempotent XP bonus. Lesson finishes join study-day activity. Focused persistence and shared-screen checks cover replay, duplicate completion, backup round-trip and count-up. Real Linux and Android journeys earned 140 XP/two stars and then 180 XP/three stars, and confirmed Today advances to Lesson 2. Linux WebKit exposed a low-contrast native goal picker; replaced it with themed 48px buttons. Final build acceptance and CI are recorded on the implementation task. No dependencies added.

### 2026-12-05 — Synthetic legacy lesson backup fixture

Added `tests/fixtures/legacy-module-1-lesson-1.json`, its deterministic generator
and import instructions. The fixture has seven old checklist words and seven FSRS
review cards, with no lesson or XP records. Generation validates the app's backup
format; content validation passes 16/16. Real-app import acceptance is tracked on
BAD-596: database-upgrade migration and backup-import migration are distinct paths.

### 2026-12-05 — Legacy backup lesson migration

Backup restore now runs the same transactional completion migration as database
v4 upgrades. Fully learned lessons receive one star only when no progress exists;
existing stars, attempts, XP, learned words and review history remain intact.
Backup validation accepts zero attempts for migrated completion. The unchanged
legacy fixture, partial lessons, preservation and migrated export/import round-trip
are covered by focused tests (16/16 passed). Content validation passed 16/16.
Delivered-build Linux import evidence and CI are required before acceptance.

### 2026-12-05 — Merge Android fixes with lessons

Merged the Android branch into main while preserving transactional legacy backup
lesson migration. Android uses only the app-native speech plugin, including voice
catalog refresh and installer help; the duplicate speech crate is removed. Kept
the desktop speech/cancellation and missing-Korean-voice regression tests from
main. Local checks pass: 481 tests, 16 content checks, and TypeScript build.
Signed APK and emulator smoke evidence are recorded with the delivery task.

### 2026-12-14 — Clearer Korean speech: voice picker and slow replay (BAD-843)

Owner found short words hard to hear (the final ㄹ of 일). Recorded the real app
on the API 35 emulator: Google's voice does not clip 일 (smooth 240 ms decay); it
barely sounds the ㄹ, and every Google voice and an offline MeloTTS voice made 일
hard for Whisper large-v3. So no bundled clips: no tested voice was clearly better.
Settings now lists every installed Korean voice (Android and desktop). Android
ranks them offline first, then by quality, and hides the `ko-KR-language` alias.
A picked voice that fails falls back to the best installed one. Tapping a play
button again within 8 s replays at 0.65x the speech rate. `koreanVoice` is
optional in settings and backups, so stored progress loads unchanged.

### 2026-12-14 — The reordered opening: authored lessons, phrases, N1/N2 (BAD-845)

Built CURRICULUM §2a. `modules.json` takes an optional `lessons` list
(`{title, wordIds, phraseIds?, sentenceIds?, kind?}`); `splitLessons` uses it
and keeps positional slices elsewhere, ids unchanged. New `phrases.json` (63
phrases, 2–3 blocks): word lessons end with a phrase card and a build-it step
(put the blocks in order, one extra block). "Put it together" lessons teach no
words and build then label their sentences; in authored modules the word-order
step lives only there. M1 is 1.1–1.9; new N1 (Sino, money) and N2 (native,
counters, clock) follow it, labelled "Numbers 1/2" so Module 2 keeps its
number; M2 is 2.1–2.5; 나, 고마워요, 안녕, 엄마, 아빠, 미안해요 moved to M19
(`registerOf` tags); `s4_dad_cooks` is 아버지가 요리하세요. Validator: lesson
cohesion (error for authored modules; positional debt measured: 936 of 936),
phrase shape and word order, register pairs before M19. Dexie v5 recomputes
lesson progress for m1, n1, n2, m2, m4, m5, m9, m19 from known words, closes
open runs on changed lessons, and touches no word, card, drill, XP or test;
backups without `curriculum: 5` get the same recompute on restore.


### 2026-12-14 — Ring 1 regrouped into authored lessons (BAD-846)

M3–M30 now list authored `lessons` under CURRICULUM §2a, so every Ring 1
module passes the cohesion rule as an error: 276 lessons (193 word lessons of
4–6 words, 83 "Put it together" lessons placing each module sentence once)
and 795 new phrases. Themes and glue are unchanged; only grouping and order
inside each module moved, and each module's `wordIds` follows its lessons.
M4's 반말 sentence `s4_banmal_go` (지금 가) moved to M19 with the other casual
forms, and its practice line left `module-4.md`. Dexie v6 reuses the v5
recompute (`src/db/migrateCurriculum.ts`) against the positional slices kept
in `src/db/curriculumV6Legacy.json`; a v4 profile is recomputed once against
its pre-v5 layout, and backups carry `curriculum: 6`. Test of record:
`tests/curriculum-v6-migration.test.ts` (a v5 profile five old lessons into
M3). Rings 2–3 stay positional: the validator reports 766 of 766 positional
lessons not yet buildable. Positional-lesson tests now use Ring 2 (m31).
House romanization exceptions added for 맛없어요 and 칫솔을.

### 2026-12-14 — M31 lists its particle 마다 (BAD-863)

`w_p_mada` (마다) had `moduleId: "m31"` but sat in no module's `wordIds`, so
no lesson taught it. Ring 2 particles are listed like other words (M41 처럼,
M43 나/이나/씩, M47 께서/만큼, M54 대로); M31 now lists 마다 at the end of
lesson 2, the one slot that leaves M31's other six lessons unchanged.
`validate:content` now errors on a word its module does not list
(`orphan-word`; Ring 1 particles stay exempt, per CURRICULUM §4) and on a word
listed in a module other than its `moduleId` (`word-module-mismatch`).
Dexie v7 reuses the recompute against `src/db/curriculumV7Legacy.json`:
M31 lesson 2 reopens for a learner who finished it and meets only 마다;
words, cards, XP and the other lessons are kept. Backups carry
`curriculum: 7`. Test of record: `tests/curriculum-v7-migration.test.ts`.

### 2026-12-15 — Android 0.1.2 upgrade build (BAD-866)

The five version manifests advance together to 0.1.2 (Android code 1002).
The upgrade journeys accept `SEED_FILE` for an owner-like QA backup imported
through Settings on 0.1.1. The after journey compares stored words, cards,
drill history and XP row for row, and checks migrated lesson completion
against the new authored groups. Phone release signing and the emulator
upgrade evidence are recorded on BAD-866; release publication is separate.
