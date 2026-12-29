#!/usr/bin/env node
/**
 * Check all v3 beginner stories against P1-P8, narrative structure (Checks 11-17),
 * glossary, state consistency, anim-map.js alignment, and HTML purity.
 */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { VALID_OPS, createInitialState, applyStep, computeState } from '../anim/core/story.js';
import { validateChapterGlossary } from '../anim/core/glossary.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const siteDir = path.resolve(__dirname, '..');

const SLUGS = [
  'bubble-sort',
  'search-sort',
  'array-scan',
  'pseudo-trace',
  'call-stack',
  'stack-queue-list',
  'ds-basics',
  'recursion-tree',
  'radix',
  'pipeline',
  'cache',
  'availability',
  'subnet',
  'critical-path',
  'breakeven',
  // W3 (8)
  'info-code',
  'os-memory',
  'crypto',
  'normalize',
  'transaction',
  'tcpip',
  'automaton',
  'object',
  // W4 (10)
  'logic-set',
  'probability',
  'logic-gate',
  'sql',
  'media-size',
  'bit-ops',
  'test-design',
  'evm',
  'ppm-swot',
  'decision',
  // W5 (14)
  'sys-config',
  'file-path',
  'compiler',
  'threats',
  'net-defense',
  'incident',
  'v-model',
  'dev-method',
  'wbs',
  'itsm',
  'backup',
  'audit',
  'bpr',
  'procurement',
  // W6 (8)
  'io-interface',
  'access-matrix',
  'risk-response',
  'internal-control',
  'marketing',
  'tech-strategy',
  'ip-rights',
  'it-laws',
];

const VALID_LAYOUTS = new Set(['row', 'stack', 'tree', 'net', 'rooms', 'grid', 'code+boxes']);

const errors = [];
function fail(scope, msg) {
  errors.push(`[${scope}] ${msg}`);
}

export function measureSayWidth(str) {
  let w = 0;
  for (const ch of str) {
    const code = ch.codePointAt(0);
    w += code <= 0x7e || (code >= 0xff61 && code <= 0xff9f) ? 0.5 : 1;
  }
  return w;
}

function checkWidth(scope, label, str, maxW) {
  if (typeof str !== 'string' || str.trim().length === 0) {
    fail(scope, `missing ${label}`);
    return;
  }
  const w = measureSayWidth(str);
  if (w > maxW) {
    fail(scope, `Check 14 ${label} width ${w} > ${maxW} ("${str}")`);
  }
}

function serializeState(s) {
  return JSON.stringify({
    order: s.order,
    hidden: [...s.hidden].sort(),
    done: [...s.done].sort(),
    values: s.values,
    badges: s.badges,
    links: s.links,
    tubes: s.tubes,
    boxRoom: s.boxRoom || {},
    focus: s.focus,
    cursor: s.cursor,
  });
}

// Load ANIM_MAP
const animCtx = {};
vm.runInNewContext(
  `${fs.readFileSync(path.join(siteDir, 'anim-map.js'), 'utf8')}\nthis.__ANIM_MAP__ = ANIM_MAP;`,
  animCtx
);
const animMap = animCtx.__ANIM_MAP__;

let totalChapters = 0;
let totalSteps = 0;

for (const slug of SLUGS) {
  const storyPath = path.join(siteDir, 'anim/stories', `${slug}.js`);
  const htmlPath = path.join(siteDir, 'anim', `${slug}.html`);
  const legacyHtmlPath = path.join(siteDir, 'anim/legacy', `${slug}.html`);

  if (!fs.existsSync(storyPath)) {
    fail(slug, `missing story file: ${storyPath}`);
    continue;
  }
  if (!fs.existsSync(htmlPath)) fail(slug, `missing html file: ${htmlPath}`);

  // Check 10: HTML & core purity (no tabs, sliders, speed, legends, counters, tables)
  if (fs.existsSync(htmlPath)) {
    const html = fs.readFileSync(htmlPath, 'utf8');
    const forbidden = [
      'role="tablist"',
      'data-mode',
      'type="range"',
      'anim-legend',
      'anim-counters',
      'anim-vars',
      'anim-think',
      'anim-focus-chip',
      '<table',
      'btnSpeed',
    ];
    for (const tok of forbidden) {
      if (html.includes(tok)) {
        fail(`${slug}.html`, `forbidden v1 UI token found: ${tok}`);
      }
    }
    if (!html.includes(`stories/${slug}.js`) || !html.includes('core/story.js')) {
      fail(`${slug}.html`, 'must import core/story.js and stories/<slug>.js');
    }
  }

  const mod = await import(pathToFileURL(storyPath).href);
  const story = mod.default;
  if (!story || story.slug !== slug) {
    fail(slug, 'story default export missing or slug mismatch');
    continue;
  }
  if (story.legacy !== false && !fs.existsSync(legacyHtmlPath)) {
    fail(slug, `missing legacy html file: ${legacyHtmlPath}`);
  }

  // Check 11 & 14: intro (topic, why, example, exam) & outro (keep[1..3], exam)
  if (!story.intro || typeof story.intro !== 'object') {
    fail(slug, 'Check 11: missing story.intro');
  } else {
    checkWidth(slug, 'intro.topic', story.intro.topic, 30);
    checkWidth(slug, 'intro.why', story.intro.why, 36);
    checkWidth(slug, 'intro.example', story.intro.example, 36);
    checkWidth(slug, 'intro.exam', story.intro.exam, 36);
  }
  if (!story.outro || typeof story.outro !== 'object') {
    fail(slug, 'Check 11: missing story.outro');
  } else {
    if (!Array.isArray(story.outro.keep) || story.outro.keep.length < 1 || story.outro.keep.length > 3) {
      fail(slug, 'Check 11: outro.keep must be an array of 1..3 items');
    } else {
      story.outro.keep.forEach((k, idx) => checkWidth(slug, `outro.keep[${idx}]`, k, 30));
    }
    checkWidth(slug, 'outro.exam', story.outro.exam, 60);
  }

  const chapters = story.chapters || [];
  const basicCount = chapters.filter((c) => c.level === 'basic').length;
  const advCount = chapters.filter((c) => c.level === 'advanced').length;
  if (basicCount < 2 || basicCount > 4) {
    fail(slug, `P7: basic chapters count must be 2..4 (got ${basicCount})`);
  }
  if (advCount > 6) {
    fail(slug, `P7: advanced chapters count must be 0..6 (got ${advCount})`);
  }

  const chapterIds = new Set(chapters.map((c) => c.id));

  // Check 9: quizChapter matches ANIM_MAP[slug].cases
  const mapEntry = animMap[slug];
  if (!mapEntry) {
    fail(slug, 'missing entry in ANIM_MAP');
  } else {
    const expectedQIds = Object.keys(mapEntry.cases || {})
      .map((k) => Number(k.replace(/^q/, '')))
      .sort((a, b) => a - b);
    const actualQIds = Object.keys(story.quizChapter || {})
      .map(Number)
      .sort((a, b) => a - b);
    if (JSON.stringify(expectedQIds) !== JSON.stringify(actualQIds)) {
      fail(
        slug,
        `Check 9: quizChapter keys [${actualQIds}] do not match ANIM_MAP cases [${expectedQIds}]`
      );
    }
    for (const [qNum, chId] of Object.entries(story.quizChapter || {})) {
      if (!chapterIds.has(chId)) {
        fail(slug, `Check 9: quizChapter[${qNum}] points to unknown chapter "${chId}"`);
      }
    }
  }

  for (const ch of chapters) {
    totalChapters += 1;
    const scope = `${slug}/${ch.id}`;
    if (!VALID_LAYOUTS.has(ch.layout)) {
      fail(scope, `invalid layout: ${ch.layout}`);
    }

    // Check 12, 14, 16: context, ask (ends with ？), learned, sowhat; no summary
    if ('summary' in ch && ch.summary !== undefined) {
      fail(scope, 'Check 12: deprecated summary field must be removed');
    }
    checkWidth(scope, 'context', ch.context, 36);
    checkWidth(scope, 'ask', ch.ask, 26);
    if (typeof ch.ask === 'string' && !ch.ask.endsWith('？')) {
      fail(scope, `Check 16: ask must end with "？" ("${ch.ask}")`);
    }
    checkWidth(scope, 'learned', ch.learned, 26);
    checkWidth(scope, 'sowhat', ch.sowhat, 40);

    // Layout-specific structural checks (net & grid)
    if (ch.layout === 'net') {
      const nodeIds = new Set(
        (ch.items || [])
          .filter((it) => it.type === 'node' || it.type === 'box')
          .map((it) => it.id)
      );
      const boxRects = [];
      const wrapCheck = (text, w) => {
        const str = String(text ?? '');
        if (!str) return 1;
        const maxPerLine = Math.max(1, Math.floor((w - 12) / 14));
        if (str.includes('\n')) {
          const parts = str.split('\n');
          if (parts.length > 2) return 3;
          return parts.every((p) => measureSayWidth(p) <= maxPerLine) ? parts.length : 3;
        }
        if (measureSayWidth(str) <= maxPerLine) return 1;
        const spaceIdx = str.indexOf(' ');
        if (spaceIdx > 0 && spaceIdx < str.length - 1) {
          const left = str.slice(0, spaceIdx);
          const right = str.slice(spaceIdx + 1);
          if (measureSayWidth(left) <= maxPerLine && measureSayWidth(right) <= maxPerLine) {
            return 2;
          }
        }
        // Greedy 2-line wrap check
        let acc = 0;
        let splitAt = 0;
        const chars = [...str];
        for (let i = 0; i < chars.length; i += 1) {
          const cw = measureSayWidth(chars[i]);
          if (acc + cw > maxPerLine && i > 0) {
            splitAt = i;
            break;
          }
          acc += cw;
        }
        const rest = chars.slice(splitAt).join('');
        return measureSayWidth(rest) <= maxPerLine ? 2 : 3;
      };

      // Collect all values each box can take (initial + show/set steps)
      const boxValuesById = new Map();
      for (const it of ch.items || []) {
        if (it.type === 'box' || (it.type === 'node' && it.shape === 'box')) {
          const vals = new Set();
          if (it.value !== undefined) vals.add(String(it.value));
          boxValuesById.set(it.id, vals);
        }
      }
      for (const st of ch.steps || []) {
        if ((st.op === 'show' || st.op === 'set') && st.value !== undefined && boxValuesById.has(st.id)) {
          boxValuesById.get(st.id).add(String(st.value));
        }
      }

      for (const it of ch.items || []) {
        if (it.type === 'edge') {
          if (!nodeIds.has(it.from)) {
            fail(scope, `net edge "${it.id}" references unknown from node "${it.from}"`);
          }
          if (!nodeIds.has(it.to)) {
            fail(scope, `net edge "${it.id}" references unknown to node "${it.to}"`);
          }
          continue;
        }
        if (it.type === 'zone') {
          if (
            typeof it.x !== 'number' ||
            typeof it.y !== 'number' ||
            typeof it.w !== 'number' ||
            typeof it.h !== 'number'
          ) {
            fail(scope, `W5-C5 net zone "${it.id}" must specify numeric x, y, w, h`);
          } else if (it.x < 0 || it.y < 0 || it.x + it.w > 370 || it.y + it.h > 260) {
            fail(
              scope,
              `W5-C5 net zone "${it.id}" (${it.x},${it.y},${it.w},${it.h}) outside viewBox 370x260`
            );
          }
          continue;
        }
        if (it.type !== 'node' && it.type !== 'box') {
          fail(scope, `net layout allows node/box/edge/zone items only (got ${it.type}:${it.id})`);
          continue;
        }
        if (typeof it.x !== 'number' || typeof it.y !== 'number') {
          fail(scope, `net node "${it.id}" must specify numeric x and y`);
        }
        for (const pid of it.parents || []) {
          if (!nodeIds.has(pid)) {
            fail(scope, `net node "${it.id}" references unknown parent "${pid}"`);
          }
        }
        if (it.type === 'box' || it.shape === 'box') {
          const bw = it.w ?? 88;
          const vals = boxValuesById.get(it.id) || new Set();
          let maxLines = 1;
          for (const v of vals) {
            const lines = wrapCheck(v, bw);
            if (lines > 2) {
              fail(
                scope,
                `W5-C5 net box "${it.id}" text "${v}" exceeds 2 lines at w=${bw}`
              );
            }
            if (lines > maxLines) maxLines = lines;
          }
          const bh = maxLines >= 2 ? 52 : (ch.compactBoxes ? 32 : 36);
          const left = it.x - bw / 2;
          const right = it.x + bw / 2;
          const top = it.y - bh / 2;
          const bottom = it.y + bh / 2 + (it.sub ? 16 : 0);
          if (left < 0 || right > 370 || top < 0 || bottom > 260) {
            fail(
              scope,
              `W5-C5 net box "${it.id}" bounds [${left.toFixed(1)},${top.toFixed(1)},${right.toFixed(1)},${bottom.toFixed(1)}] outside viewBox 370x260`
            );
          }
          boxRects.push({
            id: it.id,
            left,
            right,
            top,
            bottom: it.y + bh / 2,
          });
        }
      }
      // W5-C5: No overlapping boxes in the same chapter
      for (let i = 0; i < boxRects.length; i += 1) {
        for (let j = i + 1; j < boxRects.length; j += 1) {
          const a = boxRects[i];
          const b = boxRects[j];
          const overlapX = a.left < b.right && a.right > b.left;
          const overlapY = a.top < b.bottom && a.bottom > b.top;
          if (overlapX && overlapY) {
            fail(scope, `W5-C5 net boxes "${a.id}" and "${b.id}" overlap`);
          }
        }
      }
    } else if (ch.layout === 'grid') {
      const rows = ch.grid?.rows || 3;
      const cols = ch.grid?.cols || 3;
      const labelWidth = ch.grid?.labelWidth != null ? Number(ch.grid.labelWidth) : 64;
      if (Array.isArray(ch.grid?.rowLabels)) {
        const maxRowLblW = labelWidth >= 96 ? 6 : 4.5;
        for (const rl of ch.grid.rowLabels) {
          const w = measureSayWidth(String(rl));
          if (w > maxRowLblW) {
            fail(
              scope,
              `W6-C4 grid rowLabel "${rl}" width ${w} > ${maxRowLblW} (labelWidth=${labelWidth})`
            );
          }
        }
      }
      const maxBigLen = rows >= 5 ? 6 : 12;
      const usedSquares = new Set();
      const gridItemIds = new Set();
      for (const it of ch.items || []) {
        if (it.row == null && it.col == null) continue;
        gridItemIds.add(it.id);
        if (it.row < 1 || it.row > rows || it.col < 1 || it.col > cols) {
          fail(scope, `grid item "${it.id}" (${it.row},${it.col}) outside ${rows}x${cols}`);
        }
        const key = `${it.row},${it.col}`;
        if (usedSquares.has(key)) {
          fail(scope, `grid square (${key}) shared by multiple items including "${it.id}"`);
        }
        usedSquares.add(key);
        if (ch.grid?.big && it.value !== undefined) {
          const len = String(it.value).length;
          if (len > maxBigLen) {
            fail(
              scope,
              `W6-C4 grid.big item "${it.id}" text length ${len} > ${maxBigLen} ("${it.value}")`
            );
          }
        }
      }
      if (ch.grid?.big) {
        for (const st of ch.steps || []) {
          if ((st.op === 'show' || st.op === 'set') && st.value !== undefined && gridItemIds.has(st.id)) {
            const len = String(st.value).length;
            if (len > maxBigLen) {
              fail(
                scope,
                `W6-C4 grid.big step value for "${st.id}" length ${len} > ${maxBigLen} ("${st.value}")`
              );
            }
          }
        }
      }
    }

    // Check 5: max 8 items (9 for grid)
    const maxItems = ch.layout === 'grid' ? 9 : 8;
    const itemCount = (ch.items || []).length;
    if (itemCount > maxItems) {
      fail(scope, `P6: items count ${itemCount} exceeds max ${maxItems}`);
    }

    // Check 6: step count 5..12 basic, 3..12 advanced
    const steps = ch.steps || [];
    const minSteps = ch.level === 'advanced' ? 3 : 5;
    if (steps.length < minSteps || steps.length > 12) {
      fail(scope, `P7: steps count ${steps.length} outside ${minSteps}..12 (${ch.level})`);
    }

    // Check 1, 3, 13, 14, 15: 1 op per step, note <= 2, say <= 22, why on non-note <= 22, why != say
    let noteCount = 0;
    for (let i = 0; i < steps.length; i += 1) {
      totalSteps += 1;
      const st = steps[i];
      if (!VALID_OPS.has(st.op)) {
        fail(scope, `step ${i}: invalid op "${st.op}"`);
      }
      if (st.op === 'note') noteCount += 1;
      if (typeof st.say !== 'string' || st.say.length === 0) {
        fail(scope, `step ${i}: missing say`);
      } else {
        const w = measureSayWidth(st.say);
        if (w > 22) {
          fail(scope, `P3 step ${i}: say width ${w} > 22 ("${st.say}")`);
        }
      }

      if (st.op !== 'note') {
        if (typeof st.why !== 'string' || st.why.trim().length === 0) {
          fail(scope, `Check 13 step ${i} (${st.op}): missing why`);
        }
      }
      if (st.why !== undefined) {
        checkWidth(scope, `step ${i} why`, st.why, 22);
        if (typeof st.say === 'string' && st.why.trim() === st.say.trim()) {
          fail(scope, `Check 15 step ${i}: why and say must not be identical ("${st.why}")`);
        }
      }
    }
    if (noteCount > 2) {
      fail(scope, `P2: note count ${noteCount} exceeds max 2`);
    }

    // Check 4 & 17: glossary paraphrase on first occurrence (context -> ask -> hint -> steps -> learned -> sowhat)
    const gViolations = validateChapterGlossary(ch);
    for (const v of gViolations) {
      fail(scope, `P4 glossary: "${v.term}" missing paraphrase "${v.paraphrase}" in "${v.text}"`);
    }

    // Check 2 & 8: focus <= 1 (or 2 adjacent in row) & state incremental consistency
    let prev = createInitialState(ch);
    for (let i = 0; i < steps.length; i += 1) {
      const nextIncremental = applyStep(prev, steps[i]);
      const nextFromZero = computeState(ch, i);
      if (serializeState(nextIncremental) !== serializeState(nextFromZero)) {
        fail(scope, `Check 8 step ${i}: computeState(0..${i}) differs from incremental applyStep`);
        break;
      }

      if (Array.isArray(nextIncremental.focus)) {
        if (nextIncremental.focus.length !== 2) {
          fail(scope, `P1 step ${i}: focus array must have length 2`);
        } else if (ch.layout !== 'row') {
          fail(scope, `P1 step ${i}: 2-item focus only allowed in row layout`);
        } else {
          const [a, b] = nextIncremental.focus;
          const ia = nextIncremental.order.indexOf(a);
          const ib = nextIncremental.order.indexOf(b);
          if (ia === -1 || ib === -1 || Math.abs(ia - ib) !== 1) {
            fail(scope, `P1 step ${i}: focused pair [${a}, ${b}] are not adjacent in row`);
          }
        }
      }
      prev = nextIncremental;
    }

    // Check 7: expectEnd
    const finalState = computeState(ch, steps.length - 1);
    if (typeof ch.expectEnd !== 'function') {
      fail(scope, 'Check 7: missing expectEnd function');
    } else if (!ch.expectEnd(finalState)) {
      fail(scope, 'Check 7: expectEnd(finalState) returned false');
    }
  }
}

// Check story.js and story.css for forbidden v1 UI tokens & Audit2 P1-5 (intro <= 2 visible text blocks)
for (const coreFile of ['anim/core/story.js', 'anim/core/story.css']) {
  const txt = fs.readFileSync(path.join(siteDir, coreFile), 'utf8');
  for (const tok of ['role="tablist"', 'type="range"', 'anim-legend', 'anim-counters', 'anim-vars', 'anim-think']) {
    if (txt.includes(tok)) fail(coreFile, `Check 10: forbidden v1 token "${tok}"`);
  }
}
{
  const storyJs = fs.readFileSync(path.join(siteDir, 'anim/core/story.js'), 'utf8');
  const introMatch = storyJs.match(/function renderIntroScreen\(\)[\s\S]*?<main[^>]*story-screen-intro[^>]*>([\s\S]*?)<\/main>/);
  if (!introMatch) {
    fail('anim/core/story.js', 'P1-5: renderIntroScreen main block not found');
  } else {
    const introBody = introMatch[1].replace(/<details[\s\S]*?<\/details>/g, '');
    const visibleTextBlocks = (introBody.match(/<(h1|h2|p|dt|dd)\b/g) || []).length;
    if (visibleTextBlocks > 2) {
      fail('anim/core/story.js', `P1-5: intro screen has ${visibleTextBlocks} visible text blocks (max 2)`);
    }
  }
}

if (errors.length > 0) {
  console.error(`check-stories FAILED (${errors.length} error(s)):`);
  for (const e of errors) console.error('  -', e);
  process.exit(1);
}

console.log(
  `check-stories PASSED: ${SLUGS.length} stories, ${totalChapters} chapters, ${totalSteps} steps, 0 errors.`
);
