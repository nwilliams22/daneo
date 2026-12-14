import { execFileSync } from 'node:child_process';
import { writeFile } from 'node:fs/promises';
import path from 'node:path';

// Real taps and scroll gestures in a disposable APK install. No seeded progress.
export default async function ({ send, evaluate, output }) {
  const adb = (...args) => execFileSync('adb', ['-s', process.env.ANDROID_SERIAL, ...args], { timeout: 30000, maxBuffer: 16 * 1024 * 1024 });
  const pause = () => new Promise(resolve => setTimeout(resolve, 500));
  const report = [];
  const button = text => `[...document.querySelectorAll('button')].find(e=>e.textContent.trim()===${JSON.stringify(text)})`;
  const nav = route => `document.querySelector('.phone-nav a[href="#${route}"]')`;
  async function tap(selector) {
    const point = await evaluate(`(async()=>{const e=${selector};if(!e)throw Error('Missing '+${JSON.stringify(selector)});e.scrollIntoView({block:'center',behavior:'instant'});await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));const b=e.getBoundingClientRect();return {x:b.x+b.width/2,y:b.y+b.height/2}})()`);
    await send('Input.dispatchTouchEvent', {type:'touchStart',touchPoints:[point]});
    await send('Input.dispatchTouchEvent', {type:'touchEnd',touchPoints:[]});
    await pause();
  }
  async function capture(name) {
    await evaluate('document.fonts.ready.then(()=>true)');
    const state = await evaluate(`({route:location.hash,dark:document.documentElement.classList.contains('dark'),scrollY,coarse:matchMedia('(pointer:coarse)').matches,text:document.body.innerText,visibleHints:[...document.querySelectorAll('.keyboard-hint')].filter(e=>getComputedStyle(e).display!=='none').map(e=>e.textContent)})`);
    if (!state.coarse || state.visibleHints.length) throw Error('Desktop hints visible on touch');
    report.push({name,...state});
    await writeFile(path.join(output, `${name}.png`), adb('exec-out','screencap','-p'));
    await writeFile(path.join(output, `${name}-window.txt`), adb('shell','dumpsys','window'));
    await writeFile(path.join(output, 'polish-journey.json'),JSON.stringify(report,null,2));
  }
  await tap(`[...document.querySelectorAll('button')].find(e=>e.textContent.includes("I'm brand new"))`);
  for(let i=0;i<30;i++) {
    if(await evaluate("!!document.querySelector('.phone-nav')"))break;
    if(await evaluate("[...document.querySelectorAll('button')].some(e=>e.textContent.includes('Not now'))")) await tap("[...document.querySelectorAll('button')].find(e=>e.textContent.includes('Not now'))");
    await pause();
  }
  // Create a real missed answer so Review renders its recovery CTA.
  await tap(nav('/drill'));
  await tap(`document.querySelector('a[href="#/drill/confusables/quiz"]')`);
  for(let i=0;i<12;i++) {
    await tap(`document.querySelector('main .grid.grid-cols-2 > button')`);
    if(await evaluate("[...document.querySelectorAll('button')].some(e=>e.textContent.trim().startsWith('Next'))"))break;
    await pause();
  }
  for(const theme of ['Light','Dark']) {
    await tap(nav('/settings')); await tap(button(theme));
    for(const route of ['/today','/settings','/learn']) {
      await tap(nav(route));
      const size = await evaluate('({w:innerWidth,h:innerHeight})');
      await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:size.w/2,y:size.h*.75}]});
      for(let i=1;i<=8;i++) {
        await send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:size.w/2,y:size.h*(.75-i*.06)}]});
        await new Promise(r=>setTimeout(r,25));
      }
      await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]}); await pause();
      await capture(`${theme.toLowerCase()}-${route.slice(1)}-scrolled`);
    }
    await tap(nav('/review'));
    const cta = `[...document.querySelectorAll('a')].find(e=>e.textContent.trim()==='Practise these')`;
    if(!await evaluate(`!!(${cta})`)) throw Error('No real miss recorded');
    const alignment = await evaluate(`(()=>{const e=${cta};const s=getComputedStyle(e);return {display:s.display,align:s.alignItems,height:e.getBoundingClientRect().height}})()`);
    if(alignment.display!=='flex' && alignment.display!=='inline-flex' || alignment.align!=='center')throw Error('Review CTA not centred');
    await capture(`${theme.toLowerCase()}-review`);
    await tap(cta); await capture(`${theme.toLowerCase()}-quiz`);
  }
  await tap(nav('/drill'));
  await tap(`document.querySelector('a[href="#/drill/gap/browse"]')`);
  await tap(`[...document.querySelectorAll('button')].find(e=>e.textContent.includes('우리 엄마 / 우리 집'))`);
  if (!await evaluate(`document.body.innerText.includes('My own family or home, referred to as ‘ours’.')`)) throw Error('Revised gap meaning absent');
  await capture('gap-family-meaning');
  console.log('Phone polish passed: live theme changes, scrolled pages, hidden hints, real missed-answer Review CTA');
}
