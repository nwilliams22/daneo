// BAD-609: play Lesson 1 through the real lesson screen with CDP taps.
// Reads the lesson run from IndexedDB only as an answer oracle; progress is
// never seeded. The first jamo-tile build is answered wrong on purpose to show
// it returns at the end. Writes a screenshot per step and lesson-steps.json.
import {execFileSync} from 'node:child_process';
import {writeFile,readFile} from 'node:fs/promises';
import path from 'node:path';

const CHO=['ㄱ','ㄲ','ㄴ','ㄷ','ㄸ','ㄹ','ㅁ','ㅂ','ㅃ','ㅅ','ㅆ','ㅇ','ㅈ','ㅉ','ㅊ','ㅋ','ㅌ','ㅍ','ㅎ'];
const JUNG=['ㅏ','ㅐ','ㅑ','ㅒ','ㅓ','ㅔ','ㅕ','ㅖ','ㅗ','ㅘ','ㅙ','ㅚ','ㅛ','ㅜ','ㅝ','ㅞ','ㅟ','ㅠ','ㅡ','ㅢ','ㅣ'];
const JONG=['','ㄱ','ㄲ','ㄳ','ㄴ','ㄵ','ㄶ','ㄷ','ㄹ','ㄺ','ㄻ','ㄼ','ㄽ','ㄾ','ㄿ','ㅀ','ㅁ','ㅂ','ㅄ','ㅅ','ㅆ','ㅇ','ㅈ','ㅊ','ㅋ','ㅌ','ㅍ','ㅎ'];
const SPLIT={ㄳ:'ㄱㅅ',ㄵ:'ㄴㅈ',ㄶ:'ㄴㅎ',ㄺ:'ㄹㄱ',ㄻ:'ㄹㅁ',ㄼ:'ㄹㅂ',ㄽ:'ㄹㅅ',ㄾ:'ㄹㅌ',ㄿ:'ㄹㅍ',ㅀ:'ㄹㅎ',ㅄ:'ㅂㅅ',
  ㅘ:'ㅗㅏ',ㅙ:'ㅗㅐ',ㅚ:'ㅗㅣ',ㅝ:'ㅜㅓ',ㅞ:'ㅜㅔ',ㅟ:'ㅜㅣ',ㅢ:'ㅡㅣ'};
// Tile order: compound finals split, compound vowels kept (matches wordJamo).
const tileJamo=ko=>[...ko.normalize('NFC')].flatMap(ch=>{const o=ch.charCodeAt(0)-0xac00;if(o<0||o>11171)return[];
  const f=JONG[o%28];return[CHO[Math.floor(o/588)],JUNG[Math.floor((o%588)/28)],...(f?[...(SPLIT[f]??f)]:[])];});
// Keyboard order: compound vowels split as well.
const keyJamo=ko=>[...ko.normalize('NFC')].flatMap(ch=>ch===' '?[' ']:tileJamo(ch).flatMap(j=>JUNG.includes(j)&&SPLIT[j]?[...SPLIT[j]]:[j]));
const SHIFTED={ㄲ:1,ㄸ:1,ㅃ:1,ㅆ:1,ㅉ:1,ㅒ:1,ㅖ:1};

export default async function({send,evaluate,output}) {
 const pause=(ms=400)=>new Promise(r=>setTimeout(r,ms));
 const button=t=>`[...document.querySelectorAll('button')].find(e=>!e.disabled&&e.textContent.trim().startsWith(${JSON.stringify(t)}))`;
 const exact=(scope,t)=>`[...document.querySelectorAll(${JSON.stringify(scope+' button')})].find(e=>!e.disabled&&e.textContent.trim()===${JSON.stringify(t)})`;
 async function tap(s) {
  for(let n=0;n<30;n++){if(await evaluate(`!!(${s})`))break;await pause();}
  const p=await evaluate(`(async()=>{const e=${s};if(!e)throw Error('Missing control '+${JSON.stringify(s)});e.scrollIntoView({block:'center',behavior:'instant'});await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));const b=e.getBoundingClientRect();return {x:b.x+b.width/2-(visualViewport?.offsetLeft||0),y:b.y+b.height/2-(visualViewport?.offsetTop||0)};})()`);
  await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[p]});await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await pause();
 }
 async function until(expression){for(let i=0;i<60;i++){if(await evaluate(expression))return;await pause();}throw Error('Timed out: '+expression);}
 async function shot(name){
  await evaluate(`document.fonts.ready.then(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))`);
  await pause(500);
  await writeFile(path.join(output,name+'.png'),execFileSync('adb',['-s',process.env.ANDROID_SERIAL,'exec-out','screencap','-p']));}
 const words=JSON.parse(await readFile(new URL('../src/content/words.json', import.meta.url),'utf8'));
 const confusables=JSON.parse(await readFile(new URL('../src/content/confusables.json', import.meta.url),'utf8'));
 const byId=new Map(words.map(w=>[w.id,w]));
 const readRun=()=>evaluate(`new Promise((ok,no)=>{const r=indexedDB.open('daneo');r.onerror=()=>no(String(r.error));r.onsuccess=()=>{const q=r.result.transaction('lessonRuns').objectStore('lessonRuns').getAll();q.onsuccess=()=>{r.result.close();ok(q.result.filter(x=>x.finishedAt===undefined)[0]??null)};q.onerror=()=>no(String(q.error))}})`);
 // What lettering the screen actually drew: every styled element's class and computed font.
 const lettering=()=>evaluate(`[...document.querySelectorAll('.font-hand,.font-myeongjo,.font-sign')].filter(e=>e.getBoundingClientRect().width>0).map(e=>{const c=getComputedStyle(e);return {cls:[...e.classList].find(x=>/^font-(hand|myeongjo|sign)$/.test(x)),text:e.textContent.trim(),family:c.fontFamily.split(',')[0],weight:c.fontWeight}})`);

 await tap(button("I'm brand new"));
 for(let n=0;n<20;n++){if(await evaluate("!!document.querySelector('.phone-nav')"))break;if(await evaluate(`!!(${button('Not now')})`))await tap(button('Not now'));await pause();}
 await tap(`document.querySelector('.phone-nav a[href="#/learn"]')`);
 await tap(`document.querySelector('a[href="#/learn/m1"]')`);
 await tap(`document.querySelector('a[href="#/learn/m1/lessons/1"]')`);
 await tap(button('Start or resume'));
 await until(`document.body.innerText.includes(' XP')`);
 const log=[]; let missedJamo=false;
 for(let guard=0;guard<60;guard++){
  const run=await readRun(); if(!run)break;
  const step=run.steps[run.cursor]; const w=byId.get(step.itemId);
  const n=String(run.cursor+1).padStart(2,'0');
  await pause(300);
  const entry={n:run.cursor+1,of:run.steps.length,kind:step.kind,face:step.face??null,faceWordIds:step.faceWordIds,word:w?.ko,lettering:await lettering()};
  await shot(`${n}-${step.kind}${step.face?'-'+step.face:''}`);
  if(step.kind==='meet'){await tap(button('Ready to practise'));log.push(entry);continue;}
  if(step.kind==='pairs'){for(const id of step.optionIds){const p=byId.get(id);await tap(exact('section[aria-label="Match pairs"]',p.ko));await tap(exact('section[aria-label="Match pairs"]',p.en));}}
  else if(step.kind==='tiles'){for(const c of [...w.ko.normalize('NFC')])await tap(exact('[aria-label="Available tiles"]',c===' '?'Space':c));await tap(button('Check'));}
  else if(step.kind==='jamo'){
   if(!missedJamo){missedJamo=true;entry.deliberateMiss=true;await tap(exact('[aria-label="Available letters"]',step.tileDistractors[0]));}
   else for(const j of tileJamo(w.ko))await tap(exact('[aria-label="Available letters"]',j));
   entry.built=await evaluate(`document.querySelector('[aria-label="Built word"]').textContent`);
   await shot(`${n}-jamo-built${entry.deliberateMiss?'-miss':''}`);
   await tap(button('Check'));
   entry.feedback=await evaluate(`document.querySelector('section[aria-label="Letter tiles"] > div[aria-live]').innerText`);
   await shot(`${n}-jamo-feedback${entry.deliberateMiss?'-miss':''}`);
  }
  else if(step.kind==='typing'){for(const j of keyJamo(w.ko)){if(j===' '){await tap(`document.querySelector('[aria-label="Space"]')`);continue;}
    if(SHIFTED[j])await tap(`document.querySelector('[aria-label="Shift"]')`);await tap(exact('[aria-label="Korean keyboard"]',j));}
   await tap(button('Check'));}
  else {
   const answer=step.kind==='confusable'?confusables.find(c=>c.id===step.glyphId).r:(step.kind==='pick'||step.kind==='listenPick')?w.ko:w.en;
   await tap(`[...document.querySelectorAll('.grid button')].find(e=>!e.disabled&&e.textContent.trim()===${JSON.stringify(answer)})`);
  }
  const after=await readRun();
  entry.recordedCorrect=after?after.answers.at(-1)?.correct:'finished';
  log.push(entry);
  await tap(button('Next'));
 }
 await until(`document.body.innerText.includes('XP earned')`);
 await shot('99-reward');
 await writeFile(path.join(output,'lesson-steps.json'),JSON.stringify({log,rewardText:await evaluate('document.body.innerText')},null,2));
 const jamo=log.filter(e=>e.kind==='jamo');
 if(jamo.length!==2||jamo[0].recordedCorrect!==false||jamo[1].recordedCorrect!==true)throw Error('Jamo step did not miss-then-retry: '+JSON.stringify(jamo));
 if(!log.some(e=>e.lettering.length))throw Error('No styled lettering on screen');
}
