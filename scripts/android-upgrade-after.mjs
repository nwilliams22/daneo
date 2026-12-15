// Upgrade check, step 2 (BAD-849): the new build installed over step 1 with
// ANDROID_KEEP_DATA=1. P1_STATE = step 1's p1-state.json; NEW_REPO = this checkout.
// Checks: stored progress unchanged, no onboarding, US/UK setting present and
// working, and a new lesson plays end to end through the real lesson screen.
import { writeFile, readFile } from 'node:fs/promises';
import path from 'node:path';
import { helpers, words as loadWords } from './android-upgrade-common.mjs';

const CHO=['ㄱ','ㄲ','ㄴ','ㄷ','ㄸ','ㄹ','ㅁ','ㅂ','ㅃ','ㅅ','ㅆ','ㅇ','ㅈ','ㅉ','ㅊ','ㅋ','ㅌ','ㅍ','ㅎ'];
const JUNG=['ㅏ','ㅐ','ㅑ','ㅒ','ㅓ','ㅔ','ㅕ','ㅖ','ㅗ','ㅘ','ㅙ','ㅚ','ㅛ','ㅜ','ㅝ','ㅞ','ㅟ','ㅠ','ㅡ','ㅢ','ㅣ'];
const JONG=['','ㄱ','ㄲ','ㄳ','ㄴ','ㄵ','ㄶ','ㄷ','ㄹ','ㄺ','ㄻ','ㄼ','ㄽ','ㄾ','ㄿ','ㅀ','ㅁ','ㅂ','ㅄ','ㅅ','ㅆ','ㅇ','ㅈ','ㅊ','ㅋ','ㅌ','ㅍ','ㅎ'];
const SPLIT={ㄳ:'ㄱㅅ',ㄵ:'ㄴㅈ',ㄶ:'ㄴㅎ',ㄺ:'ㄹㄱ',ㄻ:'ㄹㅁ',ㄼ:'ㄹㅂ',ㄽ:'ㄹㅅ',ㄾ:'ㄹㅌ',ㄿ:'ㄹㅍ',ㅀ:'ㄹㅎ',ㅄ:'ㅂㅅ',ㅘ:'ㅗㅏ',ㅙ:'ㅗㅐ',ㅚ:'ㅗㅣ',ㅝ:'ㅜㅓ',ㅞ:'ㅜㅔ',ㅟ:'ㅜㅣ',ㅢ:'ㅡㅣ'};
const tileJamo=ko=>[...ko.normalize('NFC')].flatMap(ch=>{const o=ch.charCodeAt(0)-0xac00;if(o<0||o>11171)return[];const f=JONG[o%28];return[CHO[Math.floor(o/588)],JUNG[Math.floor((o%588)/28)],...(f?[...(SPLIT[f]??f)]:[])];});
const keyJamo=ko=>[...ko.normalize('NFC')].flatMap(ch=>ch===' '?[' ']:tileJamo(ch).flatMap(j=>JUNG.includes(j)&&SPLIT[j]?[...SPLIT[j]]:[j]));
const SHIFTED={ㄲ:1,ㄸ:1,ㅃ:1,ㅆ:1,ㅉ:1,ㅒ:1,ㅖ:1};

export default async function (client) {
  if (process.env.SEED_FILE) {
    const { afterSeeded } = await import('./android-upgrade-seeded.mjs');
    return afterSeeded(client);
  }
  const { evaluate, output } = client;
  const h = helpers(client);
  const before = JSON.parse(await readFile(process.env.P1_STATE, 'utf8')).counts;
  const repo = process.env.NEW_REPO;
  const words = await loadWords(repo);
  const confusables = JSON.parse(await readFile(path.join(repo, 'src/content/confusables.json'), 'utf8'));
  const byId = new Map(words.map(w => [w.id, w]));
  const exact = (scope, t) => `[...document.querySelectorAll(${JSON.stringify(scope + ' button')})].find(e=>!e.disabled&&e.textContent.trim()===${JSON.stringify(t)})`;
  const report = {};

  await h.until(`!!document.querySelector('.phone-nav')`, 'app shell (no onboarding)');
  report.firstScreenIsOnboarding = await evaluate(`document.body.innerText.includes("I'm brand new")`);
  await h.shot('p2-first-screen');
  const after = await h.counts();
  report.countsBefore = before; report.countsAfterUpgrade = after;
  const same = k => JSON.stringify(before[k]) === JSON.stringify(after[k]);
  report.progressKept = ['knownWords', 'srsCards', 'lessonProgress', 'xpEvents', 'drillResults', 'moduleTests'].every(same) && before.xpTotal === after.xpTotal;

  await h.tap(h.nav('/learn'));
  await h.tap(`document.querySelector('a[href="#/learn/m1"]')`);
  await h.until(`document.body.innerText.includes('Done')`, 'lesson 1 still Done');
  await h.shot('p2-module-m1-after-upgrade');
  await h.tap(h.nav('/dashboard')); await h.pause(1200); await h.shot('p2-stats-after-upgrade');

  // US/UK setting.
  await h.tap(h.nav('/settings'));
  await h.until(`!!document.querySelector('[aria-label="English spelling"]')`, 'English spelling setting');
  const group = `document.querySelector('[aria-label="English spelling"]')`;
  report.englishOptions = await evaluate(`[...${group}.querySelectorAll('button')].map(b=>b.textContent.trim())`);
  await h.tap(`[...${group}.querySelectorAll('button')].find(b=>/UK/.test(b.textContent))`);
  await h.pause(600);
  report.ukHint = await evaluate(`${group}.closest('section, li, div.rounded-panel, div')?.parentElement?.innerText ?? ''`);
  report.ukShowsPractiseColour = await evaluate(`document.body.innerText.includes('UK (practise, colour)') && document.body.innerText.includes('US (practice, color)')`);
  await evaluate(`${group}.scrollIntoView({block:'center'})`);
  await h.shot('p2-settings-uk');
  await h.tap(`[...${group}.querySelectorAll('button')].find(b=>/US/.test(b.textContent))`);
  await h.pause(600);
  await evaluate(`${group}.scrollIntoView({block:'center'})`);
  await h.shot('p2-settings-us');

  // Play lesson 2 through the real lesson screen; the run row is the answer oracle.
  const readRun = () => evaluate(`new Promise((ok,no)=>{const r=indexedDB.open('daneo');r.onerror=()=>no(String(r.error));r.onsuccess=()=>{const q=r.result.transaction('lessonRuns').objectStore('lessonRuns').getAll();q.onsuccess=()=>{r.result.close();ok(q.result.filter(x=>x.finishedAt===undefined)[0]??null)};q.onerror=()=>no(String(q.error))}})`);
  await h.tap(h.nav('/learn'));
  await h.tap(`document.querySelector('a[href="#/learn/m1"]')`);
  await h.tap(`document.querySelector('a[href="#/learn/m1/lessons/2"]')`);
  await h.tap(h.button('Start or resume'));
  await h.until(`document.body.innerText.includes(' XP')`, 'lesson started');
  const log = [];
  for (let guard = 0; guard < 80; guard++) {
    const run = await readRun(); if (!run) break;
    const step = run.steps[run.cursor]; const w = byId.get(step.itemId);
    const n = String(run.cursor + 1).padStart(2, '0');
    await h.pause(300);
    log.push({ n: run.cursor + 1, of: run.steps.length, kind: step.kind, word: w?.ko });
    if (guard < 3 || step.kind !== 'meet') await h.shot(`p2-lesson2-${n}-${step.kind}`);
    if (step.kind === 'meet') {
      await h.tap(`[...document.querySelectorAll('button')].find(e=>!e.disabled&&/^(Next word|Start practice|Practi[sc]e )/.test(e.textContent.trim()))`);
      await h.until(`new Promise(r=>{const q=indexedDB.open('daneo');q.onsuccess=()=>{const t=q.result.transaction('lessonRuns').objectStore('lessonRuns').getAll();t.onsuccess=()=>{q.result.close();const x=t.result.filter(x=>x.finishedAt===undefined)[0];r(!x||x.cursor!==${run.cursor})}}})`, 'meet advanced', 30);
      continue;
    }
    if (step.kind === 'pairs') { for (const id of step.optionIds) { const p = byId.get(id); await h.tap(exact('section[aria-label="Match pairs"]', p.ko)); await h.tap(exact('section[aria-label="Match pairs"]', p.en)); } }
    else if (step.kind === 'tiles') { for (const c of w.ko.normalize('NFC')) await h.tap(exact('[aria-label="Available tiles"]', c === ' ' ? 'Space' : c)); await h.tap(h.button('Check')); }
    else if (step.kind === 'jamo') { for (const j of tileJamo(w.ko)) await h.tap(exact('[aria-label="Available letters"]', j)); await h.tap(h.button('Check')); }
    else if (step.kind === 'typing') {
      for (const j of keyJamo(w.ko)) { if (j === ' ') { await h.tap(`document.querySelector('[aria-label="Space"]')`); continue; } if (SHIFTED[j]) await h.tap(`document.querySelector('[aria-label="Shift"]')`); await h.tap(exact('[aria-label="Korean keyboard"]', j)); }
      await h.tap(h.button('Check'));
    } else if (['meaning', 'listenMeaning', 'pick', 'listenPick', 'confusable'].includes(step.kind)) {
      const answer = step.kind === 'confusable' ? confusables.find(c => c.id === step.glyphId).r : (step.kind === 'pick' || step.kind === 'listenPick') ? w.ko : w.en;
      await h.tap(`[...document.querySelectorAll('.grid button')].find(e=>!e.disabled&&e.textContent.trim().endsWith(${JSON.stringify(answer)}))`);
    } else throw Error('Unhandled step kind ' + step.kind);
    const r2 = await readRun();
    log.at(-1).recordedCorrect = r2 ? r2.answers.at(-1)?.correct : 'finished';
    await h.tap(`[...document.querySelectorAll('button')].find(e=>!e.disabled&&e.getBoundingClientRect().width>0&&/^(Continue|Next)/.test(e.textContent.trim()))`);
  }
  await h.until(`!!document.querySelector('[aria-label$="XP earned"]')`, 'lesson reward');
  await h.shot('p2-lesson2-reward');
  report.lesson2Steps = log;
  report.lesson2AllCorrect = log.filter(e => e.kind !== 'meet').every(e => e.recordedCorrect !== false);
  report.countsAfterLesson2 = await h.counts();
  report.lesson2Recorded = report.countsAfterLesson2.lessonProgress.keys.some(k => k.startsWith('m1:') && !before.lessonProgress.keys.includes(k));
  await writeFile(path.join(output, 'p2-report.json'), JSON.stringify(report, null, 2));
  const fails = [];
  if (report.firstScreenIsOnboarding) fails.push('onboarding shown after upgrade');
  if (!report.progressKept) fails.push('progress changed by upgrade');
  if (!report.ukShowsPractiseColour) fails.push('UK/US hint wrong');
  if (!report.lesson2Recorded) fails.push('lesson 2 not recorded');
  if (fails.length) throw Error(fails.join('; '));
}
