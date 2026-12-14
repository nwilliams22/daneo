// QA evidence script (not product code), BAD-864: write synthetic Daneo backups (owner-like ~1k drills, heavy ~10k) for Settings > Import. Usage: node scripts/qa-seed-history.mjs REPO_ROOT OUT_DIR CURRICULUM_VERSION
import {readFileSync,writeFileSync} from 'node:fs';
const root=process.argv[2], out=process.argv[3];
const mods=JSON.parse(readFileSync(root+'/src/content/modules.json','utf8')).sort((a,b)=>a.order-b.order);
let s=1;const rnd=()=>(s=(s*1664525+1013904223)>>>0)/2**32;
const DAY=864e5, NOW=Date.now();
function build(name,{nMods,days,drills,due,curr}){
  const use=mods.slice(0,nMods);
  const words=use.flatMap(m=>m.wordIds), phr=use.flatMap(m=>(m.lessons||[]).flatMap(l=>l.phraseIds||[]));
  const items=[...words.map(id=>({id,kind:'word'})),...words.slice(0,Math.floor(words.length/2)).map(id=>({id,kind:'typing'})),...phr.map(id=>({id,kind:'phrase'}))];
  const fmts=['recognise','recall','listen','type'];
  const dr=[];
  for(let i=0;i<drills;i++){const it=items[Math.floor(rnd()*items.length)];
    const at=NOW-DAY*days+Math.floor((i/drills)*DAY*days)+Math.floor(rnd()*36e5);
    dr.push({itemId:it.id,kind:it.kind,correct:rnd()<0.82,at,format:it.kind==='phrase'?'build':fmts[Math.floor(rnd()*4)]});}
  const cards=items.filter(i=>i.kind!=='phrase'||true).map((it,k)=>({itemId:it.id,kind:it.kind,interval:1+Math.floor(rnd()*20),ease:5,due:k<due?NOW-Math.floor(rnd()*2*DAY)-1000:NOW+DAY*(1+Math.floor(rnd()*20)),lapses:0,stability:1+rnd()*25,reps:3,state:2,lastReview:NOW-DAY*2}));
  const lp=use.flatMap(m=>(m.lessons||[]).map((l,i)=>({lessonId:`${m.id}:lesson:${i+1}`,moduleId:m.id,stars:3,attempts:1,at:NOW-DAY*days/2})));
  const snap={version:1,exportedAt:NOW,curriculum:curr,settings:{romanizationVisible:true,theme:'system',audioEnabled:true,speechRate:0.9,dailyGoal:50,onboardingDone:true,hangulDone:true},
   tables:{knownWords:words.map((w,i)=>({wordId:w,learnedAt:NOW-DAY*days+i*1e5})),drillResults:dr,srsCards:cards,savedTranslations:[],moduleTests:[],lessonRuns:[],lessonProgress:lp,xpEvents:Array.from({length:days*5},(_,i)=>({id:'x'+i,amount:20,at:NOW-DAY*days+i*DAY/5}))}};
  writeFileSync(`${out}/${name}.json`,JSON.stringify(snap));
  console.log(name,{words:words.length,drills:dr.length,cards:cards.length,dueCards:cards.filter(c=>c.due<NOW).length,lessonProgress:lp.length});
}
build('owner-like',{nMods:4,days:10,drills:1000,due:50,curr:+process.argv[4]});
build('heavy',{nMods:14,days:60,drills:10000,due:150,curr:+process.argv[4]});
