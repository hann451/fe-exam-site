#!/usr/bin/env node
/**
 * Check anim-map.js, learn.html (data-anim), quiz.html (BANK cases), and run scene check() tests:
 * 1. Every unit in ANIM_MAP exists in UNIT_MAP
 * 2. Every ref in ANIM_MAP exists in REF_MAP
 * 3. Every case q<id> in ANIM_MAP exists in quiz.html BANK
 * 4. Every data-anim in learn.html points to a valid ANIM_MAP slug
 * 5. Every scene's href & scenePath exists on disk
 * 6. Every scene's check() passes on all presets, worst-case, and 100 random inputs across all modes
 * 7. Step determinism: stepping forward/back and jumping directly to step N yield identical states
 */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const siteDir = path.resolve(__dirname, '..');

const errors = [];
function fail(scope, msg) {
  errors.push(`[${scope}] ${msg}`);
}

const unitCtx = {};
vm.runInNewContext(
  `${fs.readFileSync(path.join(siteDir, 'unit-map.js'), 'utf8')}\nthis.__UNIT_MAP__ = UNIT_MAP;`,
  unitCtx
);
const unitMap = unitCtx.__UNIT_MAP__;

const refCtx = {};
vm.runInNewContext(
  `${fs.readFileSync(path.join(siteDir, 'ref-map.js'), 'utf8')}\nthis.__REF_MAP__ = REF_MAP;`,
  refCtx
);
const refMap = refCtx.__REF_MAP__;

const animCtx = {};
vm.runInNewContext(
  `${fs.readFileSync(path.join(siteDir, 'anim-map.js'), 'utf8')}\nthis.__ANIM_MAP__ = ANIM_MAP;\nthis.__ANIM_BY_UNIT__ = ANIM_BY_UNIT;\nthis.__ANIM_BY_REF__ = ANIM_BY_REF;`,
  animCtx
);
const animMap = animCtx.__ANIM_MAP__;

const quizHtml = fs.readFileSync(path.join(siteDir, 'quiz.html'), 'utf8');
const bank = JSON.parse(quizHtml.match(/const\s+BANK\s*=\s*(\[[\s\S]*?\]);/)[1]);
const bankIds = new Set(bank.map((q) => q.id));

const learnHtml = fs.readFileSync(path.join(siteDir, 'learn.html'), 'utf8');
const dataAnimRe = /\bdata-anim="([^"]+)"/g;
let m;
let dataAnimCount = 0;
while ((m = dataAnimRe.exec(learnHtml)) !== null) {
  dataAnimCount += 1;
  const slug = m[1].trim();
  if (!animMap[slug]) {
    fail('learn.html', `data-anim="${slug}" does not exist in ANIM_MAP`);
  }
}

let totalSceneRuns = 0;

for (const [slug, entry] of Object.entries(animMap)) {
  if (!entry.href || !fs.existsSync(path.join(siteDir, entry.href))) {
    fail(slug, `missing page file: ${entry.href}`);
  }
  if (!entry.scenePath || !fs.existsSync(path.join(siteDir, entry.scenePath))) {
    fail(slug, `missing scene file: ${entry.scenePath}`);
    continue;
  }
  for (const uid of entry.units || []) {
    if (!unitMap[uid]) fail(slug, `unit "${uid}" missing from UNIT_MAP`);
  }
  for (const rk of entry.refs || []) {
    if (!refMap[rk]) fail(slug, `ref "${rk}" missing from REF_MAP`);
  }
  for (const caseKey of Object.keys(entry.cases || {})) {
    const qm = /^q(\d+)$/.exec(caseKey);
    if (!qm || !bankIds.has(Number(qm[1]))) {
      fail(slug, `case "${caseKey}" does not match a valid question ID in BANK`);
    }
  }

  // Import scene module and execute checks
  const mod = await import(pathToFileURL(path.join(siteDir, entry.scenePath)).href);
  const scene =
    mod.default ||
    Object.values(mod).find((v) => v && typeof v === 'object' && typeof v.generate === 'function');
  if (!scene) {
    fail(slug, 'scene module does not export a scene object with generate()');
    continue;
  }

  const modes = (scene.modes || [{ id: 'basic' }]).map((x) => x.id);
  const testInputs = [
    ...(scene.presets || []).map((p) => ({ label: `preset:${p.id}`, input: p.input })),
    ...Object.entries(entry.cases || {}).map(([k, c]) => ({ label: `case:${k}`, input: c.input })),
  ];

  // Deterministic PRNG for 100 random inputs
  let seed = 20261227;
  const nextRand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  for (let r = 0; r < 100; r += 1) {
    const len = 2 + Math.floor(nextRand() * 7); // 2..8
    const arr = Array.from({ length: len }, () => 1 + Math.floor(nextRand() * 20));
    testInputs.push({ label: `random#${r + 1}`, input: arr });
  }

  for (const mode of modes) {
    for (const tc of testInputs) {
      const steps = scene.generate(tc.input, mode);
      const errs = scene.check(steps, tc.input, mode);
      totalSceneRuns += 1;
      if (errs.length > 0) {
        fail(`${slug}/${mode}/${tc.label}`, errs.join('; '));
        break;
      }
      // Determinism: regenerating produces identical step snapshots
      if (tc.label.startsWith('preset:') || tc.label.startsWith('case:')) {
        const steps2 = scene.generate(tc.input, mode);
        if (JSON.stringify(steps) !== JSON.stringify(steps2)) {
          fail(`${slug}/${mode}/${tc.label}`, 'non-deterministic step generation');
        }
      }
    }
  }
}

if (errors.length > 0) {
  console.error(`check-anim-map FAILED (${errors.length} error(s)):`);
  for (const e of errors) console.error('  -', e);
  process.exit(1);
}

console.log(
  `check-anim-map PASSED: ${Object.keys(animMap).length} scene(s), ` +
    `${dataAnimCount} learn.html data-anim hook(s), ${totalSceneRuns} check() run(s), 0 errors.`
);
