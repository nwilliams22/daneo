import { learnFirstLesson } from "./android-lesson-setup.mjs";
import { execFileSync } from 'node:child_process';
import { writeFile } from 'node:fs/promises';
import path from 'node:path';

// Native backup and storage verification through real app controls.
// No progress seeding or direct native bridge calls.
export default async function (client) {
  let { send, evaluate } = client;
  const { output } = client;
  const serial = process.env.ANDROID_SERIAL;
  if (!/^emulator-\d+$/.test(serial || '')) throw new Error('Disposable emulator required');
  const adb = (...args) => execFileSync('adb', ['-s', serial, ...args], { timeout: 30000, maxBuffer: 32 * 1024 * 1024 });
  const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
  const report = [];
  const forwards = [];
  const sockets = [];
  const packageName = 'app.daneo.desktop';
  const button = text => `[...document.querySelectorAll('button')].find(e=>e.textContent.trim().includes(${JSON.stringify(text)}))`;
  async function until(check, label, timeout = 30000) {
    const deadline = Date.now() + timeout;
    while (Date.now() < deadline) {
      try { if (await check()) return; } catch { /* activity/boot transitions */ }
      await sleep(500);
    }
    throw new Error(`Timed out: ${label}`);
  }
  async function tap(selector) {
    await until(()=>evaluate(`(() => { const e=${selector}; return !!e && !e.disabled && e.getBoundingClientRect().width>0; })()`),`visible control ${selector}`);
    await evaluate(`(async () => { (${selector}).scrollIntoView({block:'center',behavior:'instant'}); await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))); return true; })()`);
    const point = await evaluate(`(() => { const e=${selector}; if(!e || e.disabled || !e.getBoundingClientRect().width) throw new Error('Missing, hidden or disabled control'); e.scrollIntoView({block:'center'}); const r=e.getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2}; })()`);
    await send('Input.dispatchTouchEvent', {type:'touchStart',touchPoints:[point]});
    await send('Input.dispatchTouchEvent', {type:'touchEnd',touchPoints:[]});
    await sleep(400);
  }
  async function systemTap(text) {
    await until(() => {
      adb('shell','uiautomator','dump','/sdcard/daneo-ui.xml');
      const xml = adb('shell','cat','/sdcard/daneo-ui.xml').toString();
      const nodes = [...xml.matchAll(/<node\b[^>]*>/g)].map(m=>m[0]);
      const node = nodes.find(node => ['text','content-desc'].some(attribute => {
        const value = node.match(new RegExp(`${attribute}="([^"]*)"`))?.[1];
        return value?.replaceAll("’", "'").toLowerCase() === text.replaceAll("’", "'").toLowerCase();
      }));
      if (!node) return false;
      const match = node.match(/bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"/);
      if (!match) return false;
      adb('shell','input','tap',String((+match[1]+ +match[3])/2),String((+match[2]+ +match[4])/2));
      return true;
    }, `system control ${text}`);
    await sleep(700);
  }
  async function capture(name) {
    await writeFile(path.join(output, `${name}.png`), adb('exec-out','screencap','-p'));
    await writeFile(path.join(output, `${name}.txt`), await evaluate('document.body.innerText'));
  }
  async function reconnect(launch = true) {
    if (launch) adb('shell','am','start','-W','-n',`${packageName}/.MainActivity`);
    let port;
    await until(() => {
      const pid = adb('shell','pidof',packageName).toString().trim();
      if (!/^\d+$/.test(pid)) return false;
      if (!adb('shell','cat','/proc/net/unix').toString().includes(`webview_devtools_remote_${pid}`)) return false;
      port = adb('forward','tcp:0',`localabstract:webview_devtools_remote_${pid}`).toString().trim();
      return true;
    },'WebView after restart',60000);
    forwards.push(port);
    let page;
    await until(async () => {
      page=(await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find(p=>p.webSocketDebuggerUrl);
      return !!page;
    },'CDP page');
    const socket = new WebSocket(page.webSocketDebuggerUrl); sockets.push(socket);
    await new Promise((resolve,reject)=>{socket.addEventListener('open',resolve,{once:true});socket.addEventListener('error',reject,{once:true});});
    let id=0; const pending=new Map();
    socket.addEventListener('message',event=>{
      const response=JSON.parse(event.data);const request=pending.get(response.id);
      if(request){pending.delete(response.id);clearTimeout(request.timer);response.error?request.reject(new Error(JSON.stringify(response.error))):request.resolve(response.result);}
    });
    send=(method,params={})=>new Promise((resolve,reject)=>{
      const key=++id;const timer=setTimeout(()=>{pending.delete(key);reject(new Error(`${method} timeout`));},15000);
      pending.set(key,{resolve,reject,timer});socket.send(JSON.stringify({id:key,method,params}));
    });
    evaluate=async expression=>{
      const result=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});
      if(result.exceptionDetails) throw new Error(JSON.stringify(result.exceptionDetails));return result.result.value;
    };
    await until(()=>evaluate('!!document.querySelector("button, a[href]")'),'rendered app');
  }
  const nav = route => `[...document.querySelectorAll('a[href="#${route}"]')].find(e=>e.getBoundingClientRect().width>0)`;
  try {
    report.push({webviewSpeech: await evaluate(`({available:'speechSynthesis' in window, voices:window.speechSynthesis?.getVoices().map(v=>({name:v.name,lang:v.lang}))??[]})`)});
    await tap(button("I'm brand new"));
    await until(()=>evaluate(`[...document.querySelectorAll('button')].some(e=>e.textContent.includes('Not now')&&!e.disabled)`),'onboarding');
    await tap(button('Not now'));
    await tap(nav('/learn'));
    await tap(`document.querySelector('a[href="#/learn/m1"]')`);
    await learnFirstLesson({ tap, evaluate });
    await tap(nav('/settings'));
    const audioSwitch = `document.querySelector('[role="switch"][aria-label="Enable audio"]')`;
    if (await evaluate(`${audioSwitch}.getAttribute('aria-checked')!=='true'`)) await tap(audioSwitch);
    await tap(nav('/learn'));
    await tap(`document.querySelector('a[href="#/learn/m1"]')`);
    await tap(button("Word list"));
    await until(()=>evaluate(`!!document.querySelector('button[aria-label^="Play "]') || [...document.querySelectorAll('button[aria-label^="Retry Korean audio"]')].some(e=>!e.title.includes('Preparing Korean audio'))`),'speech status');
    if (await evaluate(`!!document.querySelector('button[aria-label^="Play "]')`)) {
      await tap(`document.querySelector('button[aria-label^="Play "]')`);
      await until(()=>adb('logcat','-d','-s','DaneoTTS:I').toString().includes('Korean utterance finished'),'speech completion');
      report.push({speech:'native playback completed'});
    } else report.push({speech:'Before engine installation: compact unavailable speaker shown'});
    await capture('native-speech-before-engine-install');
    // Install an actual offline Korean-capable system engine in the disposable
    // emulator. This is environment setup, not a fake TTS service or app hook.
    if (process.env.ANDROID_TTS_APK) {
      adb('install','-r',process.env.ANDROID_TTS_APK);
      adb('shell','settings','put','secure','tts_default_synth','com.reecedunn.espeak');
      adb('shell','am','start','-W','-n','com.reecedunn.espeak/.DownloadVoiceData');
      await sleep(5000);
      adb('shell','am','force-stop',packageName);
      await reconnect();
      await tap(nav('/learn'));
      await tap(`document.querySelector('a[href="#/learn/m1"]')`);
    await tap(button("Word list"));
    }
    await until(()=>evaluate(`!!document.querySelector('button[aria-label="Play 저"]')`),'Korean audio button');
    await tap(`document.querySelector('button[aria-label="Play 저"]')`);
    await until(()=>adb('logcat','-d','-s','DaneoTTS:I').toString().includes('Korean utterance finished'),'real Korean playback completion');
    await capture('native-speech');
    report.push({speech:'Korean audio button completed real Android TextToSpeech playback',engine:'com.reecedunn.espeak 1.52.0'});
    await tap(nav('/dashboard')); await capture('native-stats-before-restart');
    const stats = await evaluate('document.body.innerText');
    for (const reinstall of [false,true]) {
      adb('shell','am','force-stop',packageName);
      if (reinstall) adb('install','-r',process.env.ANDROID_NATIVE_APK);
      await reconnect();
      await tap(nav('/dashboard'));
      await until(()=>evaluate(`document.body.innerText===${JSON.stringify(stats)}`),'retained Stats');
      await capture(reinstall?'native-stats-after-reinstall':'native-stats-after-restart');
    }
    report.push({storage:'Stats retained after force-stop and adb install -r', persistence:await evaluate('navigator.storage?.persisted ? navigator.storage.persisted() : false')});
    await tap(nav('/settings'));
    await tap(button('Export file'));
    await sleep(1200);
    await writeFile(path.join(output,'native-save-picker.png'),adb('exec-out','screencap','-p'));
    await systemTap('SAVE');
    await until(()=>evaluate(`document.body.innerText.includes('Saved daneo-backup-')`),'SAF write completion');
    await capture('native-exported');
    if (await evaluate('document.documentElement.scrollWidth>innerWidth')) throw new Error('Export status caused horizontal overflow');
    const files=adb('shell','ls','/sdcard/Download').toString().trim().split(/\r?\n/).filter(n=>n.endsWith('.json'));
    if(files.length!==1) throw new Error(`Expected one exported backup, got ${JSON.stringify(files)}`);
    adb('pull',`/sdcard/Download/${files[0]}`,path.join(output,'android-export.json'));
    report.push({export:'SAF selected Downloads, exact JSON file pulled for inspection'});
    await tap(nav('/dashboard')); await capture('native-stats-before-import');
    adb('push','tests/android/fixtures/desktop-backup.json','/sdcard/Download/desktop-backup.json');
    await tap(nav('/settings'));
    await tap(button('Import…')); await sleep(1200);
    await writeFile(path.join(output,'native-import-picker.png'),adb('exec-out','screencap','-p'));
    adb('shell','uiautomator','dump','/sdcard/daneo-ui.xml');
    let picker = adb('shell','cat','/sdcard/daneo-ui.xml').toString();
    if (!picker.includes('text="desktop-backup.json"')) {
      if (!picker.includes('text="Downloads"')) await systemTap('Show roots');
      await systemTap('Downloads');
    }
    await systemTap('desktop-backup.json');
    await sleep(700);
    // WebView's real JavaScript confirmation dialog is an Android system dialog.
    await systemTap('OK');
    await until(()=>evaluate(`document.body.innerText.includes('Restored 3 known words')`),'desktop backup restore');
    await capture('native-import-restored');
    await tap(nav('/dashboard'));
    // The backup knows 친구, 저 and 나; since the reordered opening (BAD-845)
    // 나 belongs to Module 19, so Module 1 shows two of its 35 words.
    await until(()=>evaluate(`document.body.innerText.includes('2/35')`),'desktop words in Stats');
    await capture('native-stats-after-import');
    report.push({import:'Unchanged Linux desktop backup restored; Stats shows 2/35 Module 1 words'});

    await tap(nav('/settings'));
    // Cancellation must settle the export button without claiming a saved file.
    await tap(button('Export file'));
    const pickerOpen = () => {
      adb('shell','uiautomator','dump','/sdcard/daneo-ui.xml');
      return adb('shell','cat','/sdcard/daneo-ui.xml').toString().includes('package="com.google.android.documentsui"');
    };
    await until(pickerOpen,'second save picker');
    const cancelled = () => evaluate(`/Export cancell?ed/.test(document.body.innerText)`);
    for (let back=0;back<3;back++) {
      // Android may remove the picker between hierarchy reads. The real app's
      // completion message is authoritative; never dump a closed activity.
      await until(async () => await cancelled() || pickerOpen(),'picker or completed cancellation');
      if (await cancelled()) break;
      adb('shell','input','keyevent','4'); await sleep(900);
    }
    await until(()=>evaluate(`/Export cancell?ed/.test(document.body.innerText)`),'picker cancellation');
    await capture('native-export-cancelled');
    report.push({cancellation:'System picker cancelled; app confirms no backup was saved'});
  } finally {
    try { await capture('native-final'); } catch { /* preserve the original failure */ }

    await writeFile(path.join(output,'native-verdict.json'),JSON.stringify(report,null,2));
    try { await writeFile(path.join(output,'native-logcat.txt'),adb('logcat','-d','-v','threadtime')); } catch {}
    for(const socket of sockets) socket.close();
    for(const port of forwards){try{adb('forward','--remove',`tcp:${port}`);}catch{}}
  }
}
