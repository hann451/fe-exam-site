#!/usr/bin/env node
/**
 * W0 extraction script (read-only over site data):
 * Extracts all 424 questions from quiz.html + Q_UNIT_MAP + ANIM_MAP + all 55 anim/stories/*.js chapters
 * into a structured catalog & topic sheet for A/B/C classification.
 *
 * Usage:
 *   node scripts/build-q-topic-sheet.mjs [--out-dir <dir>]
 */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const siteDir = path.resolve(__dirname, '..');

const outDirArgIdx = process.argv.indexOf('--out-dir');
const outDir =
  outDirArgIdx >= 0 && process.argv[outDirArgIdx + 1]
    ? path.resolve(process.argv[outDirArgIdx + 1])
    : path.join(siteDir, '.tmp-w0');

fs.mkdirSync(outDir, { recursive: true });

// 1. Load UNIT_MAP, Q_UNIT_MAP, ANIM_MAP
const ctx = {};
vm.runInNewContext(
  [
    fs.readFileSync(path.join(siteDir, 'unit-map.js'), 'utf8'),
    fs.readFileSync(path.join(siteDir, 'q-unit-map.js'), 'utf8'),
    fs.readFileSync(path.join(siteDir, 'anim-map.js'), 'utf8'),
    'this.UNIT_MAP = UNIT_MAP;',
    'this.Q_UNIT_MAP = Q_UNIT_MAP;',
    'this.ANIM_MAP = ANIM_MAP;',
    'this.ANIM_BY_UNIT = ANIM_BY_UNIT;',
  ].join('\n'),
  ctx
);
const { UNIT_MAP, Q_UNIT_MAP, ANIM_MAP, ANIM_BY_UNIT } = ctx;

// 2. Extract BANK from quiz.html
const quizHtml = fs.readFileSync(path.join(siteDir, 'quiz.html'), 'utf8');
const bank = JSON.parse(quizHtml.match(/const\s+BANK\s*=\s*(\[[\s\S]*?\]);/)[1]);

// 3. Load all 55 stories
const storiesCatalog = {};
const existingByQ = {};
for (const [slug, entry] of Object.entries(ANIM_MAP)) {
  const storyPath = path.join(siteDir, 'anim/stories', `${slug}.js`);
  const mod = await import(pathToFileURL(storyPath).href);
  const story = mod.default;
  storiesCatalog[slug] = {
    slug,
    title: story.title,
    units: entry.units || [],
    status: entry.status,
    intro: story.intro || {},
    outro: story.outro || {},
    quizChapter: story.quizChapter || {},
    chapters: (story.chapters || []).map((c) => ({
      id: c.id,
      title: c.title,
      level: c.level,
      context: c.context || '',
      ask: c.ask || '',
      learned: c.learned || '',
      sowhat: c.sowhat || '',
      says: (c.steps || []).map((s) => s.say).join(' / '),
    })),
  };
  for (const [qStr, chId] of Object.entries(story.quizChapter || {})) {
    existingByQ[Number(qStr)] = { slug, chapter: chId };
  }
}

// 4. Build per-question records and TSV
const tsvLines = [
  ['qid', 'unit', 'unitTitle', 'ref', 'stem60', 'answer', 'currentMap', 'unitSlug', 'unitChapters'].join('\t'),
];

const questionsByUnit = {};
for (const q of bank) {
  const unitId = Q_UNIT_MAP[q.id];
  const unitTitle = UNIT_MAP[unitId]?.title || '';
  const unitSlugs = ANIM_BY_UNIT[unitId] || [];
  const primarySlug = unitSlugs[0] || '';
  const existing = existingByQ[q.id] || null;
  const answerText = Array.isArray(q.choices) ? q.choices[q.answer] || '' : '';

  const chListSummary = unitSlugs
    .flatMap((s) =>
      (storiesCatalog[s]?.chapters || []).map(
        (c) => `${s}/${c.id}:${c.title}[${c.learned}|${c.sowhat}]`
      )
    )
    .join(' ; ');

  const clean = (s) => String(s || '').replace(/[\t\r\n]+/g, ' ').trim();
  tsvLines.push(
    [
      q.id,
      unitId,
      clean(unitTitle),
      clean(q.ref),
      clean(q.stem).slice(0, 60),
      clean(answerText),
      existing ? `${existing.slug}/${existing.chapter}` : '',
      primarySlug,
      clean(chListSummary),
    ].join('\t')
  );

  if (!questionsByUnit[unitId]) {
    questionsByUnit[unitId] = {
      unitId,
      unitTitle,
      chapter: UNIT_MAP[unitId]?.chapter || q.chapter,
      slugs: unitSlugs,
      questions: [],
    };
  }
  questionsByUnit[unitId].questions.push({
    id: q.id,
    unitId,
    ref: q.ref,
    stem: q.stem,
    choices: q.choices,
    answerIdx: q.answer,
    answer: answerText,
    explanation: q.explanation || '',
    existing,
  });
}

fs.writeFileSync(path.join(outDir, 'q-topic-sheet.tsv'), tsvLines.join('\n') + '\n', 'utf8');
fs.writeFileSync(
  path.join(outDir, 'catalog.json'),
  JSON.stringify(storiesCatalog, null, 2),
  'utf8'
);
fs.writeFileSync(
  path.join(outDir, 'questions-by-unit.json'),
  JSON.stringify(questionsByUnit, null, 2),
  'utf8'
);

// Also write a super-compact markdown catalog of all 55 stories (184 chapters) for easy reference
const catLines = ['# All 55 Stories / 184 Chapters Catalog', ''];
for (const [slug, st] of Object.entries(storiesCatalog)) {
  catLines.push(`## ${slug} (units: ${st.units.join(', ')}) — ${st.title}`);
  for (const c of st.chapters) {
    catLines.push(
      `- \`${slug}/${c.id}\` (${c.level}) **${c.title}** | ask: ${c.ask} | learned: ${c.learned} | sowhat: ${c.sowhat}`
    );
  }
  catLines.push('');
}
fs.writeFileSync(path.join(outDir, 'chapters-catalog.md'), catLines.join('\n'), 'utf8');

// Print summary
const unitIds = Object.keys(questionsByUnit).sort();
console.log(
  `build-q-topic-sheet DONE: ${bank.length} questions, ${unitIds.length} units, ` +
    `${Object.keys(storiesCatalog).length} stories, ` +
    `${Object.values(storiesCatalog).reduce((a, s) => a + s.chapters.length, 0)} chapters, ` +
    `${Object.keys(existingByQ).length} existing quizChapter mappings -> ${outDir}`
);
