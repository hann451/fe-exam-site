#!/usr/bin/env node
/**
 * Check ref-map.js, unit-map.js (learnSpot), q-unit-map.js, learn.html (data-spot), and quiz.html (BANK).
 * Verifies the 9 invariants:
 * 1. Every BANK ref matches a REF_MAP entry's label strictly (and is indexed in REF_KEY_BY_LABEL)
 * 2. Every exact / near key in REF_MAP appears in learn.html data-spot exactly once (none: 0 times)
 * 3. Every REF_MAP entry's unit exists in UNIT_MAP
 * 4. Every exact / near key's data-spot element is inside the same .card as its unit anchor (warn if different)
 * 5. No unused data-spot key in learn.html (every data-spot token exists in REF_MAP)
 * 6. Every UNIT_MAP entry's learnSpot key exists in REF_MAP and learn.html (and warn/fail if mismatched)
 * 7. Every question ID in REF_BY_Q exists in BANK and maps to a valid REF_MAP key
 * 8. Every exact key's data-spot element textContent includes all phrases in REF_MAP[key].mustContain
 * 9. (Warning) REF_MAP[key].unit matches Q_UNIT_MAP[q.id] for every question in BANK
 */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const siteDir = path.resolve(__dirname, '..');

const errors = [];
const warnings = [];
function fail(scope, msg) {
  errors.push(`[${scope}] ${msg}`);
}
function warn(scope, msg) {
  warnings.push(`[${scope}] ${msg}`);
}

// 1. Load UNIT_MAP
const unitMapSrc = fs.readFileSync(path.join(siteDir, 'unit-map.js'), 'utf8');
const unitCtx = {};
vm.runInNewContext(`${unitMapSrc}\nthis.__UNIT_MAP__ = UNIT_MAP;`, unitCtx);
const unitMap = unitCtx.__UNIT_MAP__;
if (!unitMap || typeof unitMap !== 'object') {
  console.error('Failed to load UNIT_MAP from unit-map.js');
  process.exit(1);
}

// 2. Load REF_MAP, REF_BY_Q, REF_KEY_BY_LABEL
const refMapSrc = fs.readFileSync(path.join(siteDir, 'ref-map.js'), 'utf8');
const refCtx = {};
vm.runInNewContext(
  `${refMapSrc}\nthis.__REF_MAP__ = REF_MAP;\nthis.__REF_BY_Q__ = REF_BY_Q;\nthis.__REF_KEY_BY_LABEL__ = REF_KEY_BY_LABEL;`,
  refCtx
);
const refMap = refCtx.__REF_MAP__;
const refByQ = refCtx.__REF_BY_Q__;
const refKeyByLabel = refCtx.__REF_KEY_BY_LABEL__;
if (!refMap || !refByQ || !refKeyByLabel) {
  console.error('Failed to load REF_MAP / REF_BY_Q / REF_KEY_BY_LABEL from ref-map.js');
  process.exit(1);
}

// 2b. Load Q_UNIT_MAP
const qUnitMapSrc = fs.readFileSync(path.join(siteDir, 'q-unit-map.js'), 'utf8');
const qUnitCtx = {};
vm.runInNewContext(`${qUnitMapSrc}\nthis.__Q_UNIT_MAP__ = Q_UNIT_MAP;`, qUnitCtx);
const qUnitMap = qUnitCtx.__Q_UNIT_MAP__ || {};

// 3. Load quiz.html BANK
const quizHtml = fs.readFileSync(path.join(siteDir, 'quiz.html'), 'utf8');
const bankMatch = quizHtml.match(/const\s+BANK\s*=\s*(\[[\s\S]*?\]);/);
if (!bankMatch) {
  console.error('Failed to extract BANK from quiz.html');
  process.exit(1);
}
const bank = JSON.parse(bankMatch[1]);
const bankById = new Map(bank.map((q) => [q.id, q]));
const bankRefs = new Set(bank.map((q) => q.ref));

// 4. Parse learn.html sections, cards, unit anchors, and data-spot elements
const learnHtml = fs.readFileSync(path.join(siteDir, 'learn.html'), 'utf8');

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
function findSection(idx) {
  for (const s of sectionRanges) {
    if (idx >= s.start && idx <= s.end) return s.id;
  }
  return null;
}

const cardRanges = [];
const divTagRe = /<\/?div\b[^>]*>/gi;
const divStack = [];
let dm;
let cardSeq = 0;
while ((dm = divTagRe.exec(learnHtml)) !== null) {
  const tag = dm[0];
  if (tag.startsWith('</')) {
    const popped = divStack.pop();
    if (popped && popped.isCard) {
      cardRanges.push({
        cardId: popped.cardId,
        start: popped.start,
        end: dm.index + tag.length,
        section: findSection(popped.start),
      });
    }
  } else {
    const isSelfClosing = /\/>$/.test(tag);
    const isCard = /\bclass="[^"]*\bcard\b[^"]*"/.test(tag);
    if (!isSelfClosing) {
      divStack.push({
        isCard,
        cardId: isCard ? ++cardSeq : null,
        start: dm.index,
      });
    }
  }
}
function findCard(idx) {
  let best = null;
  for (const c of cardRanges) {
    if (idx >= c.start && idx <= c.end) {
      if (!best || (c.end - c.start) < (best.end - best.start)) best = c;
    }
  }
  return best;
}

const anchorLocations = new Map();
const anchorRe = /<span\b[^>]*\bid="(fe-[ab]-\d{4})"[^>]*>/g;
let am;
while ((am = anchorRe.exec(learnHtml)) !== null) {
  const id = am[1];
  const card = findCard(am.index);
  anchorLocations.set(id, {
    index: am.index,
    cardId: card ? card.cardId : null,
    section: findSection(am.index),
  });
}

function decodeHtmlEntities(str) {
  return str
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ');
}

/**
 * Extract the textContent of the element starting at openTagStart (<tag ...>) with matching </tag>.
 */
function extractElementText(html, openTagStart) {
  const openTagMatch = /^<([a-zA-Z0-9-]+)\b[^>]*>/.exec(html.slice(openTagStart));
  if (!openTagMatch) return '';
  const tagName = openTagMatch[1].toLowerCase();
  const afterOpen = openTagStart + openTagMatch[0].length;
  const tagRe = new RegExp(`<\\/?${tagName}\\b[^>]*>`, 'gi');
  tagRe.lastIndex = afterOpen;
  let depth = 1;
  let endIdx = html.length;
  let m;
  while ((m = tagRe.exec(html)) !== null) {
    if (m[0].startsWith('</')) {
      depth -= 1;
      if (depth === 0) {
        endIdx = m.index;
        break;
      }
    } else if (!/\/>$/.test(m[0])) {
      depth += 1;
    }
  }
  const inner = html.slice(afterOpen, endIdx);
  return decodeHtmlEntities(inner.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim());
}

// Parse data-spot attributes along with their enclosing element text
const spotOccurrences = new Map(); // key -> Array<{index, cardId, section, text}>
const openTagWithSpotRe = /<[a-zA-Z0-9-]+\b[^>]*\bdata-spot="([^"]+)"[^>]*>/g;
let spm;
while ((spm = openTagWithSpotRe.exec(learnHtml)) !== null) {
  const tokens = spm[1].trim().split(/\s+/).filter(Boolean);
  const card = findCard(spm.index);
  const sec = findSection(spm.index);
  const text = extractElementText(learnHtml, spm.index);
  for (const token of tokens) {
    if (!spotOccurrences.has(token)) spotOccurrences.set(token, []);
    spotOccurrences.get(token).push({
      index: spm.index,
      cardId: card ? card.cardId : null,
      section: sec,
      text,
    });
  }
}

// ===== Check 1: Every BANK ref matches REF_MAP label strictly & REF_KEY_BY_LABEL =====
const refMapLabels = new Set(Object.values(refMap).map((e) => e.label));
for (const ref of bankRefs) {
  if (!refMapLabels.has(ref)) {
    fail('CHECK1', `BANK ref "${ref}" does not match any REF_MAP entry label`);
  }
  const key = refKeyByLabel[ref];
  if (!key) {
    fail('CHECK1', `BANK ref "${ref}" missing from REF_KEY_BY_LABEL`);
  } else if (!refMap[key]) {
    fail('CHECK1', `REF_KEY_BY_LABEL["${ref}"] -> "${key}" does not exist in REF_MAP`);
  } else if (refMap[key].label !== ref) {
    fail('CHECK1', `REF_KEY_BY_LABEL["${ref}"] -> "${key}" has mismatched label "${refMap[key].label}"`);
  }
}
for (const [label, key] of Object.entries(refKeyByLabel)) {
  if (!bankRefs.has(label)) {
    fail('CHECK1', `REF_KEY_BY_LABEL contains extra label not in BANK: "${label}" -> "${key}"`);
  }
}

// ===== Check 2, 3, 4, 8: REF_MAP entries =====
const VALID_COVERS = new Set(['exact', 'near', 'none']);
let mustContainChecked = 0;
for (const [key, entry] of Object.entries(refMap)) {
  if (!/^r-[a-z0-9-]+$/.test(key)) {
    fail(key, `invalid key format (expected r-...)`);
  }
  if (!VALID_COVERS.has(entry.cover)) {
    fail(key, `invalid cover "${entry.cover}"`);
  }

  // Check 3: unit exists in UNIT_MAP
  if (!entry.unit || !unitMap[entry.unit]) {
    fail(key, `unit "${entry.unit}" does not exist in UNIT_MAP`);
  }

  // Check 2: exact & near must have exactly 1 data-spot; none must have 0
  const occs = spotOccurrences.get(key) || [];
  if (entry.cover === 'exact' || entry.cover === 'near') {
    if (occs.length !== 1) {
      fail(key, `cover="${entry.cover}" requires exactly 1 data-spot in learn.html, found ${occs.length}`);
    } else {
      const spotLoc = occs[0];
      if (entry.unit && anchorLocations.has(entry.unit)) {
        // Check 4: data-spot is inside the same card as its unit anchor (warn if different)
        const unitLoc = anchorLocations.get(entry.unit);
        if (spotLoc.cardId === null || unitLoc.cardId === null || spotLoc.cardId !== unitLoc.cardId) {
          warn(
            key,
            `data-spot (section=${spotLoc.section}, card=${spotLoc.cardId}) differs from unit ${entry.unit} anchor (section=${unitLoc.section}, card=${unitLoc.cardId})`
          );
        }
      }
      // Check 8: exact keys with mustContain must contain every phrase in element textContent
      if (entry.cover === 'exact' && Array.isArray(entry.mustContain)) {
        for (const phrase of entry.mustContain) {
          mustContainChecked += 1;
          if (!spotLoc.text.includes(phrase)) {
            fail(key, `mustContain phrase "${phrase}" not found in data-spot text: "${spotLoc.text.slice(0, 120)}"`);
          }
        }
      }
    }
  } else if (entry.cover === 'none') {
    if (occs.length !== 0) {
      fail(key, `cover="none" should have 0 data-spot in learn.html, found ${occs.length}`);
    }
  }
}

// ===== Check 5: No unused data-spot in learn.html =====
for (const key of spotOccurrences.keys()) {
  if (!refMap[key]) {
    fail('CHECK5', `unused data-spot="${key}" in learn.html (not in REF_MAP)`);
  }
}

// ===== Check 6: UNIT_MAP learnSpot keys exist in REF_MAP and learn.html =====
let learnSpotCount = 0;
for (const [uid, entry] of Object.entries(unitMap)) {
  if (!entry.learnSpot) continue;
  learnSpotCount++;
  const spotKey = entry.learnSpot;
  if (!refMap[spotKey]) {
    fail(uid, `learnSpot "${spotKey}" does not exist in REF_MAP`);
    continue;
  }
  const occs = spotOccurrences.get(spotKey) || [];
  if (occs.length !== 1) {
    fail(uid, `learnSpot "${spotKey}" has ${occs.length} data-spot occurrence(s) in learn.html (expected 1)`);
    continue;
  }
  const unitLoc = anchorLocations.get(uid);
  if (unitLoc && (occs[0].cardId === null || unitLoc.cardId === null || occs[0].cardId !== unitLoc.cardId)) {
    warn(
      uid,
      `learnSpot "${spotKey}" (section=${occs[0].section}, card=${occs[0].cardId}) differs from unit anchor (section=${unitLoc.section}, card=${unitLoc.cardId})`
    );
  }
}

// ===== Check 7: REF_BY_Q IDs exist in BANK and keys exist in REF_MAP =====
for (const [qIdStr, key] of Object.entries(refByQ)) {
  const qId = Number(qIdStr);
  if (!Number.isInteger(qId) || !bankById.has(qId)) {
    fail('CHECK7', `REF_BY_Q question ID "${qIdStr}" does not exist in BANK`);
  }
  if (!refMap[key]) {
    fail('CHECK7', `REF_BY_Q[${qIdStr}] -> "${key}" does not exist in REF_MAP`);
  }
}

// ===== Check 9 (Warning): REF_MAP[key].unit vs Q_UNIT_MAP[q.id] =====
for (const q of bank) {
  const key = refByQ[q.id] || refKeyByLabel[q.ref];
  const refUnit = key && refMap[key] ? refMap[key].unit : null;
  const qUnit = qUnitMap[q.id];
  if (refUnit && qUnit && refUnit !== qUnit) {
    warn(`CHECK9/q${q.id}`, `REF_MAP[${key}].unit="${refUnit}" differs from Q_UNIT_MAP[${q.id}]="${qUnit}"`);
  }
}

// Summary counts
const repCoverCounts = { exact: 0, near: 0, none: 0 };
for (const ref of bankRefs) {
  const key = refKeyByLabel[ref];
  if (key && refMap[key]) repCoverCounts[refMap[key].cover]++;
}
const qCoverCounts = { exact: 0, near: 0, none: 0 };
for (const q of bank) {
  const key = refByQ[q.id] || refKeyByLabel[q.ref];
  if (key && refMap[key]) qCoverCounts[refMap[key].cover]++;
}

if (warnings.length > 0) {
  console.log(`Warnings (${warnings.length}):`);
  for (const w of warnings) console.log('  !', w);
}

if (errors.length > 0) {
  console.error(`check-ref-map FAILED (${errors.length} error(s)):`);
  for (const e of errors) console.error('  -', e);
  process.exit(1);
}

console.log(
  `check-ref-map PASSED: ${bankRefs.size} refs (exact=${repCoverCounts.exact}, near=${repCoverCounts.near}, none=${repCoverCounts.none}), ` +
    `${bank.length} questions (exact=${qCoverCounts.exact}, near=${qCoverCounts.near}, none=${qCoverCounts.none}), ` +
    `${Object.keys(refMap).length} REF_MAP keys, ${Object.keys(refByQ).length} REF_BY_Q overrides, ` +
    `${learnSpotCount} learnSpot units, ${mustContainChecked} mustContain phrases, ${warnings.length} warning(s), 0 errors.`
);
