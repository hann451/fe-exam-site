#!/usr/bin/env node
/**
 * Verify q-unit-map.js covers all 110 questions in quiz.html BANK and maps each to a valid fe-sample.json & UNIT_MAP unitId.
 */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const siteDir = path.resolve(__dirname, '..');
const packPath = process.argv[2]
  ? path.resolve(process.argv[2])
  : path.resolve(siteDir, '../tsuzuku-note/content/packs/fe-sample.json');

const errors = [];
const pack = JSON.parse(fs.readFileSync(packPath, 'utf8'));
const packUnitIds = new Set((pack.units || []).map((u) => u.id));

const unitCtx = {};
vm.runInNewContext(
  `${fs.readFileSync(path.join(siteDir, 'unit-map.js'), 'utf8')}\nthis.__UNIT_MAP__ = UNIT_MAP;`,
  unitCtx
);
const unitMap = unitCtx.__UNIT_MAP__;

const qCtx = {};
vm.runInNewContext(
  `${fs.readFileSync(path.join(siteDir, 'q-unit-map.js'), 'utf8')}\nthis.__Q_UNIT_MAP__ = Q_UNIT_MAP;`,
  qCtx
);
const qUnitMap = qCtx.__Q_UNIT_MAP__;

const quizHtml = fs.readFileSync(path.join(siteDir, 'quiz.html'), 'utf8');
const bank = JSON.parse(quizHtml.match(/const\s+BANK\s*=\s*(\[[\s\S]*?\]);/)[1]);
const bankIds = new Set(bank.map((q) => q.id));

for (const q of bank) {
  const uid = qUnitMap[q.id];
  if (!uid) {
    errors.push(`[q${q.id}] missing from Q_UNIT_MAP`);
    continue;
  }
  if (!packUnitIds.has(uid)) {
    errors.push(`[q${q.id}] unit "${uid}" not in fe-sample.json`);
  }
  if (!unitMap[uid]) {
    errors.push(`[q${q.id}] unit "${uid}" not in unit-map.js`);
  }
}

for (const idStr of Object.keys(qUnitMap)) {
  if (!bankIds.has(Number(idStr))) {
    errors.push(`[q${idStr}] extra key in Q_UNIT_MAP not in quiz.html BANK`);
  }
}

if (errors.length > 0) {
  console.error(`check-q-unit-map FAILED (${errors.length} error(s)):`);
  for (const e of errors) console.error('  -', e);
  process.exit(1);
}

console.log(`check-q-unit-map PASSED: ${bank.length}/${Object.keys(qUnitMap).length} questions mapped to valid pack units, 0 errors.`);
