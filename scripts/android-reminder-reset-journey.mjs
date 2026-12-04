import { execFileSync } from 'node:child_process';
import { writeFile } from 'node:fs/promises';
import path from 'node:path';

// Exercise real UI; the only injected input is the explicitly stale alarm.
export default async function ({ send, evaluate, output }) {
  const serial = process.env.ANDROID_SERIAL;
  if (!/^emulator-\d+$/.test(serial || '')) throw new Error('Disposable emulator required');
  const adb = (...args) => execFileSync('adb', ['-s', serial, ...args], { timeout: 30000, maxBuffer: 32 * 1024 * 1024 });
  const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
  const report = [];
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
    const point = await evaluate(`(() => { const e=${selector}; if(!e || e.disabled || !e.getBoundingClientRect().width) throw new Error('Missing, hidden or disabled control'); e.scrollIntoView({block:'center',behavior:'instant'}); const r=e.getBoundingClientRect(); return {x:r.x+r.width/2-visualViewport.offsetLeft,y:r.y+r.height/2-visualViewport.offsetTop}; })()`);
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

  await tap(button("I'm brand new"));
  await until(()=>evaluate(`!!document.querySelector('[role="switch"]:not(:disabled)')`),'reminder onboarding');
  await tap(`document.querySelector('[role="switch"][aria-label="Daily practice reminder"]')`);
  await systemTap('Allow');
  await until(()=>evaluate(`document.querySelector('[role="switch"]').getAttribute('aria-checked')==='true'`),'reminders enabled');
  await tap(button('Continue'));
  await until(()=>evaluate(`!!document.querySelector('a[href="#/settings"]')`),'finished onboarding');
  await tap(`[...document.querySelectorAll('a[href="#/settings"]')].find(e=>e.getBoundingClientRect().width>0)`);
  await until(()=>evaluate(`!!document.querySelector('input[aria-label="Reminder time"]')`),'settings');
  await tap(`document.querySelector('input[aria-label="Reminder time"]')`);
  adb('shell','input','keyevent','4');
  await capture('reminder-copy');
  if(!await evaluate(`document.body.innerText.includes('up to an hour late')`)) throw new Error('Missing accurate delivery copy');
  await until(()=>adb('shell','dumpsys','alarm').toString().includes('app.daneo.PRACTICE'),'scheduled alarms');
  await evidence('before-reset');
  await tap(button('Reset all progress'));
  await tap(button('Erase everything'));
  await until(()=>evaluate(`document.body.innerText.includes("I'm brand new")`),'onboarding after reset');
  // dumpsys retains cancelled-alarm snapshots containing the same action.
  // Active entries have a standalone tag line; history has type=... tag=... .
  const activeAlarms = () => adb('shell','dumpsys','alarm').toString().match(/^\s*tag=\*walarm\*:app\.daneo\.PRACTICE\s*$/gm) || [];
  const noAlarms = () => activeAlarms().length === 0;
  await evidence('after-reset');
  if(!noAlarms()) throw new Error('Active PRACTICE alarm survived reset');
  await tap(button("I'm brand new"));
  await until(()=>evaluate(`!!document.querySelector('[role="switch"]:not(:disabled)')`),'fresh reminder choice');
  if(!await evaluate(`document.querySelector('[role="switch"]').getAttribute('aria-checked')==='false'`)) throw new Error('Reset kept reminders enabled');
  await tap(button('Not now'));
  if(!noAlarms()) throw new Error('Not now armed a reminder');
  await evidence('after-not-now');
  // Inject an obsolete alarm into the real receiver. Root is needed because the
  // receiver is intentionally not exported; never weaken the production manifest.
  const broadcast=adb('shell','su','0','am','broadcast','-a','app.daneo.PRACTICE','-n',`${packageName}/.ReminderReceiver`,'--ei','id','7600');
  await writeFile(path.join(output,'stale-broadcast.txt'),broadcast);
  await until(()=>adb('logcat','-d','-s','DaneoReminders:I','*:S').toString().includes('Skipped practice reminder: reminders disabled'),'receiver skip log');
  if(activeNotification()) throw new Error('Stale alarm posted a notification');
  await evidence('after-stale-broadcast');
  await writeFile(path.join(output,'receiver-skip.txt'),adb('logcat','-d','-s','DaneoReminders:I','*:S'));
  await capture('after-not-now');
  report.push({result:'PASS',checks:['enabled schedules PRACTICE alarms','reset cancels all alarms','onboarding reminder defaults off','Not now leaves no alarms','stale broadcast skipped with no notification','Settings explains hour-or-longer delivery']});
  await writeFile(path.join(output,'reset-verdict.json'),JSON.stringify(report,null,2));
}
