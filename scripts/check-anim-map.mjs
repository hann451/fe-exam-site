#!/usr/bin/env node
/**
 * Check anim-map.js, visual/manifest.json, learn.html (data-anim), quiz.html (BANK cases), and run scene check() tests:
 * 1. Every unit in ANIM_MAP exists in UNIT_MAP
 * 2. Every ref in ANIM_MAP exists in REF_MAP
 * 3. Every case q<id> in ANIM_MAP exists in quiz.html BANK and is unique across all scenes
 * 4. Every data-anim in learn.html points to a valid ANIM_MAP slug
 * 5. Every scene's href & scenePath exists on disk
 * 6. Every scene's check() passes on mode-filtered presets, cases, and 100 random inputs (using scene.testInputs if defined)
 * 7. Step say <= 60 chars (W1+), think <= 40 chars, focus tags exist, determinism across all modes
 * 8. Every published slug in visual/manifest.json exists in ANIM_MAP with status="published"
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

const manifest = JSON.parse(
  fs.readFileSync(path.join(siteDir, 'visual/manifest.json'), 'utf8')
);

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

// Check 8: manifest published slugs match ANIM_MAP published
for (const entry of manifest.units || []) {
  if (entry.status === 'published' && entry.slug) {
    const a = animMap[entry.slug];
    if (!a) {
      fail('manifest', `published unit ${entry.unitId} slug "${entry.slug}" missing from ANIM_MAP`);
    } else if (a.status !== 'published') {
      fail('manifest', `published unit ${entry.unitId} slug "${entry.slug}" has status="${a.status}" in ANIM_MAP`);
    }
  }
}

const seenCaseQuestions = new Map();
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
    } else if (seenCaseQuestions.has(caseKey)) {
      fail(slug, `duplicate case "${caseKey}" already declared in "${seenCaseQuestions.get(caseKey)}"`);
    } else {
      seenCaseQuestions.set(caseKey, slug);
    }
  }

  // Import scene module and execute checks
  const mod = await import(pathToFileURL(path.join(siteDir, entry.scenePath)).href);
  if (entry.kind === 'story') {
    const story = mod.default;
    if (!story || story.slug !== slug || !Array.isArray(story.chapters)) {
      fail(slug, 'story module does not export a valid story object');
      continue;
    }
    const chIds = new Set(story.chapters.map((c) => c.id));
    for (const [caseKey, c] of Object.entries(entry.cases || {})) {
      if (!c?.chapter || !chIds.has(c.chapter)) {
        fail(slug, `story case "${caseKey}" references unknown chapter "${c?.chapter}"`);
      }
    }
    continue;
  }
  const scene =
    mod.default ||
    Object.values(mod).find((v) => v && typeof v === 'object' && typeof v.generate === 'function');
  if (!scene) {
    fail(slug, 'scene module does not export a scene object with generate()');
    continue;
  }

  const modes = (scene.modes || [{ id: 'basic' }]).map((x) => x.id);
  const enforceSay60 = slug !== 'bubble-sort';

  for (const mode of modes) {
    const modePresets = (scene.presets || []).filter(
      (p) => !Array.isArray(p.modes) || p.modes.includes(mode)
    );
    const modeCases = Object.entries(entry.cases || {}).filter(([, c]) => {
      if (!c.mode) return mode === modes[0];
      return c.mode === mode;
    });

    const testInputs = [
      ...modePresets.map((p) => ({ label: `preset:${p.id}`, input: p.input, checkDet: true })),
      ...modeCases.map(([k, c]) => ({
        label: `case:${k}`,
        input: c.input,
        focus: c.focus || scene.cases?.[k]?.focus || null,
        checkDet: true,
      })),
    ];

    // Deterministic PRNG for 100 random inputs per mode
    let seed = 20261227;
    const nextRand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };

    if (typeof scene.testInputs === 'function') {
      const generated = scene.testInputs(nextRand, mode) || [];
      for (let r = 0; r < generated.length; r += 1) {
        testInputs.push({ label: `random#${r + 1}`, input: generated[r], checkDet: r < 3 });
      }
    } else {
      for (let r = 0; r < 100; r += 1) {
        const len = 2 + Math.floor(nextRand() * 7); // 2..8
        const arr = Array.from({ length: len }, () => 1 + Math.floor(nextRand() * 20));
        testInputs.push({ label: `random#${r + 1}`, input: arr, checkDet: r < 3 });
      }
    }

    for (const tc of testInputs) {
      let steps;
      try {
        steps = scene.generate(tc.input, mode);
      } catch (err) {
        fail(`${slug}/${mode}/${tc.label}`, `generate() threw: ${err.message}`);
        break;
      }

      const errs = scene.check(steps, tc.input, mode);
      totalSceneRuns += 1;
      if (errs.length > 0) {
        fail(`${slug}/${mode}/${tc.label}`, errs.join('; '));
        break;
      }

      // Check say <= 60 chars and think <= 40 chars
      let textErr = null;
      for (let si = 0; si < steps.length; si += 1) {
        const s = steps[si];
        if (typeof s.say !== 'string' || s.say.length === 0) {
          textErr = `step ${si} missing say`;
          break;
        }
        if (enforceSay60 && s.say.length > 60) {
          textErr = `step ${si} say exceeds 60 chars (${s.say.length}): "${s.say}"`;
          break;
        }
        if (s.think && s.think.length > 40) {
          textErr = `step ${si} think exceeds 40 chars (${s.think.length}): "${s.think}"`;
          break;
        }
      }
      if (textErr) {
        fail(`${slug}/${mode}/${tc.label}`, textErr);
        break;
      }

      // Check focus tag exists for cases
      if (tc.focus) {
        const foundTag = steps.some((s) => s.tag === tc.focus);
        if (!foundTag) {
          fail(`${slug}/${mode}/${tc.label}`, `focus tag "${tc.focus}" not found in steps`);
        }
      }

      // Determinism across all modes
      if (tc.checkDet) {
        const steps2 = scene.generate(tc.input, mode);
        if (JSON.stringify(steps) !== JSON.stringify(steps2)) {
          fail(`${slug}/${mode}/${tc.label}`, 'non-deterministic step generation');
          break;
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
