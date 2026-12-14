import { execFileSync } from 'node:child_process';
import { writeFile, readFile } from 'node:fs/promises';
import path from 'node:path';

export const STORES = ['knownWords', 'drillResults', 'srsCards', 'moduleTests', 'lessonRuns', 'lessonProgress', 'xpEvents', 'savedTranslations'];

export function helpers({ send, evaluate, output }) {
  const pause = (ms = 400) => new Promise(r => setTimeout(r, ms));
  const button = t => `[...document.querySelectorAll('button')].find(e=>!e.disabled&&e.getBoundingClientRect().width>0&&e.textContent.trim().startsWith(${JSON.stringify(t)}))`;
  async function until(expression, label, tries = 60) {
    for (let i = 0; i < tries; i++) { try { if (await evaluate(expression)) return; } catch {} await pause(); }
    throw Error('Timed out: ' + (label || expression));
  }
  async function tap(s) {
    await until(`!!(${s})`, 'control ' + s, 40);
    const p = await evaluate(`(async()=>{const e=${s};e.scrollIntoView({block:'center',behavior:'instant'});await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));const b=e.getBoundingClientRect();return {x:b.x+b.width/2-(visualViewport?.offsetLeft||0),y:b.y+b.height/2-(visualViewport?.offsetTop||0)};})()`);
    await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [p] });
    await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await pause();
  }
  async function shot(name) {
    await evaluate(`document.fonts.ready.then(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))).then(()=>true)`);
    await pause(500);
    await writeFile(path.join(output, name + '.png'), execFileSync('adb', ['-s', process.env.ANDROID_SERIAL, 'exec-out', 'screencap', '-p'], { maxBuffer: 32 << 20 }));
    await writeFile(path.join(output, name + '.txt'), await evaluate('document.body.innerText'));
  }
  // Read-only observation of the learner's stored progress (never written).
  const counts = () => evaluate(`new Promise((ok,no)=>{const r=indexedDB.open('daneo');r.onerror=()=>no(String(r.error));r.onsuccess=()=>{const d=r.result;const names=${JSON.stringify(STORES)}.filter(n=>d.objectStoreNames.contains(n));const t=d.transaction(names);const out={dbVersion:d.version};let left=names.length;for(const n of names){const q=t.objectStore(n).getAll();q.onsuccess=()=>{const rows=q.result;out[n]={count:rows.length,keys:n==='knownWords'?rows.map(x=>x.wordId).sort():n==='lessonProgress'?rows.map(x=>x.lessonId+':'+x.stars).sort():undefined};if(n==='xpEvents')out.xpTotal=rows.reduce((s,x)=>s+(x.xp??x.amount??0),0);if(!--left){d.close();ok(out)}}}}})`);
  const nav = route => `document.querySelector('.phone-nav a[href="#${route}"]') ?? [...document.querySelectorAll('a[href="#${route}"]')].find(e=>e.getBoundingClientRect().width>0)`;
  return { pause, button, until, tap, shot, counts, nav };
}

export async function words(repo) {
  return JSON.parse(await readFile(path.join(repo, 'src/content/words.json'), 'utf8'));
}
