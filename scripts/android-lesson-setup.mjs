import { readFile } from 'node:fs/promises';

// Learn through the real six-question check; never seed database progress.
export async function learnFirstLesson({ tap, evaluate }) {
  const words = JSON.parse(await readFile(new URL('../src/content/words.json', import.meta.url), 'utf8'));
  const button = text => `[...document.querySelectorAll('button')].find(e=>e.textContent.trim().startsWith(${JSON.stringify(text)}))`;
  await tap(button('I know these — test me'));
  for (let i = 0; i < 6; i++) {
    const prompt = await evaluate(`document.querySelector('fieldset .text-center > div').textContent`);
    const word = words.find(w => i % 2 ? w.en === prompt : w.ko === prompt);
    if (!word) throw new Error(`Unknown lesson prompt: ${prompt}`);
    const answer = i % 2 ? word.ko : word.en;
    await tap(`[...document.querySelectorAll('fieldset .grid button')].find(e=>e.textContent.endsWith(${JSON.stringify(answer)}))`);
    await tap(button('Next'));
  }
  if (!await evaluate(`document.body.innerText.includes('Lesson complete ★')`)) throw new Error('Lesson check did not pass');
  await tap(button('Back to lessons'));
}
