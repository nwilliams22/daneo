import { readFileSync, writeFileSync } from 'node:fs';
import { splitLessons } from '../../src/lib/lessons.ts';
import { applyAnswer } from '../../src/lib/srs.ts';
import { parseSnapshot, serializeSnapshot } from '../../src/lib/exportImport.ts';

const modules = JSON.parse(readFileSync(new URL('../../src/content/modules.json', import.meta.url), 'utf8'));
const lesson = splitLessons(modules.find(module => module.id === 'm1'))[0];
const at = Date.parse('2026-11-01T12:00:00Z');
const backup = {
  version: 1,
  exportedAt: at + 60_000,
  settings: {
    romanizationVisible: true, theme: 'light', audioEnabled: false,
    speechRate: 0.85, onboardingDone: true, hangulDone: true,
  },
  tables: {
    knownWords: lesson.wordIds.map(wordId => ({ wordId, learnedAt: at })),
    drillResults: lesson.wordIds.map((itemId, index) => ({
      id: index + 1, itemId, kind: 'word', correct: true, at,
    })),
    srsCards: lesson.wordIds.map(itemId => applyAnswer(undefined, 'word', itemId, true, new Date(at))),
    savedTranslations: [],
    moduleTests: [],
  },
};
const text = serializeSnapshot(backup);
const parsed = parseSnapshot(text);
if (!parsed.ok) throw new Error(parsed.error);
writeFileSync(new URL('./legacy-module-1-lesson-1.json', import.meta.url), `${text}\n`);
console.log(`Generated ${lesson.wordIds.length} known words and review cards, without lesson or XP records.`);
