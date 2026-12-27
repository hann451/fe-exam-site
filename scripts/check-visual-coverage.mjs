#!/usr/bin/env node
/**
 * Check visual/manifest.json against fe-sample.json and unit-map.js and report coverage.
 * Fails CI if:
 * 1. Any pack unit is missing from manifest.json (or extra/duplicate unit exists)
 * 2. Form / engine / status / wave is invalid
 * 3. Any published unit fails a quality gate check or lacks an existing file at href
 * 4. Any required unit is published in a non-primary form (no temporary placeholder)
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
const manifestPath = path.join(siteDir, 'visual/manifest.json');

const VALID_FORMS = new Set(['A', 'I', 'S', 'F', 'T']);
const VALID_ENGINES = new Set(['E1', 'E2', 'E3', 'E4', 'E5', 'E6']);
const VALID_STATUSES = new Set(['planned', 'draft', 'published']);
const VALID_WAVES = new Set(['W0', 'W1', 'W2', 'W3', 'W4', 'W5', 'W6']);
const REQUIRED_CHECKS = [
  'mobile390',
  'reducedMotion',
  'darkMode',
  'nonColorCue',
  'keyboard',
  'fastFeedback',
];

const errors = [];
function fail(scope, msg) {
  errors.push(`[${scope}] ${msg}`);
}

const pack = JSON.parse(fs.readFileSync(packPath, 'utf8'));
const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));

const unitMapCtx = {};
vm.runInNewContext(
  `${fs.readFileSync(path.join(siteDir, 'unit-map.js'), 'utf8')}\nthis.__UNIT_MAP__ = UNIT_MAP;`,
  unitMapCtx
);
const unitMap = unitMapCtx.__UNIT_MAP__;

const packUnits = Array.isArray(pack.units) ? pack.units : [];
const manifestUnits = Array.isArray(manifest.units) ? manifest.units : [];

const packById = new Map(packUnits.map((u) => [u.id, u]));
const manifestById = new Map();

for (const entry of manifestUnits) {
  if (!entry || !entry.unitId) {
    fail('ENTRY', 'missing unitId');
    continue;
  }
  if (manifestById.has(entry.unitId)) {
    fail(entry.unitId, 'duplicate unitId in visual/manifest.json');
    continue;
  }
  manifestById.set(entry.unitId, entry);

  if (!packById.has(entry.unitId)) {
    fail(entry.unitId, 'exists in visual/manifest.json but missing from fe-sample.json');
  }
  if (!unitMap[entry.unitId]) {
    fail(entry.unitId, 'exists in visual/manifest.json but missing from unit-map.js');
  }
  if (!VALID_FORMS.has(entry.form)) fail(entry.unitId, `invalid form "${entry.form}"`);
  if (!VALID_ENGINES.has(entry.engine)) fail(entry.unitId, `invalid engine "${entry.engine}"`);
  if (!VALID_STATUSES.has(entry.status)) fail(entry.unitId, `invalid status "${entry.status}"`);
  if (!VALID_WAVES.has(entry.wave)) fail(entry.unitId, `invalid wave "${entry.wave}"`);

  const packUnit = packById.get(entry.unitId);
  if (packUnit && entry.title !== packUnit.title) {
    fail(entry.unitId, `title mismatch: manifest="${entry.title}" vs pack="${packUnit.title}"`);
  }

  if (entry.href) {
    const cleanRel = entry.href.split(/[?#]/)[0];
    const absTarget = path.join(siteDir, cleanRel);
    if (!fs.existsSync(absTarget)) {
      fail(entry.unitId, `href target does not exist: ${entry.href}`);
    }
  }

  if (entry.status === 'published') {
    if (!entry.href) {
      fail(entry.unitId, 'published unit must specify href');
    }
    if (entry.required && entry.publishedForm !== entry.form) {
      fail(
        entry.unitId,
        `required unit published with form="${entry.publishedForm}", must match primary form="${entry.form}"`
      );
    }
    if (!entry.checks || typeof entry.checks !== 'object') {
      fail(entry.unitId, 'published unit missing quality gate checks object');
    } else {
      for (const ck of REQUIRED_CHECKS) {
        if (entry.checks[ck] !== true) {
          fail(entry.unitId, `published unit failed quality gate check: ${ck}`);
        }
      }
    }
  }
}

for (const u of packUnits) {
  if (!manifestById.has(u.id)) {
    fail(u.id, 'missing from visual/manifest.json');
  }
}

// Compute coverage metrics
const formCounts = { A: 0, I: 0, S: 0, F: 0, T: 0 };
const waveCounts = { W0: 0, W1: 0, W2: 0, W3: 0, W4: 0, W5: 0, W6: 0 };
let publishedCount = 0;
let draftCount = 0;
let requiredTotal = 0;
let requiredPublished = 0;

for (const entry of manifestUnits) {
  if (entry.form in formCounts) formCounts[entry.form] += 1;
  if (entry.wave in waveCounts) waveCounts[entry.wave] += 1;
  if (entry.status === 'published') publishedCount += 1;
  if (entry.status === 'draft') draftCount += 1;
  if (entry.required) {
    requiredTotal += 1;
    if (entry.status === 'published' && entry.publishedForm === entry.form) {
      requiredPublished += 1;
    }
  }
}

if (errors.length > 0) {
  console.error(`check-visual-coverage FAILED (${errors.length} error(s)):`);
  for (const e of errors) console.error('  -', e);
  process.exit(1);
}

const pctAll = ((publishedCount / manifestUnits.length) * 100).toFixed(1);
const pctReq = requiredTotal > 0 ? ((requiredPublished / requiredTotal) * 100).toFixed(1) : '0.0';

console.log(
  `check-visual-coverage PASSED: ${manifestUnits.length}/${packUnits.length} units assigned ` +
    `(published=${publishedCount}/${manifestUnits.length} [${pctAll}%], draft=${draftCount}, ` +
    `required=${requiredPublished}/${requiredTotal} [${pctReq}%])`
);
console.log(
  `  Forms: A=${formCounts.A}, I=${formCounts.I}, S=${formCounts.S}, F=${formCounts.F}, T=${formCounts.T}`
);
console.log(
  `  Waves: ${Object.entries(waveCounts)
    .map(([w, c]) => `${w}=${c}`)
    .join(', ')}`
);
