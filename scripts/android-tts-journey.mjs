import { execFileSync } from 'node:child_process';
import { writeFile } from 'node:fs/promises';
import path from 'node:path';

// Exercise real controls on a fresh, disposable Android installation.
export default async function ({ send, evaluate, output }) {
  const serial = process.env.ANDROID_SERIAL;
  if (!/^emulator-\d+$/.test(serial || '')) throw new Error('Disposable emulator required');
  const adb = (...args) => execFileSync('adb', ['-s', serial, ...args], { timeout: 30000, maxBuffer: 16 * 1024 * 1024 });
  const pause = () => new Promise(resolve => setTimeout(resolve, 500));
  const button = text => `[...document.querySelectorAll('button')].find(e=>e.textContent.includes(${JSON.stringify(text)}))`;
  const link = route => `[...document.querySelectorAll('.phone-nav a[href="#${route}"]')].find(e=>e.getBoundingClientRect().width>0)`;
  async function tap(selector) {
    for (let i=0;i<30;i++) { if (await evaluate(`!!(${selector})`)) break; await pause(); }
    await evaluate(`(${selector}).scrollIntoView({block:'center',behavior:'instant'})`);
    await pause();
    const point = await evaluate(`(async()=>{const e=${selector};if(!e)throw new Error('Missing control');e.scrollIntoView({block:'center',behavior:'instant'});await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));const b=e.getBoundingClientRect();return {x:b.x+b.width/2-visualViewport.offsetLeft,y:b.y+b.height/2-visualViewport.offsetTop};})()`);
    await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[point]});
    await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    await pause();
  }
  async function capture(name) {
    if (name === 'tts-learn') await evaluate(`document.querySelector('button[aria-label^="Play "],button[aria-label^="Retry Korean audio"]').scrollIntoView({block:'center',behavior:'instant'})`);
    else if (name === 'tts-settings') await evaluate(`([...document.querySelectorAll('button')].find(e=>e.textContent.trim()==='Test'||e.textContent.includes('Install Korean voice')) ?? document.body).scrollIntoView({block:'center',behavior:'instant'})`);
    else await evaluate('window.scrollTo({top:0,behavior:"instant"})');
    await pause();
    const data = await evaluate(`({route:location.hash,text:document.body.innerText,audio:[...document.querySelectorAll('button[aria-label*="audio"],button[aria-label^="Play "]')].map(e=>({label:e.ariaLabel,text:e.innerText,width:e.getBoundingClientRect().width,height:e.getBoundingClientRect().height}))})`);
    if (data.audio.some(e=>e.text || e.width>48 || e.height>48)) throw new Error('Audio control is not a compact icon');
    await writeFile(path.join(output,`${name}.json`),JSON.stringify(data,null,2));
    await writeFile(path.join(output,`${name}.png`),adb('exec-out','screencap','-p'));
  }
  await tap(button("I'm brand new"));
  for(let i=0;i<30;i++) {
    if(await evaluate(`!!(${link('/learn')})`)) break;
    if(await evaluate(`!!(${button('Not now')})`)) await tap(button('Not now'));
    await pause();
  }
  await tap(link('/learn')); await tap(`document.querySelector('a[href="#/learn/m1"]')`);
  await tap(`document.querySelector('button[aria-label^="Play "],button[aria-label^="Retry Korean audio"]')`);
  if (process.env.ANDROID_TTS_EXPECT === 'ready') {
    for (let i=0;i<30;i++) {
      if (adb('logcat','-d','-s','DaneoTTS:I','*:S').toString().includes('Korean utterance finished')) break;
      await pause();
    }
  }
  await capture('tts-learn');
  for(const ko of ['나','저']) await tap(`[...document.querySelectorAll('button')].find(e=>[...e.children].some(c=>c.textContent.trim()===${JSON.stringify(ko)}))`);
  await tap(link('/drill')); await tap(`document.querySelector('a[href="#/drill/typing"]')`); await capture('tts-typing');
  await tap(link('/drill')); await tap(`document.querySelector('a[href="#/drill/gap/browse"]')`); await capture('tts-gap');
  await tap(link('/drill'));
  await tap(link('/settings')); await capture('tts-settings');
  if (!await evaluate(`location.hash==='#/settings'`)) throw new Error('Settings navigation did not complete');
  const text = await evaluate('document.body.innerText');
  if(text.includes('speech-dispatcher')) throw new Error('Linux help on Android');
  const logs=adb('logcat','-d','-s','DaneoTTS:I','*:S').toString();
  await writeFile(path.join(output,'tts-logcat.txt'),logs);
  if(process.env.ANDROID_TTS_EXPECT==='ready') {
    if(!logs.includes('init success=true') || !logs.includes('ko-KR available=true') || !logs.includes('Korean utterance started')) throw new Error('First-tap Korean speech not confirmed');
    if(text.includes('No Korean voice')) throw new Error('False missing-voice notice');
  } else if(process.env.ANDROID_TTS_EXPECT==='unavailable') {
    if(!(text.includes('No Korean voice installed.') || text.includes('Android speech is unavailable.')) || !text.includes('Install voice data → Korean')) throw new Error('Missing Android voice help');
    if(logs.includes('Korean utterance started')) throw new Error('Unexpected speech with unavailable engine');
    // Restore the real engine before exercising the installer button.
    adb('shell','pm','enable','com.google.android.tts');
    await tap(button('Install Korean voice data'));
    await pause();
    const activity = adb('shell','dumpsys','activity','activities').toString();
    await writeFile(path.join(output,'voice-installer-activity.txt'),activity);
    if(!/ResumedActivity.*com\.google\.android\.tts/.test(activity)) throw new Error('Google voice installer did not open');
    adb('shell','uiautomator','dump','/sdcard/daneo-tts-installer.xml');
    await writeFile(path.join(output,'voice-installer.xml'),adb('shell','cat','/sdcard/daneo-tts-installer.xml'));
    await writeFile(path.join(output,'voice-installer.png'),adb('exec-out','screencap','-p'));
  }
}
