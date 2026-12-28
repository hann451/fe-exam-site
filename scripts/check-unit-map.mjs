#!/usr/bin/env node
/**
 * Check all 55 units across fe-sample.json, unit-map.js, learn.html, and quiz.html.
 * Verifies:
 * 1. Every pack unit exists in UNIT_MAP (with valid learnCover & quizCover)
 * 2. learn.html contains an anchor id="<unitId>" whose data-cover matches UNIT_MAP.learnCover
 * 3. Every unit name in UNIT_MAP.units exists in quiz.html's BANK under UNIT_MAP.chapter
 * 4. Pack guide/quiz link labels match UNIT_MAP coverage prefix, chapter, and unit names strictly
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
function fail(unitId, msg) {
  errors.push(`[${unitId}] ${msg}`);
}

// 1. Load UNIT_MAP from unit-map.js
const unitMapSrc = fs.readFileSync(path.join(siteDir, 'unit-map.js'), 'utf8');
const mapCtx = {};
vm.runInNewContext(`${unitMapSrc}\nthis.__UNIT_MAP__ = UNIT_MAP;`, mapCtx);
const unitMap = mapCtx.__UNIT_MAP__;
if (!unitMap || typeof unitMap !== 'object') {
  console.error('Failed to load UNIT_MAP from unit-map.js');
  process.exit(1);
}

// 2. Load fe-sample.json
const pack = JSON.parse(fs.readFileSync(packPath, 'utf8'));
const packUnits = Array.isArray(pack.units) ? pack.units : [];

// 3. Parse learn.html anchors
const learnHtml = fs.readFileSync(path.join(siteDir, 'learn.html'), 'utf8');
const learnAnchors = new Map();
const anchorRe = /<span\b[^>]*\bid="(fe-[ab]-\d{4})"[^>]*>/g;
let am;
while ((am = anchorRe.exec(learnHtml)) !== null) {
  const tag = am[0];
  const id = am[1];
  const coverMatch = tag.match(/\bdata-cover="([^"]+)"/);
  if (learnAnchors.has(id)) {
    fail(id, 'duplicate anchor id in learn.html');
  }
  learnAnchors.set(id, {
    cover: coverMatch ? coverMatch[1] : null,
    index: am.index,
  });
}

// Find which <section id="..."> contains each anchor
const sectionRanges = [];
const secRe = /<section\s+id="([^"]+)">([\s\S]*?)<\/section>/g;
let sm;
while ((sm = secRe.exec(learnHtml)) !== null) {
  sectionRanges.push({
    id: sm[1],
    start: sm.index,
    end: sm.index + sm[0].length,
  });
}
function findSectionForIndex(idx) {
  for (const s of sectionRanges) {
    if (idx >= s.start && idx <= s.end) return s.id;
  }
  return null;
}

// 4. Parse quiz.html BANK
const quizHtml = fs.readFileSync(path.join(siteDir, 'quiz.html'), 'utf8');
const bankMatch = quizHtml.match(/const\s+BANK\s*=\s*(\[[\s\S]*?\]);/);
if (!bankMatch) {
  console.error('Failed to extract BANK from quiz.html');
  process.exit(1);
}
const bank = JSON.parse(bankMatch[1]);
const bankUnitsByChapter = new Map();
for (const q of bank) {
  if (!bankUnitsByChapter.has(q.chapter)) {
    bankUnitsByChapter.set(q.chapter, new Set());
  }
  bankUnitsByChapter.get(q.chapter).add(q.unit);
}

const EXPECTED_UNIT_COUNT = 55;
const VALID_COVERS = new Set(['full', 'partial', 'none']);
const packUnitIds = new Set();

// Check total unit counts (P2: detect dropped/extra units across pack, unit-map, and learn.html)
if (packUnits.length !== EXPECTED_UNIT_COUNT) {
  fail('COUNT', `expected ${EXPECTED_UNIT_COUNT} units in pack, got ${packUnits.length}`);
}
if (Object.keys(unitMap).length !== EXPECTED_UNIT_COUNT) {
  fail('COUNT', `expected ${EXPECTED_UNIT_COUNT} entries in unit-map.js, got ${Object.keys(unitMap).length}`);
}
if (learnAnchors.size !== EXPECTED_UNIT_COUNT) {
  fail('COUNT', `expected ${EXPECTED_UNIT_COUNT} unit anchors in learn.html, got ${learnAnchors.size}`);
}
for (const u of packUnits) {
  if (packUnitIds.has(u.id)) {
    fail(u.id, 'duplicate unit id in pack');
  }
  packUnitIds.add(u.id);
}

// Check for orphan entries in UNIT_MAP or learn.html
for (const id of Object.keys(unitMap)) {
  if (!packUnitIds.has(id)) {
    fail(id, 'exists in unit-map.js but missing from pack');
  }
}
for (const id of learnAnchors.keys()) {
  if (!packUnitIds.has(id)) {
    fail(id, 'exists as anchor in learn.html but missing from pack');
  }
}

for (const unit of packUnits) {
  const id = unit.id;
  const entry = unitMap[id];

  // Check 1: Pack unit exists in UNIT_MAP
  if (!entry) {
    fail(id, 'missing from unit-map.js');
    continue;
  }
  if (!VALID_COVERS.has(entry.learnCover)) {
    fail(id, `invalid learnCover: ${entry.learnCover}`);
  }
  if (!VALID_COVERS.has(entry.quizCover)) {
    fail(id, `invalid quizCover: ${entry.quizCover}`);
  }
  if (entry.title !== unit.title) {
    fail(id, `title mismatch: pack="${unit.title}" vs map="${entry.title}"`);
  }

  // Audit2 P1-4: Every unit in pack must have a keyPoint (<= 26 chars)
  if (typeof unit.keyPoint !== 'string' || unit.keyPoint.trim().length === 0) {
    fail(id, 'missing keyPoint in pack (Audit2 P1-4)');
  } else if (unit.keyPoint.trim().length > 26) {
    fail(id, `keyPoint length ${unit.keyPoint.trim().length} > 26 ("${unit.keyPoint}")`);
  }

  // Check 2: learn.html anchor id & data-cover match learnCover & section matches anchor
  const anchorInfo = learnAnchors.get(id);
  if (!anchorInfo) {
    fail(id, 'missing anchor id in learn.html');
  } else {
    if (anchorInfo.cover !== entry.learnCover) {
      fail(
        id,
        `learn.html data-cover="${anchorInfo.cover}" does not match unit-map learnCover="${entry.learnCover}"`
      );
    }
    const secId = findSectionForIndex(anchorInfo.index);
    if (secId !== entry.anchor) {
      fail(id, `learn.html anchor is in section "${secId}" but unit-map expects "${entry.anchor}"`);
    }
  }

  // Check 3: UNIT_MAP.units exist in quiz.html BANK under UNIT_MAP.chapter
  const chapterBankUnits = bankUnitsByChapter.get(entry.chapter);
  if (!chapterBankUnits) {
    fail(id, `chapter "${entry.chapter}" not found in quiz.html BANK`);
  } else {
    const units = Array.isArray(entry.units) ? entry.units : [];
    if (entry.quizCover === 'none' && units.length > 0) {
      fail(id, `quizCover is "none" but units is non-empty: ${JSON.stringify(units)}`);
    }
    if (entry.quizCover !== 'none' && units.length === 0) {
      fail(id, `quizCover is "${entry.quizCover}" but units is empty`);
    }
    for (const uName of units) {
      if (!chapterBankUnits.has(uName)) {
        fail(id, `quiz unit "${uName}" not found in quiz.html BANK under "${entry.chapter}"`);
      }
    }
  }

  // Check 4: Pack link labels match UNIT_MAP coverage prefix, chapter, and quiz units strictly (P2)
  const links = Array.isArray(unit.links) ? unit.links : [];
  const guideLink = links.find((l) => l.type === 'guide');
  const quizLink = links.find((l) => l.type === 'quiz');
  const [chShort, ...chRest] = entry.chapter.split(' ');
  const chBody = chRest.join(' ');

  if (!guideLink) {
    fail(id, 'missing guide link in pack');
  } else {
    if (!guideLink.href.endsWith(`#${id}`)) {
      fail(id, `guide link href "${guideLink.href}" does not end with #${id}`);
    }
    let expectedGuideLabel = null;
    if (entry.learnCover === 'full') {
      expectedGuideLabel = `解説（${entry.chapter}）`;
    } else if (entry.learnCover === 'partial') {
      expectedGuideLabel = `関連解説（${entry.chapter}）`;
    } else if (entry.learnCover === 'none') {
      expectedGuideLabel = `${entry.chapter}を開く（単元の解説なし）`;
    }
    if (expectedGuideLabel && guideLink.label !== expectedGuideLabel) {
      fail(
        id,
        `guide link label "${guideLink.label}" does not match learnCover="${entry.learnCover}" (expected "${expectedGuideLabel}")`
      );
    }
  }

  if (!quizLink) {
    fail(id, 'missing quiz link in pack');
  } else {
    if (!quizLink.href.includes(`unit=${id}`)) {
      fail(id, `quiz link href "${quizLink.href}" does not include unit=${id}`);
    }
    let expectedQuizLabel = null;
    if (entry.quizCover === 'full') {
      expectedQuizLabel = `出題（${entry.units.join('・')}）`;
    } else if (entry.quizCover === 'partial') {
      expectedQuizLabel = `近い問題を出題（${entry.units.join('・')}）`;
    } else if (entry.quizCover === 'none') {
      expectedQuizLabel = chBody
        ? `${chShort}（${chBody}）全体から出題`
        : `${chShort}全体から出題`;
    }
    if (expectedQuizLabel && quizLink.label !== expectedQuizLabel) {
      fail(
        id,
        `quiz link label "${quizLink.label}" does not match quizCover="${entry.quizCover}" (expected "${expectedQuizLabel}")`
      );
    }
  }
}

if (errors.length > 0) {
  console.error(`check-unit-map FAILED (${errors.length} error(s) across ${packUnits.length} units):`);
  for (const e of errors) console.error('  -', e);
  process.exit(1);
}

console.log(`check-unit-map PASSED: ${packUnits.length}/${Object.keys(unitMap).length} units verified with 0 errors.`);
