// Optional seeded upgrade mode for android-upgrade-before/after.mjs.
// Before: SEED_FILE is a qa-seed-history backup made from PREV_REPO's content.
// After: keep SEED_FILE set, P1_STATE points to p1-state.json, NEW_REPO is current.
// Imports via Settings; database access below is read-only evidence.
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import { helpers, STORES } from './android-upgrade-common.mjs';

async function snapshot(evaluate) {
  return evaluate(`new Promise((ok,no)=>{const r=indexedDB.open('daneo');r.onerror=()=>no(String(r.error));r.onsuccess=()=>{const d=r.result;const names=${JSON.stringify(STORES)};const t=d.transaction(names,'readonly');const out={};for(const n of names){const q=t.objectStore(n).getAll();q.onsuccess=()=>out[n]=q.result;}t.oncomplete=()=>{d.close();ok(out)};t.onerror=()=>no(String(t.error));}})`);
}

export async function beforeSeeded(client) {
  const { evaluate, output } = client;
  const h = helpers(client);
  await h.tap(h.button("I'm brand new"));
  for (let i = 0; i < 60; i++) {
    if (await evaluate(`!!document.querySelector('.phone-nav')`)) break;
    if (await evaluate(`!!(${h.button('Not now')})`)) await h.tap(h.button('Not now'));
    await h.pause();
  }
  await h.tap(h.nav('/settings'));
  await h.until(`!!document.querySelector('input[type=file]')`, 'backup import');
  const seed = await readFile(process.env.SEED_FILE, 'utf8');
  await evaluate(`(()=>{window.confirm=()=>true;const input=document.querySelector('input[type=file]');const dt=new DataTransfer();dt.items.add(new File([${JSON.stringify(seed)}],'owner-like.json',{type:'application/json'}));input.files=dt.files;input.dispatchEvent(new Event('change',{bubbles:true}));})()`);
  await h.until(`document.body.innerText.includes('Restored')`, 'backup restored');
  await h.shot('p1-imported');
  await h.tap(h.nav('/today'));
  await h.pause(1500);
  await h.shot('p1-today');
  const tables = await snapshot(evaluate);
  assert.equal(tables.drillResults.length, 1000);
  for (const name of ['knownWords', 'srsCards', 'lessonProgress', 'xpEvents']) assert.ok(tables[name].length, name + ' must be populated');
  await writeFile(path.join(output, 'p1-state.json'), JSON.stringify({ counts: await h.counts(), tables }, null, 2));
}

export async function afterSeeded(client) {
  const { evaluate, output } = client;
  const h = helpers(client);
  await h.until(`!!document.querySelector('.phone-nav')`, 'upgraded shell');
  assert.equal(await evaluate(`document.body.innerText.includes("I'm brand new")`), false);
  const before = JSON.parse(await readFile(process.env.P1_STATE, 'utf8'));
  const tables = await snapshot(evaluate);
  const preserved = ['knownWords', 'srsCards', 'drillResults', 'xpEvents', 'moduleTests', 'savedTranslations', 'lessonRuns'];
  for (const name of preserved) assert.deepEqual(tables[name], before.tables[name], name + ' changed across upgrade');
  // Lesson IDs changed in curriculum v5-v7. Check completion against the new
  // authored groups, rather than mistaking their intentional remapping for loss.
  const modules = JSON.parse(await readFile(path.join(process.env.NEW_REPO, 'src/content/modules.json'), 'utf8'));
  const known = new Set(tables.knownWords.map(row => row.wordId));
  const progress = new Map(tables.lessonProgress.map(row => [row.lessonId, row]));
  const checked = [];
  for (const module of modules.filter(m => m.lessons?.length)) {
    let unit = [];
    for (const [i, lesson] of module.lessons.entries()) {
      const together = lesson.wordIds.length === 0 && !!lesson.sentenceIds?.length;
      const complete = together ? unit.length > 0 && unit.every(Boolean) : lesson.wordIds.length > 0 && lesson.wordIds.every(id => known.has(id));
      if (together) unit = []; else unit.push(complete);
      if (complete) {
        const id = `${module.id}:lesson:${i + 1}`;
        assert.ok(progress.get(id)?.stars > 0, id + ' lost completion');
        checked.push(id);
      }
    }
  }
  assert.ok(checked.length > 0);
  await h.shot('p2-today');
  await h.tap(h.nav('/learn'));
  const earlier = `[...document.querySelectorAll('button[aria-expanded="false"]')].find(e=>e.textContent.includes('Everything before here'))`;
  await h.until(`!!document.querySelector('a[href="#/learn/m1"]') || !!(${earlier})`, 'module list');
  if (!await evaluate(`!!document.querySelector('a[href="#/learn/m1"]')`)) await h.tap(earlier);
  await h.tap(`document.querySelector('a[href="#/learn/m1"]')`);
  await h.shot('p2-m1-progress');
  await h.tap(h.nav('/dashboard'));
  await h.shot('p2-stats');
  const report = { progressKept: true, preservedTables: preserved, completedLessonsChecked: checked, countsBefore: before.counts, countsAfterUpgrade: await h.counts() };
  await writeFile(path.join(output, 'p2-report.json'), JSON.stringify(report, null, 2));
}
