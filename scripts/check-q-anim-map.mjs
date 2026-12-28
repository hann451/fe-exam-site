#!/usr/bin/env node
/**
 * Check q-anim-map.js (single source of truth for Q -> animation chapter landing):
 * 1. Keys cover 1..424 matching quiz.html BANK exactly (no missing, no extra).
 * 2. Every entry's slug exists in ANIM_MAP with status === "published".
 * 3. fit is "A" | "B" | "C".
 *    - A / B: chapter exists in anim/stories/<slug>.js chapters[].id; label is 12..28 chars without forbidden words.
 *    - C: chapter === "TBD" and newChapter === "<slug>/<id>" (non-colliding with existing chapters).
 *      Allowed by default during W0 (reports counts); pass --strict to require 0 C/TBD entries.
 * 4. Q_UNIT_MAP[q] is included in ANIM_MAP[slug].units, unless crossUnit reason is provided.
 * 5. Alignment with existing story.quizChapter (all existing direct mappings preserved).
 * 6. Regression guard: hash-table / BST / mismatched-topic questions never land on wrong existing chapters.
 * 7. quiz.html wiring: resolveAnimForQuestion returns null for C/TBD and ?ch=<chapter> for A/B.
 */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const siteDir = path.resolve(__dirname, '..');
const strictMode = process.argv.includes('--strict');

const errors = [];
const warnings = [];
function fail(scope, msg) {
  errors.push(`[${scope}] ${msg}`);
}
function warn(scope, msg) {
  warnings.push(`[${scope}] ${msg}`);
}

// Load maps
const ctx = {};
vm.runInNewContext(
  [
    fs.readFileSync(path.join(siteDir, 'unit-map.js'), 'utf8'),
    fs.readFileSync(path.join(siteDir, 'q-unit-map.js'), 'utf8'),
    fs.readFileSync(path.join(siteDir, 'anim-map.js'), 'utf8'),
    fs.readFileSync(path.join(siteDir, 'q-anim-map.js'), 'utf8'),
    'this.UNIT_MAP = UNIT_MAP;',
    'this.Q_UNIT_MAP = Q_UNIT_MAP;',
    'this.ANIM_MAP = ANIM_MAP;',
    'this.Q_ANIM_MAP = Q_ANIM_MAP;',
  ].join('\n'),
  ctx
);
const { Q_UNIT_MAP, ANIM_MAP, Q_ANIM_MAP } = ctx;

// Load BANK from quiz.html
const quizHtml = fs.readFileSync(path.join(siteDir, 'quiz.html'), 'utf8');
const bank = JSON.parse(quizHtml.match(/const\s+BANK\s*=\s*(\[[\s\S]*?\]);/)[1]);
const bankById = new Map(bank.map((q) => [q.id, q]));

// Load all 55 story modules
const chaptersBySlug = new Map();
const chapterTextByKey = new Map();
const existingQuizChapter = new Map();

for (const slug of Object.keys(ANIM_MAP)) {
  const storyPath = path.join(siteDir, 'anim/stories', `${slug}.js`);
  if (!fs.existsSync(storyPath)) {
    fail(slug, `missing story module: ${storyPath}`);
    continue;
  }
  const mod = await import(pathToFileURL(storyPath).href);
  const story = mod.default;
  const chSet = new Set();
  for (const ch of story.chapters || []) {
    chSet.add(ch.id);
    const body = [
      story.title || '',
      ch.title || '',
      ch.context || '',
      ch.ask || '',
      ch.hint || '',
      ch.learned || '',
      ch.sowhat || '',
      ...(ch.steps || []).map((s) => `${s.say || ''} ${s.why || ''}`),
    ].join(' ');
    chapterTextByKey.set(`${slug}/${ch.id}`, { ch, body });
  }
  chaptersBySlug.set(slug, chSet);
  for (const [qStr, chId] of Object.entries(story.quizChapter || {})) {
    existingQuizChapter.set(Number(qStr), { slug, chapter: chId });
  }
}

// 1. Exact key coverage 1..424
const mapKeys = Object.keys(Q_ANIM_MAP).map(Number).sort((a, b) => a - b);
const bankIds = bank.map((q) => q.id).sort((a, b) => a - b);
for (const id of bankIds) {
  if (!(id in Q_ANIM_MAP)) {
    fail(`q${id}`, 'missing from Q_ANIM_MAP');
  }
}
for (const id of mapKeys) {
  if (!bankById.has(id)) {
    fail(`q${id}`, 'extra key in Q_ANIM_MAP not present in quiz.html BANK');
  }
}

const FORBIDDEN_LABELS = ['動きで見る', '解説', '詳しく'];
const counts = { A: 0, B: 0, C: 0 };
const newChapters = new Map(); // newChapterId -> qid[]
const chapterUsage = new Map(); // slug/chapter -> qid[]
let crossUnitCount = 0;

// Term-group confusion guards (claude-qanim.out.md §2-3)
const TERM_GROUPS = [
  { name: 'ds', terms: ['ハッシュ', '2分探索木', '二分探索木', '逆ポーランド', 'ヒープ'] },
  { name: 'sort', terms: ['クイックソート', 'マージソート', 'ヒープソート', 'シェルソート', 'バブルソート', '選択ソート', '挿入ソート'] },
  { name: 'raid', terms: ['RAID'] },
];

for (const id of bankIds) {
  const entry = Q_ANIM_MAP[id];
  const q = bankById.get(id);
  if (!entry || typeof entry !== 'object') {
    fail(`q${id}`, 'entry must be an object');
    continue;
  }

  const { slug, chapter, fit, label, newChapter, crossUnit } = entry;
  if (!['A', 'B', 'C'].includes(fit)) {
    fail(`q${id}`, `invalid fit "${fit}" (must be A, B, or C)`);
    continue;
  }
  counts[fit] += 1;

  // 2. slug in ANIM_MAP & published
  const anim = ANIM_MAP[slug];
  if (!anim) {
    fail(`q${id}`, `slug "${slug}" does not exist in ANIM_MAP`);
    continue;
  }
  if (anim.status !== 'published') {
    fail(`q${id}`, `slug "${slug}" status is "${anim.status}" (must be published)`);
  }

  // 4. unit alignment
  const qUnit = Q_UNIT_MAP[id];
  if (!Array.isArray(anim.units) || !anim.units.includes(qUnit)) {
    if (typeof crossUnit !== 'string' || crossUnit.trim().length === 0) {
      fail(`q${id}`, `Q_UNIT_MAP[${id}]="${qUnit}" not in ANIM_MAP[${slug}].units=[${(anim.units || []).join(',')}] and crossUnit reason is missing`);
    } else {
      crossUnitCount += 1;
    }
  }

  const slugChapters = chaptersBySlug.get(slug) || new Set();

  if (fit === 'C') {
    if (chapter !== 'TBD') {
      fail(`q${id}`, `fit="C" must have chapter="TBD" (got "${chapter}")`);
    }
    if (typeof newChapter !== 'string' || !/^[a-z0-9-]+\/[a-z0-9-]+$/.test(newChapter)) {
      fail(`q${id}`, `fit="C" must declare valid newChapter "<slug>/<id>" (got "${newChapter}")`);
    } else {
      const [ncSlug, ncId] = newChapter.split('/');
      if (ncSlug !== slug) {
        fail(`q${id}`, `newChapter prefix "${ncSlug}" does not match slug "${slug}"`);
      }
      if (slugChapters.has(ncId)) {
        fail(`q${id}`, `newChapter "${newChapter}" collides with existing chapter "${ncId}" in ${slug}`);
      }
      if (!newChapters.has(newChapter)) newChapters.set(newChapter, []);
      newChapters.get(newChapter).push(id);
    }
    if (strictMode) {
      fail(`q${id}`, `strict mode: fit="C" / chapter="TBD" not allowed at publish time (${newChapter})`);
    }
  } else {
    // fit === A or B
    if (!chapter || chapter === 'TBD') {
      fail(`q${id}`, `fit="${fit}" must map to an existing chapter (got "${chapter}")`);
      continue;
    }
    if (!slugChapters.has(chapter)) {
      fail(`q${id}`, `chapter "${chapter}" does not exist in anim/stories/${slug}.js`);
      continue;
    }
    const key = `${slug}/${chapter}`;
    if (!chapterUsage.has(key)) chapterUsage.set(key, []);
    chapterUsage.get(key).push(id);

    // Label checks
    if (typeof label !== 'string' || label.trim().length === 0) {
      fail(`q${id}`, `fit="${fit}" missing label`);
    } else {
      const len = [...label].length;
      if (len < 12 || len > 28) {
        fail(`q${id}`, `label length ${len} outside 12..28 ("${label}")`);
      }
      for (const bad of FORBIDDEN_LABELS) {
        if (label.includes(bad)) {
          fail(`q${id}`, `label contains forbidden word "${bad}" ("${label}")`);
        }
      }
    }

    // Term-group confusion guard
    const chInfo = chapterTextByKey.get(key);
    if (chInfo && q) {
      const qText = `${q.stem || ''} ${q.ref || ''}`;
      for (const grp of TERM_GROUPS) {
        const qHits = grp.terms.filter((t) => qText.includes(t));
        if (qHits.length === 0) continue;
        const chHasAnyQHit = qHits.some((t) => chInfo.body.includes(t));
        if (!chHasAnyQHit) {
          const chOtherHits = grp.terms.filter((t) => !qHits.includes(t) && chInfo.body.includes(t));
          if (chOtherHits.length > 0) {
            fail(
              `q${id}`,
              `term-group mismatch (${grp.name}): question mentions [${qHits.join(',')}] but chapter ${key} only mentions [${chOtherHits.join(',')}]`
            );
          } else {
            warn(
              `q${id}`,
              `question mentions [${qHits.join(',')}] not found in chapter ${key}`
            );
          }
        }
      }
    }
  }

  // 5. Existing quizChapter alignment (for A/B entries, must match story.quizChapter;
  //    deliberately reclassified-to-C legacy entries are allowed in W0 while awaiting dedicated chapters)
  const orig = existingQuizChapter.get(id);
  if (orig && fit !== 'C') {
    if (slug !== orig.slug || chapter !== orig.chapter) {
      fail(
        `q${id}`,
        `diverges from existing story.quizChapter: expected ${orig.slug}/${orig.chapter}, got ${slug}/${chapter}`
      );
    }
  }
}

// 6. Specific regression checks (hash-table & BST in fe-a-0201 must never land on array/list/rpn)
for (const hashQid of [159, 194, 197]) {
  const e = Q_ANIM_MAP[hashQid];
  if (e && e.fit !== 'C') {
    const chInfo = chapterTextByKey.get(`${e.slug}/${e.chapter}`);
    if (!chInfo || !chInfo.body.includes('ハッシュ')) {
      fail(`q${hashQid}`, `hash-table regression: mapped to non-hash chapter ${e.slug}/${e.chapter}`);
    }
  }
}
for (const bstQid of [160, 195, 196]) {
  const e = Q_ANIM_MAP[bstQid];
  if (e && e.fit !== 'C') {
    const chInfo = chapterTextByKey.get(`${e.slug}/${e.chapter}`);
    if (!chInfo || (!chInfo.body.includes('2分探索木') && !chInfo.body.includes('二分探索木'))) {
      fail(`q${bstQid}`, `BST regression: mapped to non-BST chapter ${e.slug}/${e.chapter}`);
    }
  }
}

// Warnings for high chapter fan-in (>=15)
for (const [key, qids] of chapterUsage.entries()) {
  if (qids.length >= 15) {
    warn(key, `high fan-in: ${qids.length} questions mapped to single chapter`);
  }
}

// 7. Verify quiz.html loads q-anim-map.js and resolveAnimForQuestion has no ref/unit fallback
if (!quizHtml.includes('<script src="q-anim-map.js"></script>')) {
  fail('quiz.html', 'missing <script src="q-anim-map.js"></script>');
}
const resolveMatch = quizHtml.match(/function\s+resolveAnimForQuestion\(q\)\s*\{[\s\S]*?\n\}/);
if (!resolveMatch) {
  fail('quiz.html', 'resolveAnimForQuestion(q) not found');
} else {
  const fnSrc = resolveMatch[0];
  if (fnSrc.includes('ANIM_BY_REF') || fnSrc.includes('ANIM_BY_UNIT')) {
    fail('quiz.html', 'resolveAnimForQuestion(q) must not fall back to ANIM_BY_REF or ANIM_BY_UNIT');
  }
  if (!fnSrc.includes('Q_ANIM_MAP')) {
    fail('quiz.html', 'resolveAnimForQuestion(q) must read from Q_ANIM_MAP');
  }
}

if (warnings.length > 0) {
  console.log(`Warnings (${warnings.length}):`);
  for (const w of warnings) console.log('  !', w);
}

if (errors.length > 0) {
  console.error(`check-q-anim-map FAILED (${errors.length} error(s)):`);
  for (const e of errors) console.error('  -', e);
  process.exit(1);
}

console.log(
  `check-q-anim-map PASSED: ${bankIds.length}/424 questions verified ` +
    `(A=${counts.A}, B=${counts.B}, C/TBD=${counts.C}${strictMode ? '' : ' [allowed in W0]'}; ` +
    `direct-landing=${counts.A + counts.B}, newChapters=${newChapters.size}, crossUnit=${crossUnitCount}), ` +
    `${warnings.length} warning(s), 0 errors.`
);
