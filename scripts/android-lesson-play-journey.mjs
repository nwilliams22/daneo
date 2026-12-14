// BAD-857 QA evidence script (not product code): play Module 1 lessons 1..N
// through the real lesson screen with CDP touch taps, so a word lesson's
// "Words into phrases" steps and the "Put it together" lesson (lesson 5) are
// seen on a real device. The lesson run is read from IndexedDB only as an
// answer oracle; progress is never seeded. Writes a screenshot per phrase /
// build / role step, lesson-steps.json (prompt text), and a module-path shot
// after every lesson. LESSONS=5 plays lessons 1..5 (default).
import {execFileSync} from 'node:child_process';
import {writeFile,readFile} from 'node:fs/promises';
import path from 'node:path';

const CHO=['ㄱ','ㄲ','ㄴ','ㄷ','ㄸ','ㄹ','ㅁ','ㅂ','ㅃ','ㅅ','ㅆ','ㅇ','ㅈ','ㅉ','ㅊ','ㅋ','ㅌ','ㅍ','ㅎ'];
const JUNG=['ㅏ','ㅐ','ㅑ','ㅒ','ㅓ','ㅔ','ㅕ','ㅖ','ㅗ','ㅘ','ㅙ','ㅚ','ㅛ','ㅜ','ㅝ','ㅞ','ㅟ','ㅠ','ㅡ','ㅢ','ㅣ'];
const JONG=['','ㄱ','ㄲ','ㄳ','ㄴ','ㄵ','ㄶ','ㄷ','ㄹ','ㄺ','ㄻ','ㄼ','ㄽ','ㄾ','ㄿ','ㅀ','ㅁ','ㅂ','ㅄ','ㅅ','ㅆ','ㅇ','ㅈ','ㅊ','ㅋ','ㅌ','ㅍ','ㅎ'];
const SPLIT={ㄳ:'ㄱㅅ',ㄵ:'ㄴㅈ',ㄶ:'ㄴㅎ',ㄺ:'ㄹㄱ',ㄻ:'ㄹㅁ',ㄼ:'ㄹㅂ',ㄽ:'ㄹㅅ',ㄾ:'ㄹㅌ',ㄿ:'ㄹㅍ',ㅀ:'ㄹㅎ',ㅄ:'ㅂㅅ',
  ㅘ:'ㅗㅏ',ㅙ:'ㅗㅐ',ㅚ:'ㅗㅣ',ㅝ:'ㅜㅓ',ㅞ:'ㅜㅔ',ㅟ:'ㅜㅣ',ㅢ:'ㅡㅣ'};
const tileJamo=ko=>[...ko.normalize('NFC')].flatMap(ch=>{const o=ch.charCodeAt(0)-0xac00;if(o<0||o>11171)return[];
  const f=JONG[o%28];return[CHO[Math.floor(o/588)],JUNG[Math.floor((o%588)/28)],...(f?[...(SPLIT[f]??f)]:[])];});
const keyJamo=ko=>[...ko.normalize('NFC')].flatMap(ch=>ch===' '?[' ']:tileJamo(ch).flatMap(j=>JUNG.includes(j)&&SPLIT[j]?[...SPLIT[j]]:[j]));
const SHIFTED={ㄲ:1,ㄸ:1,ㅃ:1,ㅆ:1,ㅉ:1,ㅒ:1,ㅖ:1};
const rd=f=>readFile(new URL('../src/content/'+f,import.meta.url),'utf8').then(JSON.parse);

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
  // LINUX_QA_DISPLAY (e.g. :7): the Linux desktop run captures that X screen instead of the emulator.
  const png=process.env.LINUX_QA_DISPLAY
   ?execFileSync('import',['-window','root','png:-'],{env:{...process.env,DISPLAY:process.env.LINUX_QA_DISPLAY},maxBuffer:1<<26})
   :execFileSync('adb',['-s',process.env.ANDROID_SERIAL,'exec-out','screencap','-p']);
  await writeFile(path.join(output,name+'.png'),png);}
 const [words,confusables,phrases,sentences]=await Promise.all([rd('words.json'),rd('confusables.json'),rd('phrases.json'),rd('sentences.json')]);
 const byId=new Map(words.map(w=>[w.id,w]));
 const readRun=()=>evaluate(`new Promise((ok,no)=>{const r=indexedDB.open('daneo');r.onerror=()=>no(String(r.error));r.onsuccess=()=>{const q=r.result.transaction('lessonRuns').objectStore('lessonRuns').getAll();q.onsuccess=()=>{r.result.close();ok(q.result.filter(x=>x.finishedAt===undefined)[0]??null)};q.onerror=()=>no(String(q.error))}})`);
 const text=()=>evaluate('document.body.innerText');
 const last=Number(process.env.LESSONS||5);
 const all={};

 await tap(button("I'm brand new"));
 for(let n=0;n<20;n++){if(await evaluate("!!document.querySelector('.phone-nav,nav')"))break;if(await evaluate(`!!(${button('Not now')})`))await tap(button('Not now'));await pause();}
 await tap(`document.querySelector('a[href="#/learn"]')`);
 await tap(`document.querySelector('a[href="#/learn/m1"]')`);
 await shot('m1-path-before');

 for(let L=1;L<=last;L++){
  await until(`!!document.querySelector('a[href="#/learn/m1/lessons/${L}"]')`);
  await tap(`document.querySelector('a[href="#/learn/m1/lessons/${L}"]')`);
  const title=await evaluate(`document.querySelector('h1,h2')?.textContent`);
  await tap(button('Start or resume'));
  await until(`document.body.innerText.includes(' XP')`);
  const log=[];
  for(let guard=0;guard<120;guard++){
   const run=await readRun(); if(!run)break;
   const step=run.steps[run.cursor]; const w=byId.get(step.itemId);
   const n=`L${L}-${String(run.cursor+1).padStart(2,'0')}-${step.kind}`;
   await pause(300);
   const heading=await evaluate(`document.querySelector('p.uppercase')?.textContent??null`);
   const entry={lesson:L,n:run.cursor+1,of:run.steps.length,kind:step.kind,heading,item:step.itemId};
   const interesting=['phraseMeet','build','role'].includes(step.kind);
   if(interesting){entry.screen=(await text()).split('\n').filter(Boolean).slice(0,14);await shot(n);}
   if(step.kind==='meet'){await tap(button('Practice'));log.push(entry);continue;}
   if(step.kind==='phraseMeet'){await tap(button('Build it'));log.push(entry);continue;}
   if(step.kind==='build'){
    const ph=phrases.find(p=>p.id===step.itemId);const s=sentences.find(s=>s.id===step.itemId);
    const blocks=ph?ph.ko:s.ko.map(c=>c.t).filter(Boolean);
    entry.blocks=blocks;
    for(const b of blocks)await tap(exact('[aria-label="Available blocks"]',b));
    entry.built=await evaluate(`[...document.querySelectorAll('[aria-label="Your answer"] button')].map(b=>b.textContent.trim()).join(' ')`);
    if(interesting)await shot(n+'-built');
    await tap(button('Check'));
    entry.feedback=await evaluate(`document.querySelector('section[aria-label^="Build the"] div[aria-live]')?.innerText??null`);
    await shot(n+'-feedback');
   } else if(step.kind==='role'){
    const s=sentences.find(s=>s.id===step.itemId);
    const chunks=s.ko.filter(c=>c.t);
    for(const [i,c] of chunks.entries()){
     if(['subject','object','place','verb'].includes(c.role)){
      await tap(`[...document.querySelectorAll('div.flex-wrap > button')][${i}]`);
      await tap(`[...document.querySelectorAll('div.grid.grid-cols-4 > button')].find(b=>b.textContent.trim().startsWith(${JSON.stringify(c.role)}))`);}}
    await tap(button('Check labels'));
    entry.feedback=await text();
    await shot(n+'-feedback');
   } else if(step.kind==='pairs'){for(const id of step.optionIds){const p=byId.get(id);await tap(exact('section[aria-label="Match pairs"]',p.ko));await tap(exact('section[aria-label="Match pairs"]',p.en));}}
   else if(step.kind==='tiles'){for(const c of [...w.ko.normalize('NFC')])await tap(exact('[aria-label="Available tiles"]',c===' '?'Space':c));await tap(button('Check'));}
   else if(step.kind==='jamo'){for(const j of tileJamo(w.ko))await tap(exact('[aria-label="Available letters"]',j));await tap(button('Check'));}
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
   await tap(button('Continue'));
  }
  await until(`!!document.querySelector('section[aria-label="Lesson complete"]')`);
  await shot(`L${L}-reward`);
  all[L]={title,log,reward:await text()};
  await writeFile(path.join(output,'lesson-steps.json'),JSON.stringify(all,null,2));
  await tap(`[...document.querySelectorAll('a')].find(a=>a.textContent.trim()==='Continue')`);
  await until(`!!document.querySelector('ol[aria-label="Lesson path"]')`);
  await shot(`L${L}-path-after`);
 }
 all.finalPath=await text();
 await writeFile(path.join(output,'lesson-steps.json'),JSON.stringify(all,null,2));
}
