import { learnFirstLesson } from "./android-lesson-setup.mjs";
import { assertButtonLinksCentred } from "./button-centring.mjs";
import { execFileSync } from 'node:child_process';
import { writeFile } from 'node:fs/promises';
import path from 'node:path';

// All progress is earned through visible controls on a disposable installation.
export default async function ({ send, evaluate, output }) {
  const adb = (...args) => execFileSync('adb', ['-s', process.env.ANDROID_SERIAL, ...args], { timeout: 30000, maxBuffer: 16 * 1024 * 1024 });
  const pause = () => new Promise(resolve => setTimeout(resolve, 450));
  const report = [];
  async function tap(selector) {
    for (let attempt=0;attempt<30;attempt++) {
      if (await evaluate(`!!(${selector})`)) break;
      await pause();
    }
    const point = await evaluate(`(async () => { const e = ${selector}; if (!e) throw new Error('Missing control on '+location.hash); e.scrollIntoView({block:'center',behavior:'instant'}); await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))); const r=e.getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2}; })()`);
    await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [point] });
    await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await pause();
  }
  const textButton = text => `[...document.querySelectorAll('button')].find(e=>e.textContent.trim()===${JSON.stringify(text)})`;
  const nav = route => `document.querySelector('.phone-nav a[href="#${route}"]')`;
  async function capture(name) {
    await evaluate('document.fonts.ready.then(()=>{window.scrollTo({top:0,behavior:"instant"});return new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(true))))})');
    const data = await evaluate(`({route:location.hash,width:innerWidth,height:innerHeight,scrollWidth:document.documentElement.scrollWidth,text:document.body.innerText,keyboard:[...document.querySelectorAll('.korean-keyboard button')].map(e=>({label:e.textContent,width:e.getBoundingClientRect().width,height:e.getBoundingClientRect().height}))})`);
    if (data.width !== 360 || data.scrollWidth > data.width) throw new Error(`${name}: horizontal overflow ${JSON.stringify(data)}`);
    if (data.keyboard.some(k => k.width < 44 || k.height < 44)) throw new Error('Keyboard tap target smaller than 44px');
    data.buttonLinks = await assertButtonLinksCentred(evaluate, name);
    report.push({name,...data});
    await writeFile(path.join(output, `${name}.png`), adb('exec-out', 'screencap', '-p'));
    await writeFile(path.join(output, 'phone-journey.json'), JSON.stringify(report, null, 2));
  }
  await capture('phone-onboarding');
  await tap(`[...document.querySelectorAll('button')].find(e=>e.textContent.includes("I'm brand new"))`);
  for (let wait=0;wait<20;wait++) {
    if (await evaluate("!!document.querySelector('.phone-nav')")) break;
    const skip = await evaluate("[...document.querySelectorAll('button')].some(e=>e.textContent.includes('Not now') && !e.disabled)");
    if (skip) await tap("[...document.querySelectorAll('button')].find(e=>e.textContent.includes('Not now'))");
    await pause();
  }
  await capture('phone-today');
  await tap(nav('/learn'));
  await capture('phone-learn');
  for (let attempt=0;attempt<3;attempt++) {
    if (await evaluate("location.hash==='#/learn/m1'")) break;
    await tap(`document.querySelector('a[href="#/learn/m1"]')`);
  }
  if (!await evaluate("location.hash==='#/learn/m1'")) throw new Error('Module link did not navigate after three taps');
  await learnFirstLesson({ tap, evaluate });
  await tap(nav('/drill'));
  await capture('phone-drill');
  await tap(`document.querySelector('a[href="#/drill/typing"]')`);
  // The first lesson ("Hello", BAD-845) unlocks four words. Answer them all
  // through the keyboard.
  for (let i=0;i<4;i++) {
    const keysByMeaning = {'hello': ['ㅇ','ㅏ','ㄴ','ㄴ','ㅕ','ㅇ','ㅎ','ㅏ','ㅅ','ㅔ','ㅇ','ㅛ'],
      'thank you (formal)': ['ㄱ','ㅏ','ㅁ','ㅅ','ㅏ','ㅎ','ㅏ','ㅂ','ㄴ','ㅣ','ㄷ','ㅏ'],
      'yes': ['ㄴ','ㅔ'], 'no': ['ㅇ','ㅏ','ㄴ','ㅣ','ㅇ','ㅛ']};
    const meaning = await evaluate(`[...document.querySelector('.typing-session .text-xl').childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent).join('').trim()`);
    const keys = keysByMeaning[meaning];
    if (!keys) throw new Error('Unknown typing prompt: '+meaning);
    for (const [j,key] of keys.entries()) {
      await tap(textButton(key));
      const ime = adb('shell','dumpsys','input_method').toString();
      await writeFile(path.join(output,`typing-ime-${i}-${j}.txt`),ime);
      if (/mInputShown=true/.test(ime)) throw new Error('System IME opened during in-app typing');
      if (i===0 && j===0) await capture('phone-typing-mid-answer');
    }
    await tap(`[...document.querySelectorAll('button')].find(e=>e.textContent.trim().startsWith('Check'))`);
    await new Promise(resolve=>setTimeout(resolve,800));
  }
  if (!await evaluate(`document.body.innerText.includes('of 4 correct · 100%')`)) throw new Error('Four-word typing round did not finish');
  if (await evaluate(`document.body.innerText.includes('system Korean keyboard seems active')`)) throw new Error('Android IME warning visible');
  if (!await evaluate("[...document.querySelectorAll('button')].find(e=>e.textContent.trim().startsWith('Check'))?.disabled===true")) throw new Error('Next typing round retained the previous answer');
  await capture('phone-typing-complete');
  await tap(nav('/review')); await capture('phone-review');
  await tap(nav('/dashboard')); await capture('phone-stats');
  await tap(nav('/settings')); await capture('phone-settings');
  adb('shell','input','keyevent','4'); await pause();
  if (!await evaluate(`location.hash==='#/dashboard'`)) throw new Error('Android back did not return to Stats');
  report.push({name:'android-back',result:'Settings → Stats'});
  await writeFile(path.join(output, 'phone-journey.json'), JSON.stringify(report,null,2));
  adb('shell','settings','put','secure','show_ime_with_hard_keyboard','1');
  await tap(nav('/learn'));
  await tap("document.querySelector('input')");
  let imeState='';
  for(let attempt=0;attempt<30;attempt++) {
    imeState=adb('shell','dumpsys','input_method').toString();
    if (/mInputShown=true/.test(imeState)) break;
    await pause();
  }
  await writeFile(path.join(output,'search-ime.txt'),imeState);
  if (!/mInputShown=true/.test(imeState)) throw new Error('System IME did not open for search');
  await pause();
  await send('Input.imeSetComposition', { text: '한글', selectionStart: 2, selectionEnd: 2 });
  await pause();
  // The native Android input connection commits this composition itself;
  // insertText would append the same Korean a second time.
  if (!await evaluate("document.querySelector('input').value==='한글'")) throw new Error('Korean composition did not reach Learn search');
  await capture('phone-korean-search');
  await send('Input.dispatchKeyEvent', {type:'keyDown',key:'a',code:'KeyA',windowsVirtualKeyCode:65,modifiers:2});
  await send('Input.dispatchKeyEvent', {type:'keyUp',key:'a',code:'KeyA',windowsVirtualKeyCode:65,modifiers:2});
  await send('Input.dispatchKeyEvent', {type:'keyDown',key:'Backspace',code:'Backspace',windowsVirtualKeyCode:8});
  await send('Input.dispatchKeyEvent', {type:'keyUp',key:'Backspace',code:'Backspace',windowsVirtualKeyCode:8});
  await pause();
  if (!await evaluate("document.querySelector('input').value===''") ) throw new Error('Search did not clear');
  // Dismiss the system keyboard before continuing to the non-editable drill.
  adb('shell','input','keyevent','4'); await pause();
  await pause();
  for (let i=0;i<12;i++) {
    if (await evaluate("location.hash==='#/today'")) break;
    adb('shell','input','keyevent','4'); await pause();
  }
  if (!await evaluate("location.hash==='#/today'")) throw new Error('Back did not reach home');
  adb('shell','input','keyevent','4'); await pause();
  const activities=adb('shell','dumpsys','activity','activities').toString();
  await writeFile(path.join(output,'back-exit.txt'),activities);
  if (activities.split('\n').some(line=>/mResumedActivity|topResumedActivity/.test(line) && line.includes('app.daneo.desktop'))) throw new Error('Back at home did not exit');
  console.log('Phone journey passed: six screens, four-word typing round, IME closed, Android back');
}
