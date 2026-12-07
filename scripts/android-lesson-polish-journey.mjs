// BAD-630: play Lesson 1 through the real lesson screen with CDP taps and
// record what the owner asked to see:
//  1. answer sounds: window.__daneoSfxLog (start + ended per sound, with the
//     asset id and decoded duration), also echoed to logcat as [DaneoSFX];
//  2. the word introductions: each Meet button's label and "New word n of N";
//  3. US English: no British spelling left in the visible text;
//  4. layout: how far the lowest control sits from the bottom of the screen;
//  5. progress bar, feedback sheet, combo, retry label and the summary.
// The lesson run in IndexedDB is read only as an answer oracle; progress is
// never seeded. One choice step and the first jamo build are answered wrong on
// purpose, so the "Let's try that again" step and the red sheet appear.
// Set LESSON_JOURNEY_LEGACY=1 to drive a build from before BAD-630
// (old button labels, inline feedback) for the "before" screenshots.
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
const BRITISH=/\b(practis\w*|recognis\w*|colour\w*|favourit\w*|centre\w*|romanis\w*)\b/gi;

export default async function({send,evaluate,output}) {
 const legacy=process.env.LESSON_JOURNEY_LEGACY==='1';
 const pause=(ms=350)=>new Promise(r=>setTimeout(r,ms));
 const button=t=>`[...document.querySelectorAll('button,a')].find(e=>!e.disabled&&e.textContent.trim().startsWith(${JSON.stringify(t)}))`;
 const exact=(scope,t)=>`[...document.querySelectorAll(${JSON.stringify(scope+' button')})].find(e=>!e.disabled&&e.textContent.trim()===${JSON.stringify(t)})`;
 async function tap(s) {
  for(let n=0;n<30;n++){if(await evaluate(`!!(${s})`))break;await pause();}
  const p=await evaluate(`(async()=>{const e=${s};if(!e)throw Error('Missing control '+${JSON.stringify(s)});const r0=e.getBoundingClientRect();if(r0.top<0||r0.bottom>innerHeight)e.scrollIntoView({block:'center',behavior:'instant'});await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));const b=e.getBoundingClientRect();return {x:b.x+b.width/2-(visualViewport?.offsetLeft||0),y:b.y+b.height/2-(visualViewport?.offsetTop||0)};})()`);
  await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[p]});await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await pause();
 }
 // A tap with no settle time, for catching short feedback flashes.
 async function tapFast(s){
  const p=await evaluate(`(()=>{const e=${s};if(!e)throw Error('Missing control');const b=e.getBoundingClientRect();return {x:b.x+b.width/2,y:b.y+b.height/2};})()`);
  await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[p]});await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await pause(60);
 }
 async function until(expression,tries=60){for(let i=0;i<tries;i++){if(await evaluate(expression))return;await pause();}throw Error('Timed out: '+expression);}
 async function shot(name){
  await evaluate(`document.fonts.ready.then(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))`);
  await pause(450);
  await writeFile(path.join(output,name+'.png'),execFileSync('adb',['-s',process.env.ANDROID_SERIAL,'exec-out','screencap','-p']));}
 // Lowest visible control vs the viewport: the empty band under the exercise.
 const layout=()=>evaluate(`(()=>{const vis=[...document.querySelectorAll('main button, main a, main [role=status]')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&getComputedStyle(e).visibility!=='hidden'});
  const bottom=Math.max(...vis.map(e=>e.getBoundingClientRect().bottom));const nav=document.querySelector('.phone-nav');const navTop=nav&&getComputedStyle(nav).display!=='none'?nav.getBoundingClientRect().top:innerHeight;
  return {viewport:[innerWidth,innerHeight],lowestControlBottom:Math.round(bottom),usableBottom:Math.round(navTop),emptyBelow:Math.round(navTop-bottom),
   koreanPx:Math.max(0,...[...document.querySelectorAll('main *')].filter(e=>/[가-힣]/.test(e.textContent)&&e.children.length===0&&e.getBoundingClientRect().width>0).map(e=>parseFloat(getComputedStyle(e).fontSize))),
   minChoiceHeight:Math.min(...[...document.querySelectorAll('.quiz-options button')].map(e=>Math.round(e.getBoundingClientRect().height)),9999)}})()`);
 const words=JSON.parse(await readFile(new URL('../src/content/words.json', import.meta.url),'utf8'));
 const confusables=JSON.parse(await readFile(new URL('../src/content/confusables.json', import.meta.url),'utf8'));
 const byId=new Map(words.map(w=>[w.id,w]));
 const readRun=()=>evaluate(`new Promise((ok,no)=>{const r=indexedDB.open('daneo');r.onerror=()=>no(String(r.error));r.onsuccess=()=>{const q=r.result.transaction('lessonRuns').objectStore('lessonRuns').getAll();q.onsuccess=()=>{r.result.close();ok(q.result.filter(x=>x.finishedAt===undefined)[0]??null)};q.onerror=()=>no(String(q.error))}})`);
 const british=new Set();
 const scanSpelling=async()=>{for(const m of (await evaluate('document.body.innerText')).match(BRITISH)??[])british.add(m);};

 await tap(button("I'm brand new"));
 for(let n=0;n<20;n++){if(await evaluate("!!document.querySelector('.phone-nav')"))break;if(await evaluate(`!!(${button('Not now')})`))await tap(button('Not now'));await pause();}
 await scanSpelling();
 await tap(`document.querySelector('.phone-nav a[href="#/settings"]')`);
 await until(`document.body.innerText.includes('Sound effects')||${legacy}`);
 await shot('00-settings'); await scanSpelling();
 const settingsText=await evaluate('document.body.innerText');
 await tap(`document.querySelector('.phone-nav a[href="#/learn"]')`);
 await tap(`document.querySelector('a[href="#/learn/m1"]')`);
 await tap(`document.querySelector('a[href="#/learn/m1/lessons/1"]')`);
 await shot('01-lesson-start'); await scanSpelling();
 await tap(button('Start or resume'));
 await until(`document.body.innerText.includes(' XP')`);
 const log=[]; let missedJamo=false, missedChoice=false, missedPair=false; const seenKinds=new Set();
 for(let guard=0;guard<90;guard++){
  const run=await readRun(); if(!run)break;
  const step=run.steps[run.cursor]; const w=byId.get(step.itemId);
  const n=String(run.cursor+1).padStart(2,'0');
  await pause(300);
  const tag=`${n}-${step.intro?'intro-':''}${step.kind}`;
  const entry={n:run.cursor+1,of:run.steps.length,kind:step.kind,intro:!!step.intro,word:w?.ko,
   heading:await evaluate(`document.querySelector('.lesson-screen p.uppercase')?.textContent??null`),
   progress:await evaluate(`document.querySelector('[role=progressbar]')?.getAttribute('aria-valuenow')??null`),
   layout:await layout()};
  const first=!seenKinds.has(step.kind+(step.intro?'-intro':'')); seenKinds.add(step.kind+(step.intro?'-intro':''));
  if(first||entry.heading?.includes('again'))await shot(tag);
  await scanSpelling();
  if(step.kind==='meet'){
   entry.button=await evaluate(`[...document.querySelectorAll('main button')].map(b=>b.textContent.trim()).find(t=>/^(Next word|Practice|Practise|Start practice|Ready to)/.test(t))??null`);
   entry.introLabel=await evaluate(`[...document.querySelectorAll('main p')].map(p=>p.textContent.trim()).find(t=>/^New word \\d+ of \\d+$/i.test(t))??null`);
   await tap(button(entry.button.replace(/\s*\(Enter\)$/,'')));log.push(entry);continue;}
  if(step.kind==='pairs'){
   const sec='section[aria-label="Match pairs"]';
   // Owner addition: one wrong pair first. Capture the flash straight away
   // through CDP (screencap is too slow for a 450 ms flash).
   const quick=async(name)=>{const r=await send('Page.captureScreenshot',{format:'png'});await writeFile(path.join(output,name+'.png'),Buffer.from(r.data,'base64'));};
   const flashState=()=>evaluate(`[...document.querySelectorAll('[data-pair]')].map(e=>({text:e.textContent.trim(),pair:e.dataset.pair}))`);
   const ids=step.optionIds; const sfxBefore=(await evaluate('window.__daneoSfxLog?.length??0'));
   if(!legacy&&!missedPair&&ids.length>1){
    missedPair=true;
    const a=byId.get(ids[0]),b=byId.get(ids[1]);
    await tap(exact(sec,a.ko)); await tapFast(exact(sec,b.en));
    entry.pairMiss={flash:await flashState(),text:await evaluate(`document.querySelector('${sec}').innerText`)};
    await quick(`${n}-pairs-wrong-flash`);
    await pause(600);
   }
   for(const [i,id] of ids.entries()){const p=byId.get(id);await tap(exact(sec,p.ko));
    if(i===0&&!legacy){await tapFast(exact(sec,p.en));entry.pairRight={flash:await flashState()};await quick(`${n}-pairs-right-flash`);await pause(500);}
    else await tap(exact(sec,p.en));}
   entry.pairSfx=(await evaluate('window.__daneoSfxLog??[]')).slice(sfxBefore).filter(e=>e.event==='start').map(e=>e.id);
  }
  else if(step.kind==='tiles'){for(const c of [...w.ko.normalize('NFC')])await tap(exact('[aria-label="Available tiles"]',c===' '?'Space':c));await tap(button('Check'));}
  else if(step.kind==='jamo'){
   if(!missedJamo){missedJamo=true;entry.deliberateMiss=true;await tap(exact('[aria-label="Available letters"]',step.tileDistractors[0]));}
   else for(const j of tileJamo(w.ko))await tap(exact('[aria-label="Available letters"]',j));
   await tap(button('Check'));
  }
  else if(step.kind==='typing'){for(const j of keyJamo(w.ko)){if(j===' '){await tap(`document.querySelector('[aria-label="Space"]')`);continue;}
    if(SHIFTED[j])await tap(`document.querySelector('[aria-label="Shift"]')`);await tap(exact('[aria-label="Korean keyboard"]',j));}
   await tap(button('Check'));}
  else if(step.kind==='role'){
   // Sentence labelling: not under test here; any label then check.
   await tap(`document.querySelector('[aria-label*="label" i] button, section button:not([disabled])')`);
   await tap(button('Check'));
  }
  else {
   let answer=step.kind==='confusable'?confusables.find(c=>c.id===step.glyphId).r:(step.kind==='pick'||step.kind==='listenPick')?w.ko:w.en;
   if(!missedChoice&&!step.intro&&step.kind==='meaning'){missedChoice=true;entry.deliberateMiss=true;answer=byId.get(step.optionIds.find(id=>id!==step.itemId)).en;}
   await tap(`[...document.querySelectorAll('.grid button')].find(e=>!e.disabled&&e.textContent.trim()===${JSON.stringify(answer)})`);
  }
  await pause(500);
  const after=await readRun();
  entry.recordedCorrect=after?after.answers.at(-1)?.correct:'finished';
  entry.sheet=await evaluate(`(()=>{const s=document.querySelector('.answer-sheet');if(!s)return null;const r=s.getBoundingClientRect();return {kind:s.dataset.feedback,top:Math.round(r.top),bottom:Math.round(r.bottom),text:s.innerText.slice(0,160)}})()`);
  entry.combo=await evaluate(`document.querySelector('.combo-badge')?.textContent??null`);
  entry.progressAfterAnswer=await evaluate(`document.querySelector('[role=progressbar]')?.getAttribute('aria-valuenow')??null`);
  if(first||entry.deliberateMiss||entry.heading?.includes('again')||(entry.combo&&!log.some(e=>e.combo)))await shot(`${tag}-answered${entry.deliberateMiss?'-miss':''}`);
  log.push(entry);
  await tap(button(legacy?'Next':'Continue'));
 }
 await until(`document.body.innerText.includes('XP')&&!!document.querySelector('[aria-label="Lesson complete"]')`);
 await shot('98-summary-burst');
 await pause(1500); await shot('99-summary');
 await scanSpelling();
 const sfx=await evaluate('window.__daneoSfxLog??[]');
 const summary=await evaluate(`document.querySelector('[aria-label="Lesson complete"]').innerText`);
 await writeFile(path.join(output,'lesson-polish.json'),JSON.stringify({legacy,log,sfx,summary,settingsText,british:[...british]},null,2));
 if(legacy)return;
 // Assertions for the new build.
 const fail=m=>{throw Error(m);};
 const meets=log.filter(e=>e.kind==='meet');
 if(meets.some(e=>!e.introLabel))fail('Meet card without "New word n of N": '+JSON.stringify(meets));
 if(meets.some(e=>/Ready to/.test(e.button)))fail('Old "Ready to practise" label still shown');
 if(!meets.every((e,i)=>{const nx=log[log.indexOf(e)+1];return nx&&(nx.kind==='meet'?/^Next word/.test(e.button):nx.intro?/^Practice /.test(e.button):/^Start practice/.test(e.button));}))fail('A Meet button does not say what comes next: '+JSON.stringify(meets.map(m=>m.button)));
 if(british.size)fail('British spelling on screen with US selected: '+[...british].join(', '));
 for(const id of ['correct','incorrect','complete']){
  if(!sfx.some(e=>e.event==='start'&&e.id===id))fail('No start event for sound '+id);
  if(!sfx.some(e=>e.event==='ended'&&e.id===id))fail('No ended event for sound '+id);
 }
 if(!log.some(e=>e.sheet?.kind==='wrong'))fail('No red feedback sheet seen');
 if(!log.some(e=>e.heading?.toLowerCase().includes("let's try that again")))fail('No "Let\'s try that again" step');
 if(!log.some(e=>e.combo))fail('No combo badge seen');
 const pairs=log.find(e=>e.kind==='pairs'&&e.pairMiss);
 if(!pairs)fail('No wrong pair was tried');
 if(!pairs.pairMiss.flash.some(f=>f.pair==='wrong'))fail('Wrong pair did not flash red: '+JSON.stringify(pairs.pairMiss));
 if(/means|The answer|You picked/.test(pairs.pairMiss.text))fail('Wrong pair revealed the answer: '+pairs.pairMiss.text);
 if(!pairs.pairRight?.flash.some(f=>f.pair==='right'))fail('Right pair did not flash green');
 if(pairs.pairSfx[0]!=='incorrect'||!pairs.pairSfx.slice(1).every(id=>id==='correct'))fail('Pair sounds wrong: '+pairs.pairSfx);
 if(!/Accuracy/i.test(summary)||!/Time/i.test(summary)||!/streak/i.test(summary))fail('Summary is missing stats: '+summary);
}
