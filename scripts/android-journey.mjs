import { execFileSync } from 'node:child_process';
import { writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import path from 'node:path';

const [port, output] = process.argv.slice(2);
const deadline = Date.now() + 60_000;
let page;
while (Date.now() < deadline) {
  try {
    const response = await fetch(`http://127.0.0.1:${port}/json/list`, { signal: AbortSignal.timeout(2000) });
    page = (await response.json()).find(p => p.type === 'page' && p.webSocketDebuggerUrl);
    if (page) break;
  } catch { /* WebView may still be starting. */ }
  await new Promise(resolve => setTimeout(resolve, 500));
}
if (!page) throw new Error('No debuggable WebView page within 60 seconds');
const socket = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((resolve, reject) => {
  const timer = setTimeout(() => reject(new Error('CDP connect timed out')), 10_000);
  socket.addEventListener('open', () => { clearTimeout(timer); resolve(); }, { once: true });
  socket.addEventListener('error', () => { clearTimeout(timer); reject(new Error('CDP connection failed')); }, { once: true });
});
let nextId = 0;
const pending = new Map();
socket.addEventListener('message', event => {
  const message = JSON.parse(event.data);
  const request = pending.get(message.id);
  if (!request) return;
  pending.delete(message.id);
  clearTimeout(request.timer);
  if (message.error) request.reject(new Error(JSON.stringify(message.error)));
  else request.resolve(message.result);
});
function send(method, params = {}) {
  return new Promise((resolve, reject) => {
    const id = ++nextId;
    const timer = setTimeout(() => { pending.delete(id); reject(new Error(`${method} timed out`)); }, 15_000);
    pending.set(id, { resolve, reject, timer });
    socket.send(JSON.stringify({ id, method, params }));
  });
}
async function evaluate(expression) {
  const result = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  if (result.exceptionDetails) throw new Error(JSON.stringify(result.exceptionDetails));
  return result.result.value;
}
try {
  await send('Runtime.enable');
  const expected = process.env.ANDROID_EXPECT_TEXT || 'Daneo · word-first Korean';
  const readyDeadline = Date.now() + 60_000;
  let snapshot;
  do {
    snapshot = await evaluate(`({title: document.title, url: location.href, text: document.body?.innerText || '', width: innerWidth, height: innerHeight})`);
    if (snapshot.text.includes(expected)) break;
    await new Promise(resolve => setTimeout(resolve, 500));
  } while (Date.now() < readyDeadline);
  await writeFile(path.join(output, 'first-screen.json'), JSON.stringify(snapshot, null, 2));
  if (!snapshot.text.includes(expected)) throw new Error(`First screen did not contain ${JSON.stringify(expected)}`);
  await evaluate('document.fonts.ready.then(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))).then(() => true)');
  await writeFile(path.join(output, 'first-screen.png'), execFileSync('adb', ['-s', process.env.ANDROID_SERIAL, 'exec-out', 'screencap', '-p'], { timeout: 30_000, maxBuffer: 16 * 1024 * 1024 }));
  // Optional real-interface journeys export default async ({send, evaluate, output}).
  // CDP Input.dispatchTouchEvent and Runtime.evaluate are available without browser dependencies.
  if (process.env.ANDROID_JOURNEY_MODULE) {
    const journey = await import(pathToFileURL(path.resolve(process.env.ANDROID_JOURNEY_MODULE)).href);
    await journey.default({ send, evaluate, output });
  }
  console.log(`Verified first screen: ${snapshot.title} (${snapshot.width}×${snapshot.height})`);
} finally {
  socket.close();
  for (const request of pending.values()) {
    clearTimeout(request.timer);
    request.reject(new Error('CDP closed'));
  }
}
