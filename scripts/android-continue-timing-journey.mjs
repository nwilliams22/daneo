// BAD-864 QA evidence script (not product code): import SEED_FILE through Settings > Import, then time Today, lesson start and each lesson Continue. Derived from the BAD-857 play journey: play Module 1 lessons 1..N
// through the real lesson screen with CDP touch taps, so a word lesson's
// "Words into phrases" steps and the "Put it together" lesson (lesson 5) are
// seen on a real device. The lesson run is read from IndexedDB only as an
// answer oracle; progress is never seeded. Writes a screenshot per phrase /
// build / role step, lesson-steps.json (prompt text), and a module-path shot
// after every lesson. LESSONS=5 plays lessons 1..5 (default).
import {execFileSync} from 'node:child_process';
import {writeFile,readFile} from 'node:fs/promises';
import {readFileSync} from 'node:fs';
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
 const linkTxt=t=>`[...document.querySelectorAll('a,button')].find(e=>e.textContent.trim().startsWith(${JSON.stringify(t)}))`;
 const exact=(scope,t)=>`[...document.querySelectorAll(${JSON.stringify(scope+' button')})].find(e=>!e.disabled&&e.textContent.trim()===${JSON.stringify(t)})`;
 async function tap(s) {
  for(let n=0;n<60;n++){if(await evaluate(`!!(${s})`))break;await pause(200);}
  const p=await evaluate(`(async()=>{const e=${s};if(!e)throw Error('Missing control '+${JSON.stringify(s)});e.scrollIntoView({block:'center',behavior:'instant'});await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));const b=e.getBoundingClientRect();return {x:b.x+b.width/2-(visualViewport?.offsetLeft||0),y:b.y+b.height/2-(visualViewport?.offsetTop||0)};})()`);
  await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[p]});await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await pause(60);
 }
 async function shot(name){await pause(300);const png=execFileSync('adb',['-s',process.env.ANDROID_SERIAL,'exec-out','screencap','-p'],{maxBuffer:1<<26});await writeFile(path.join(output,name+'.png'),png);}
 const [words,confusables,phrases,sentences]=await Promise.all([rd('words.json'),rd('confusables.json'),rd('phrases.json'),rd('sentences.json')]);
 const byId=new Map(words.map(w=>[w.id,w]));
 const readRun=()=>evaluate(`new Promise((ok,no)=>{const r=indexedDB.open('daneo');r.onerror=()=>no(String(r.error));r.onsuccess=()=>{const q=r.result.transaction('lessonRuns').objectStore('lessonRuns').getAll();q.onsuccess=()=>{r.result.close();ok(q.result.filter(x=>x.finishedAt===undefined)[0]??null)};q.onerror=()=>no(String(q.error))}})`);
 const count=()=>evaluate(`new Promise((ok,no)=>{const r=indexedDB.open('daneo');r.onsuccess=()=>{const t=r.result.transaction(['drillResults','srsCards'],'readonly');const a=t.objectStore('drillResults').count(),b=t.objectStore('srsCards').count();t.oncomplete=()=>{r.result.close();ok({drills:a.result,cards:b.result})}}})`);
 const text=()=>evaluate('document.body.innerText');
 const seed=await readFile(process.env.SEED_FILE,'utf8');
 const steps=Number(process.env.STEPS||12);
 const res={seed:process.env.SEED_FILE,commit:process.env.COMMIT||'?',load:readFileSync('/proc/loadavg','utf8').trim(),times:{}};
 // In-page stopwatch: time from a trigger until a predicate holds, measured with performance.now in the WebView.
 await evaluate(`window.__timeUntil=(pred,max)=>new Promise(ok=>{const t0=performance.now();const f=()=>{try{if(pred()){return ok(performance.now()-t0)}}catch{}if(performance.now()-t0>max)return ok(-1);requestAnimationFrame(f)};f()})`);
 // Settings > Import through the real file input
 if(await evaluate(`!!(${button("I'm brand new")})`))await tap(button("I'm brand new"));
 await until0();
 async function until0(){for(let i=0;i<60;i++){if(await evaluate(`!!document.querySelector('a[href="#/settings"]')`))return;if(await evaluate(`!!(${button('Not now')})`))await tap(button('Not now'));await pause(500);}}
 await evaluate(`location.hash='#/settings'`);
 for(let i=0;i<60&&!await evaluate(`!!document.querySelector('input[type=file]')`);i++)await pause(500);
 await shot('settings');
 const imp=await evaluate(`(async()=>{window.confirm=()=>true;const inp=document.querySelector('input[type=file]');const f=new File([${JSON.stringify(seed)}],'seed.json',{type:'application/json'});const dt=new DataTransfer();dt.items.add(f);inp.files=dt.files;const t0=performance.now();inp.dispatchEvent(new Event('change',{bubbles:true}));while(!document.body.innerText.includes('Restored')&&performance.now()-t0<12000)await new Promise(r=>setTimeout(r,50));return {ms:performance.now()-t0,status:(document.body.innerText.match(/Restored[^\\n]*/)||[document.body.innerText.slice(-600)])[0]}})()`);
 res.import=imp; res.counts=await count();
 await writeFile(path.join(output,'result.json'),JSON.stringify(res,null,2));
 // Today render (hash navigation away and back, 5 times)
 const today=[];
 for(let i=0;i<5;i++){
  await evaluate(`location.hash='#/learn'`);await pause(700);
  today.push(await evaluate(`(()=>{location.hash='#/';return window.__timeUntil(()=>document.body.innerText.includes('Continue ·')||document.body.innerText.includes('Review only')||document.body.innerText.includes('Start '),60000)})()`));
 }
 res.times.todayMs=today; await shot('today');
 res.todayText=(await text()).split('\n').filter(Boolean).slice(0,40);
 // Review only
 const rev=[];
 for(let i=0;i<3;i++){
  await evaluate(`location.hash='#/'`);await pause(900);
  if(!await evaluate(`!!(${linkTxt('Review only')})`))break;
  await evaluate(`(()=>{window.__r=null;const b=${linkTxt('Review only')};b.click();window.__p=window.__timeUntil(()=>location.hash!=='#/'&&document.body.innerText.length>50,60000)})()`);
  rev.push(await evaluate(`window.__p`));await pause(500);await shot('review-'+i);
 }
 res.times.reviewMs=rev;
 await evaluate(`location.hash='#/'`);await pause(900);
 // Lesson: Today's Continue/Start card -> lesson screen
 const startSel=`[...document.querySelectorAll('a,button')].find(e=>/^(Continue lesson|Start or resume|Start .* anyway)/.test(e.textContent.trim()))`;
 res.lessonEntry=await evaluate(`!!(${startSel})`);
 if(!res.lessonEntry){ // go through the module card
  await tap(`[...document.querySelectorAll('a,button')].find(e=>/Continue|Start/.test(e.textContent.trim())&&/Module|M\\d|Continue ·/.test(e.closest('section,div')?.textContent||''))`);
  await pause(800);
 }
 await shot('lesson-entry'); res.entryText=(await text()).split('\n').filter(Boolean).slice(0,30);
 await writeFile(path.join(output,'result.json'),JSON.stringify(res,null,2));
 if(!await evaluate(`!!(${startSel})`)) throw Error('no lesson entry control; see entry text');
 await evaluate(`${startSel}.click()`);
 for(let i=0;i<40&&!await evaluate(`!!(${button('Start or resume')})`);i++)await pause(250);
 await shot('lesson-page');
 await evaluate(`(()=>{const b=${button('Start or resume')};window.__p=window.__timeUntil(()=>![...document.querySelectorAll('button')].some(e=>e.textContent.trim().startsWith('Start or resume')),60000);b.click()})()`);
 res.times.lessonStartMs=await evaluate(`window.__p`);
 const cont=[],log=[];
 try{ for(let guard=0;guard<steps;guard++){
  const run=await readRun(); if(!run)break;
  const step=run.steps[run.cursor]; const w=byId.get(step.itemId);
  const n='s'+(run.cursor+1)+'-'+step.kind;const entry={n:run.cursor+1,kind:step.kind}; const interesting=false;
  await pause(300);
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
  log.push(entry);
  // time Continue: click -> the Continue button is gone and the next step is shown
  const cb=await evaluate(`!!(${button('Continue')})`);
  if(!cb){entry.noContinue=true;continue;}
  const ms=await evaluate(`(()=>{const b=${button('Continue')};const p=window.__timeUntil(()=>!([...document.querySelectorAll('button')].some(e=>e.textContent.trim().startsWith('Continue')))||!!document.querySelector('section[aria-label="Lesson complete"]'),120000);b.click();return p})()`);
  cont.push(ms);entry.continueMs=ms;
  await pause(300);
 }
 }catch(e){res.stepError=String(e).slice(0,300);}
 res.times.continueMs=cont; res.log=log; res.counts2=await count();
 await writeFile(path.join(output,'result.json'),JSON.stringify(res,null,2));
}
