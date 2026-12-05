import { execFileSync } from 'node:child_process';
import { writeFile } from 'node:fs/promises';
import path from 'node:path';

// Exercise shipped content through real taps; never seed progress or click via JS.
export default async function ({ send, evaluate, output }) {
  const pause = () => new Promise(resolve => setTimeout(resolve, 500));
  const report = [];
  const button = text => `[...document.querySelectorAll('button')].find(e=>e.textContent.trim()===${JSON.stringify(text)})`;
  const nav = route => `document.querySelector('.phone-nav a[href="#${route}"]')`;
  async function tap(selector, leftEdge = false) {
    const point = await evaluate(`(async()=>{const e=${selector};if(!e)throw Error('Missing control: '+${JSON.stringify(selector)});e.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'});await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));const b=e.getBoundingClientRect();const v=visualViewport;const p={x:b.x+(${leftEdge}?16:b.width/2),y:b.y+b.height/2};if(p.x<0||p.x>v.width||p.y<0||p.y>v.height)throw Error('Tap outside visual viewport: '+JSON.stringify({p,width:v.width,height:v.height}));return p})()`);
    await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [point] });
    await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await pause();
  }
  async function capture(name) {
    await evaluate('document.fonts.ready.then(()=>true)');
    const state = await evaluate(`({route:location.hash,dark:document.documentElement.classList.contains('dark'),innerWidth,documentWidth:document.documentElement.scrollWidth,viewport:visualViewport.width,nav:[...document.querySelectorAll('.phone-nav a')].map(e=>{const r=e.getBoundingClientRect();return {text:e.textContent,left:r.left,right:r.right}}),overflow:[...document.querySelectorAll('main *')].filter(e=>e.getBoundingClientRect().right>visualViewport.width+1).slice(0,12).map(e=>({tag:e.tagName,text:e.textContent.slice(0,160),width:e.getBoundingClientRect().width}))})`);
    report.push({ name, ...state });
    await writeFile(path.join(output, 'gap-viewport.json'), JSON.stringify(report, null, 2));
    await writeFile(path.join(output, `${name}.png`), execFileSync('adb', ['-s', process.env.ANDROID_SERIAL, 'exec-out', 'screencap', '-p']));
    if (state.documentWidth > state.viewport + 1 || state.innerWidth > state.viewport + 1 || state.nav.length !== 6 || state.nav.some(n => n.left < -1 || n.right > state.viewport + 1)) {
      throw Error(`${name}: horizontal overflow: ${JSON.stringify(state)}`);
    }
  }
  await tap(`[...document.querySelectorAll('button')].find(e=>e.textContent.includes("I'm brand new"))`);
  for (let i = 0; i < 30; i++) {
    if (await evaluate("!!document.querySelector('.phone-nav')")) break;
    if (await evaluate("[...document.querySelectorAll('button')].some(e=>e.textContent.includes('Not now'))")) await tap("[...document.querySelectorAll('button')].find(e=>e.textContent.includes('Not now'))");
    await pause();
  }
  for (const theme of ['Light', 'Dark']) {
    await tap(nav('/settings'));
    await tap(button(theme));
    await tap(nav('/drill'));
    await tap(`document.querySelector('a[href="#/drill/gap/browse"]')`);
    for (const category of ['Grammar mismatches', 'Literal vs. actual', 'Untranslatables']) {
      await tap(button(category));
      await capture(`${theme.toLowerCase()}-${category.replaceAll(/[^a-zA-Z]+/g, '-').toLowerCase()}`);
    }
    // Return to the reported category and expand its longest first-screen card.
    await tap(button('Grammar mismatches'));
    await tap(`[...document.querySelectorAll('main button')].find(e=>e.textContent.includes('우리 엄마 / 우리 집'))`, true);
    if (!await evaluate(`!![...document.querySelectorAll('main button')].find(e=>e.textContent.includes('우리 엄마 / 우리 집'))?.querySelector('.line-through')`)) throw Error('Browse card did not expand');
    await capture(`${theme.toLowerCase()}-browse-expanded`);
    for (const route of ['/settings', '/today', '/learn', '/drill', '/review', '/dashboard']) {
      await tap(nav(route));
      if (!await evaluate(`location.hash===${JSON.stringify('#' + route)}`)) throw Error(`Navigation failed: ${route}`);
      await capture(`${theme.toLowerCase()}-to-${route.slice(1)}`);
      await tap(nav('/drill'));
      await tap(`document.querySelector('a[href="#/drill/gap/browse"]')`);
    }
  }
  console.log('Gap viewport passed: three categories, expanded card, six real navigation taps from browse, light and dark');
}
