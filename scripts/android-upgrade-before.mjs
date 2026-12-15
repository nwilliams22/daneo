// Upgrade check, step 1 (BAD-849), on the build the learner has now: earn
// progress through the real UI (no seeding). PREV_REPO = a checkout or
// `git archive <old> src/content` of that build, for the answer key.
import { writeFile } from 'node:fs/promises';
import path from 'node:path';
import { helpers, words as loadWords } from './android-upgrade-common.mjs';

export default async function (client) {
  if (process.env.SEED_FILE) {
    const { beforeSeeded } = await import('./android-upgrade-seeded.mjs');
    return beforeSeeded(client);
  }
  const { evaluate, output } = client;
  const h = helpers(client);
  const words = await loadWords(process.env.PREV_REPO);
  await h.tap(h.button("I'm brand new"));
  for (let n = 0; n < 20; n++) { if (await evaluate("!!document.querySelector('.phone-nav')")) break; if (await evaluate(`!!(${h.button('Not now')})`)) await h.tap(h.button('Not now')); await h.pause(); }
  await h.tap(h.nav('/learn'));
  await h.tap(`document.querySelector('a[href="#/learn/m1"]')`);
  // Lesson 1 through its real six-question check (answers from the word list).
  await h.tap(h.button('I know these — test me'));
  for (let i = 0; i < 6; i++) {
    await h.until(`!!document.querySelector('fieldset .text-center > div')`, 'check question');
    const prompt = await evaluate(`document.querySelector('fieldset .text-center > div').textContent`);
    const word = words.find(w => i % 2 ? w.en === prompt : w.ko === prompt);
    if (!word) throw new Error(`Unknown prompt: ${prompt}`);
    const answer = i % 2 ? word.ko : word.en;
    await h.tap(`[...document.querySelectorAll('fieldset .grid button')].find(e=>e.textContent.endsWith(${JSON.stringify(answer)}))`);
    await h.tap(h.button('Next'));
  }
  if (!await evaluate(`document.body.innerText.includes('Lesson complete ★')`)) throw new Error('Lesson 1 check did not pass');
  await h.shot('p1-lesson1-check-passed');
  await h.tap(h.button('Back to lessons'));
  await h.until(`document.body.innerText.includes('Done')`, 'lesson 1 Done');
  await h.shot('p1-module-m1');
  await h.tap(h.nav('/dashboard'));
  await h.pause(1200);
  await h.shot('p1-stats');
  const c = await h.counts();
  const settingsHasEnglish = await (async () => { await h.tap(h.nav('/settings')); await h.pause(800); return evaluate(`!!document.querySelector('[aria-label="English spelling"]')`); })();
  await h.shot('p1-settings');
  const state = { app: 'previous', counts: c, settingsHasEnglishSpelling: settingsHasEnglish };
  await writeFile(path.join(output, 'p1-state.json'), JSON.stringify(state, null, 2));
  if (!c.knownWords?.count || !c.lessonProgress?.count) throw new Error('No progress recorded: ' + JSON.stringify(c));
}
