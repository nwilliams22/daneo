import { execFileSync } from 'node:child_process';
import { writeFile } from 'node:fs/promises';
import path from 'node:path';

// Real WebView controls and Android system UI only. No IndexedDB/localStorage
// seeding, notification broadcasts, or direct calls to the reminder bridge.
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
      const node = nodes.find(node=>node.replaceAll("’", "'").includes(`text="${text.replaceAll("’", "'")}"`));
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
  async function evidence(name) {
    for (const service of ['alarm','notification']) await writeFile(path.join(output,`${name}-${service}.txt`),adb('shell','dumpsys',service));
  }
  function activeNotification() {
    return adb('shell','cmd','notification','list').toString().includes(`|${packageName}|7600|`);
  }
  async function setTime(minutes) {
    const epoch = Number(adb('shell','date','+%s').toString().trim()) * 1000;
    const target = new Date(epoch + minutes*60000);
    const value = `${String(target.getUTCHours()).padStart(2,'0')}:${String(target.getUTCMinutes()).padStart(2,'0')}`;
    // Emulator timezone is explicitly UTC; change the visible HTML time control.
    await evaluate(`(() => { const e=document.querySelector('input[aria-label="Reminder time"]'); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(e,${JSON.stringify(value)}); e.dispatchEvent(new Event('input',{bubbles:true})); e.dispatchEvent(new Event('change',{bubbles:true})); return true; })()`);
    await sleep(700);
    return Math.floor(target.getTime()/60000)*60000;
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
  async function onboarding() {
    await tap(button("I'm brand new"));
    await until(()=>evaluate(`!!document.querySelector('[role="switch"]:not(:disabled)')`),'reminder onboarding');
  }
  async function settings() {
    await tap(`[...document.querySelectorAll('a[href="#/settings"]')].find(e=>e.getBoundingClientRect().width>0)`);
    await until(()=>evaluate(`!!document.querySelector('input[aria-label="Reminder time"]')`),'reminder settings');
  }
  async function waitNotification(name) {
    adb('shell','input','keyevent','3'); // user leaves app; alarm must work without WebView activity
    await until(()=>activeNotification(),name,300000);
    await evidence(name);
    const delivered=adb('shell','dumpsys','notification','--noredact').toString();
    await writeFile(path.join(output,`${name}-text.txt`),delivered);
    if(name==='a-delivered' && !delivered.includes('0 reviews due')) throw new Error('Missing due-count notification text');
    adb('shell','cmd','statusbar','expand-notifications');await sleep(800);
    await writeFile(path.join(output,`${name}-shade.png`),adb('exec-out','screencap','-p'));
    await systemTap('Time for Korean');
    await until(()=>evaluate(`location.hash==='#/today'`),'notification opens Today');
    await capture(`${name}-today`);
  }
  try {
    // CI emulator uses UTC; assert it rather than silently testing the wrong time.
    const timezone=adb('shell','date','+%z').toString().trim();
    if(timezone!=='+0000') throw new Error(`Expected UTC emulator, got ${timezone}`);
    await onboarding();
    await tap(`document.querySelector('[role="switch"][aria-label="Daily practice reminder"]')`);
    await systemTap("Don’t allow");
    await until(()=>evaluate(`document.querySelector('[role="switch"]').getAttribute('aria-checked')==='false'`),'denied switch off');
    await tap(button('Not now'));
    await settings();await capture('d-permission-denied');
    if(!await evaluate(`document.body.innerText.includes('Android Settings')`)) throw new Error('Missing denial explanation');
    report.push({case:'d',result:'Permission denied through Android prompt; Settings off with allow instructions'});
    await tap(`document.querySelector('[role="switch"][aria-label="Daily practice reminder"]')`);
    await systemTap('Allow');
    await until(()=>evaluate(`document.querySelector('[role="switch"][aria-label="Daily practice reminder"]').getAttribute('aria-checked')==='true'`),'enabled switch');
    const firstAt=await setTime(2);await capture('a-settings');await evidence('a-scheduled');
    await waitNotification('a-delivered');
    const delivered = adb('shell','dumpsys','notification','--noredact').toString();
    await writeFile(path.join(output,'a-notification-text.txt'),delivered);
    report.push({case:'a',scheduled:new Date(firstAt).toISOString(),result:'Notification delivered without practice, tap opened Today'});
    // Arm today's next reminder first, then prove an answer cancels it.
    await settings();const skipAt=await setTime(2);await evidence('b-before-answer');
    // Answer one actual confusables question, even incorrectly.
    await tap(`[...document.querySelectorAll('a[href="#/drill"]')].find(e=>e.getBoundingClientRect().width>0)`);
    await tap(`document.querySelector('a[href="#/drill/confusables/quiz"]')`);
    await until(()=>evaluate(`!!document.querySelector('div.grid > button.rounded-full') || [...document.querySelectorAll('button')].some(e=>e.textContent.trim()==='Start')`),'quiz controls');
    if(await evaluate(`[...document.querySelectorAll('button')].some(e=>e.textContent.trim()==='Start')`)) await tap(button('Start'));
    await tap(`document.querySelector('div.grid > button.rounded-full')`);
    await sleep(1000);await capture('b-answer');
    await settings();await evidence('b-cancelled');
    adb('shell','input','keyevent','3');
    while(Date.now()<skipAt+90000){if(activeNotification()) throw new Error('Reminder delivered after one answer');await sleep(5000);}
    await evidence('b-after-deadline');
    report.push({case:'b',result:'One real answer; no notification through scheduled time plus 90 seconds'});
    // Separate fresh-install test for reboot; do not forge practice dates.
    adb('shell','pm','clear',packageName);await reconnect();await onboarding();
    await tap(`document.querySelector('[role="switch"][aria-label="Daily practice reminder"]')`);await systemTap('Allow');
    await setTime(4);await tap(button('Continue'));await settings();await evidence('c-before-update');
    if(process.env.ANDROID_REMINDER_APK){adb('install','-r',process.env.ANDROID_REMINDER_APK);await evidence('c-after-update');}
    adb('reboot');
    await sleep(5000);
    await until(()=>adb('shell','getprop','sys.boot_completed').toString().trim()==='1','reboot',180000);
    adb('shell','input','keyevent','82');
    // sys.boot_completed can precede user unlock and BOOT_COMPLETED delivery.
    // Wait for the real receiver; never inject the broadcast or open the app.
    await until(()=>adb('shell','dumpsys','alarm').toString().includes('app.daneo.PRACTICE'),'restored reboot alarms',120000);
    // Capture restored alarms before ever reopening Daneo.
    await evidence('c-after-reboot');
    const alarm=adb('shell','dumpsys','alarm').toString();
    if(!alarm.includes('app.daneo.PRACTICE')) throw new Error('No alarm restored after reboot');
    await until(()=>activeNotification(),'reboot reminder delivery',300000);
    adb('shell','cmd','statusbar','expand-notifications');await sleep(800);
    await writeFile(path.join(output,'c-delivered-shade.png'),adb('exec-out','screencap','-p'));
    await systemTap('Time for Korean');await reconnect(false);
    await until(()=>evaluate(`location.hash==='#/today'`),'Today after reboot tap');
    await capture('c-today');await evidence('c-delivered');
    await writeFile(path.join(output,'post-reboot-logcat.txt'),adb('logcat','-d','-v','threadtime'));
    report.push({case:'c',result:'APK reinstall and reboot retained alarms; notification delivered before app reopened; tap opened Today'});
  } finally {
    try { await writeFile(path.join(output,'final-logcat.txt'),adb('logcat','-d','-v','threadtime')); } catch { /* device may still be restarting */ }
    await writeFile(path.join(output,'reminder-verdict.json'),JSON.stringify(report,null,2));
    for(const socket of sockets) socket.close();
    for(const port of forwards){try{adb('forward','--remove',`tcp:${port}`);}catch{/* reboot may clear forward */}}
  }
}
