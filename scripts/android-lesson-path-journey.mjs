import {execFileSync} from 'node:child_process';
import {writeFile,readFile} from 'node:fs/promises';
import path from 'node:path';
export default async function({send,evaluate,output}) {
 const pause=()=>new Promise(r=>setTimeout(r,450));
 const button=t=>`[...document.querySelectorAll('button')].find(e=>e.textContent.trim().startsWith(${JSON.stringify(t)}))`;
 async function tap(s) {
  for(let n=0;n<30;n++){if(await evaluate(`!!(${s})`))break;await pause();}
  const p=await evaluate(`(async()=>{const e=${s};if(!e)throw Error('Missing control '+location.hash);e.scrollIntoView({block:'center',behavior:'instant'});await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));const b=e.getBoundingClientRect();return {x:b.x+b.width/2-(visualViewport?.offsetLeft||0),y:b.y+b.height/2-(visualViewport?.offsetTop||0)};})()`);
  await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[p]});await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await pause();
 }
 async function until(expression){for(let i=0;i<60;i++){if(await evaluate(expression))return;await pause();}throw Error('Timed out: '+expression);}
 async function shot(name, nativePaintMs=450){
  // DOM readiness precedes WebView composition; let the native surface paint.
  await evaluate(`document.fonts.ready.then(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))`);
  await new Promise(r=>setTimeout(r,nativePaintMs));
  await writeFile(path.join(output,name+'.png'),execFileSync('adb',['-s',process.env.ANDROID_SERIAL,'exec-out','screencap','-p']));}
 await tap(button("I'm brand new"));
 for(let n=0;n<20;n++){if(await evaluate("!!document.querySelector('.phone-nav')"))break;if(await evaluate(`!!(${button('Not now')})`))await tap(button('Not now'));await pause();}
 await tap(`document.querySelector('.phone-nav a[href="#/learn"]')`);
 await tap(`document.querySelector('a[href="#/learn/m1"]')`);
 await until(`!!document.querySelector('ol[aria-label="Lesson path"]')`);
 await shot('lesson-path');
 if(!await evaluate(`document.body.innerText.includes('Locked') && !!document.querySelector('a[href="#/learn/m1/lessons/1"]') && !document.querySelector('a[href="#/learn/m1/test"]')`))throw Error('Initial path gate mismatch');
 await tap(button('Guide'));await shot('guide');
 await tap(button('Word list'));await until(`(()=>{const e=document.querySelector('.vocab-word');if(!e)return false;const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&r.top<innerHeight&&r.bottom>0})()`);await shot('word-list',5000);
 if(await evaluate(`!!document.querySelector('.vocab-word[onclick],button.vocab-word,input[type=checkbox]')`))throw Error('Editable word list');
 await tap(button('Lessons'));
 // Ring 1 (M1–M30) is authored since BAD-846 and its "Put it together"
 // lessons have no test-me shortcut, so the check gate runs on M31, the first
 // Ring 2 module, which is still sliced into lessons by position. Ring 2 sits
 // behind the ring picker, so open it by route.
 await evaluate(`location.hash='#/learn/m31'`);
 await until(`!!document.querySelector('ol[aria-label="Lesson path"]')`);
 if(!await evaluate(`!document.querySelector('a[href="#/learn/m31/test"]')`))throw Error('M31 test open before its lessons');
 // The app teaches what the module lists (splitLessons slices module.wordIds),
 // not every word whose moduleId says m31: w_p_mada is tagged m31 but listed
 // in no module, so it is never taught and must not be expected in knownWords.
 const m31=JSON.parse(await readFile(new URL('../src/content/modules.json', import.meta.url),'utf8')).find(m=>m.id==='m31');
 const byId=new Map(JSON.parse(await readFile(new URL('../src/content/words.json', import.meta.url),'utf8')).map(w=>[w.id,w]));
 const words=m31.wordIds.map(id=>byId.get(id));
 const lessons=await evaluate(`document.querySelectorAll('ol[aria-label="Lesson path"] > li').length`);
 if(lessons!==Math.round(words.length/6))throw Error('M31 lesson count '+lessons);
 // Answer the real rendered questions using the shipped vocabulary as the oracle.
 for(let lesson=0;lesson<lessons;lesson++) {
  await tap(`[...document.querySelectorAll('ol[aria-label="Lesson path"] li button')][${lesson}]`);
  for(let i=0;i<6;i++) {
   const prompt=await evaluate(`document.querySelector('fieldset .text-center > div').textContent`);
   const w=words.find(w=>i%2 ? w.en===prompt : w.ko===prompt);
   if(!w)throw Error('Unknown prompt '+prompt);
   const answer=i%2?w.ko:w.en;
   await tap(`[...document.querySelectorAll('fieldset .grid button')].find(e=>e.textContent.trim()===${JSON.stringify(answer)})`);
   await tap(button('Next'));
  }
  if(!await evaluate(`document.body.innerText.includes('6/6') && document.body.innerText.includes('Lesson complete')`))throw Error('Check did not pass');
  if(lesson===0)await shot('test-me-pass');
  await tap(button('Back to lessons'));
  await until(`!!document.querySelector('ol[aria-label="Lesson path"]')`);
  if(lesson===0)await shot('lesson-one-done');
 }
 await tap(`document.querySelector('a[href="#/learn/m31/test"]')`);
 await until(`document.body.innerText.includes('Module Test')`);
 await shot('checkpoint-unlocked');
 const data=await evaluate(`new Promise((resolve,reject)=>{const r=indexedDB.open('daneo');r.onerror=()=>reject(r.error);r.onsuccess=async()=>{const db=r.result;const names=['knownWords','xpEvents','lessonProgress','srsCards','drillResults'];const out={};try{for(const n of names)out[n]=await new Promise((ok,no)=>{const q=db.transaction(n).objectStore(n).getAll();q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error)});db.close();resolve(out)}catch(e){reject(String(e))}}})`);
 const want=new Set(m31.wordIds),known=data.knownWords.map(k=>k.wordId);
 const missing=[...want].filter(id=>!known.includes(id)),extra=known.filter(id=>!want.has(id));
 const progress=data.lessonProgress.filter(p=>p.moduleId==='m31').length;
 if(missing.length||extra.length||progress!==lessons||data.lessonProgress.length!==lessons)
  throw Error('DB readback mismatch: '+JSON.stringify({expectedWords:want.size,knownWords:known.length,missing,extra,expectedLessons:lessons,lessonProgress:data.lessonProgress.length,m31Progress:progress}));
 await writeFile(path.join(output,'path-readback.json'),JSON.stringify({text:await evaluate('document.body.innerText'),...data},null,2));
}
