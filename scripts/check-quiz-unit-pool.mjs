#!/usr/bin/env node
/**
 * Regression check: verify quiz.html ?unit=fe-xxxx uses the exact Q_UNIT_MAP question pool
 * across all 55 units WITHOUT a 5-question cap for:
 *  - getFilteredPool()
 *  - #primaryStartBtn click (all N exact unit questions, even when unrelated wrong answers exist)
 *  - #startFilteredBtn click (all N exact unit questions via default "全問" chip)
 *  - ?unit=fe-xxxx&n=all auto-start (all N exact unit questions)
 *  - ?unit=fe-xxxx&n=1 auto-start (1 exact unit question for 今日の1問)
 *  - #unitBanner & #primaryStartBtn text (exact title & 全N問 wording)
 */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const siteDir = path.resolve(__dirname, '..');

const unitMapSrc = fs.readFileSync(path.join(siteDir, 'unit-map.js'), 'utf8');
const refMapSrc = fs.readFileSync(path.join(siteDir, 'ref-map.js'), 'utf8');
const animMapSrc = fs.readFileSync(path.join(siteDir, 'anim-map.js'), 'utf8');
const qAnimMapPath = path.join(siteDir, 'q-anim-map.js');
const qAnimMapSrc = fs.existsSync(qAnimMapPath) ? fs.readFileSync(qAnimMapPath, 'utf8') : '';
const qUnitMapSrc = fs.readFileSync(path.join(siteDir, 'q-unit-map.js'), 'utf8');
const syncEnvSrc = fs.readFileSync(path.join(siteDir, 'sync-env.js'), 'utf8');
const quizHtml = fs.readFileSync(path.join(siteDir, 'quiz.html'), 'utf8');

const scriptMatch = quizHtml.match(/<script>([\s\S]*?)<\/script>\s*<\/body>/);
if (!scriptMatch) {
  console.error('Failed to extract inline <script> from quiz.html');
  process.exit(1);
}
const inlineScript = scriptMatch[1];

const metaCtx = {};
vm.runInNewContext(
  `${unitMapSrc}\n${qUnitMapSrc}\nthis.UNIT_MAP = UNIT_MAP;\nthis.Q_UNIT_MAP = Q_UNIT_MAP;`,
  metaCtx
);
const UNIT_MAP = metaCtx.UNIT_MAP;
const Q_UNIT_MAP = metaCtx.Q_UNIT_MAP;
const bank = JSON.parse(quizHtml.match(/const\s+BANK\s*=\s*(\[[\s\S]*?\]);/)[1]);

const expectedByUnit = new Map();
for (const uid of Object.keys(UNIT_MAP)) {
  expectedByUnit.set(
    uid,
    bank
      .filter((q) => Q_UNIT_MAP[q.id] === uid)
      .map((q) => q.id)
      .sort((a, b) => a - b)
  );
}

function makeFakeElement(id = '') {
  const classes = new Set();
  const listeners = new Map();
  const children = [];
  const attrs = new Map();
  const el = {
    id,
    value: 'all',
    textContent: '',
    innerHTML: '',
    open: false,
    disabled: false,
    style: {},
    children,
    onclick: null,
    classList: {
      add: (...cs) => cs.forEach((c) => classes.add(c)),
      remove: (...cs) => cs.forEach((c) => classes.delete(c)),
      contains: (c) => classes.has(c),
      toggle: (c, force) => {
        if (force === undefined) {
          if (classes.has(c)) classes.delete(c);
          else classes.add(c);
        } else if (force) classes.add(c);
        else classes.delete(c);
      },
    },
    addEventListener(type, fn) {
      if (!listeners.has(type)) listeners.set(type, []);
      listeners.get(type).push(fn);
    },
    appendChild(child) {
      children.push(child);
      return child;
    },
    querySelectorAll() {
      return [];
    },
    getAttribute(k) {
      return attrs.has(k) ? attrs.get(k) : null;
    },
    setAttribute(k, v) {
      attrs.set(k, String(v));
    },
    insertAdjacentHTML() {},
    select() {},
  };
  return el;
}

function runQuizPage(search, { seedWrongLog = [] } = {}) {
  const elements = new Map();
  const getEl = (id) => {
    if (!elements.has(id)) elements.set(id, makeFakeElement(id));
    return elements.get(id);
  };
  const lsMap = new Map();
  if (seedWrongLog.length > 0) {
    lsMap.set('fequiz_log_v1', JSON.stringify(seedWrongLog));
  }
  const ssMap = new Map();

  const ctx = {
    URL,
    URLSearchParams,
    TextEncoder,
    btoa: (s) => Buffer.from(s, 'binary').toString('base64'),
    console,
    Math,
    Date,
    Set,
    Map,
    Array,
    Object,
    Number,
    String,
    JSON,
    parseInt,
    location: {
      search,
      href: `https://hann451.github.io/fe-exam-site/quiz.html${search}`,
      origin: 'https://hann451.github.io',
    },
    history: { length: 1, back() {} },
    navigator: {},
    localStorage: {
      getItem: (k) => (lsMap.has(k) ? lsMap.get(k) : null),
      setItem: (k, v) => lsMap.set(k, String(v)),
      removeItem: (k) => lsMap.delete(k),
    },
    sessionStorage: {
      getItem: (k) => (ssMap.has(k) ? ssMap.get(k) : null),
      setItem: (k, v) => ssMap.set(k, String(v)),
      removeItem: (k) => ssMap.delete(k),
    },
    document: {
      getElementById: getEl,
      createElement: () => makeFakeElement(),
      execCommand: () => false,
    },
    window: {
      addEventListener() {},
    },
  };

  vm.runInNewContext(
    `${unitMapSrc}\n${refMapSrc}\n${animMapSrc}\n${qAnimMapSrc}\n${qUnitMapSrc}\n${syncEnvSrc}\n${inlineScript}\n` +
      `this.__api = { getFilteredPool, getUnitPoolById, getSession: () => session, getActiveUnitId: () => activeUnitId };`,
    ctx
  );

  return {
    getEl,
    api: ctx.__api,
  };
}

const errors = [];
const unitIds = Object.keys(UNIT_MAP);
if (unitIds.length !== 55) {
  errors.push(`Expected 55 units in UNIT_MAP, got ${unitIds.length}`);
}

for (const uid of unitIds) {
  const entry = UNIT_MAP[uid];
  const expected = expectedByUnit.get(uid) || [];
  if (expected.length === 0) {
    errors.push(`[${uid}] has 0 questions in Q_UNIT_MAP`);
    continue;
  }

  // Pick a wrong question from a DIFFERENT unit to prove unrelated wrong history does not leak into ?unit=
  const foreignQ = bank.find((q) => Q_UNIT_MAP[q.id] !== uid);
  const seedWrongLog = foreignQ
    ? [{ id: 'w_foreign', q: `fe-site:${foreignQ.id}`, u: Q_UNIT_MAP[foreignQ.id], ok: false, at: '2026-12-28T09:00:00+09:00' }]
    : [];

  // 1. Setup screen (?unit=fe-xxxx)
  const page = runQuizPage(`?unit=${uid}`, { seedWrongLog });
  const filteredIds = page.api
    .getFilteredPool()
    .map((q) => q.id)
    .sort((a, b) => a - b);

  if (JSON.stringify(filteredIds) !== JSON.stringify(expected)) {
    errors.push(`[${uid}] getFilteredPool()=${JSON.stringify(filteredIds)} !== Q_UNIT_MAP=${JSON.stringify(expected)}`);
  }

  const banner = page.getEl('unitBanner');
  if (banner.classList.contains('hidden')) {
    errors.push(`[${uid}] unitBanner should be visible`);
  }
  if (banner.classList.contains('is-warn')) {
    errors.push(`[${uid}] unitBanner should not have is-warn class ("${banner.textContent}")`);
  }
  if (banner.textContent.includes('近い問題') || banner.textContent.includes('まだありません')) {
    errors.push(`[${uid}] unitBanner contains vague/stale wording: "${banner.textContent}"`);
  }
  const expectedBannerText = `『${entry.title}』の問題（全${expected.length}問）を出題します`;
  if (banner.textContent !== expectedBannerText) {
    errors.push(`[${uid}] unitBanner="${banner.textContent}" !== "${expectedBannerText}"`);
  }

  const primaryBtn = page.getEl('primaryStartBtn');
  const expectedBtnText = `▶ 全${expected.length}問を解く`;
  if (primaryBtn.textContent !== expectedBtnText) {
    errors.push(`[${uid}] primaryStartBtn="${primaryBtn.textContent}" !== "${expectedBtnText}"`);
  }

  // 2. Clicking #primaryStartBtn -> ALL unit questions (no 5-question cap)
  primaryBtn.onclick();
  const sPrimary = page.api.getSession();
  const expectedSet = new Set(expected);
  const primaryIds = (sPrimary?.list || []).map((q) => q.id).sort((a, b) => a - b);
  if (JSON.stringify(primaryIds) !== JSON.stringify(expected)) {
    errors.push(`[${uid}] primaryStartBtn started ${JSON.stringify(primaryIds)} !== all unit questions ${JSON.stringify(expected)}`);
  }

  // 3. Clicking #startFilteredBtn -> ALL unit questions (default 全問 chip for ?unit=)
  page.getEl('startFilteredBtn').onclick();
  const sFiltered = page.api.getSession();
  const filteredStartIds = (sFiltered?.list || []).map((q) => q.id).sort((a, b) => a - b);
  if (JSON.stringify(filteredStartIds) !== JSON.stringify(expected)) {
    errors.push(`[${uid}] startFilteredBtn started ${JSON.stringify(filteredStartIds)} !== all unit questions ${JSON.stringify(expected)}`);
  }

  // 4. Auto-start (?unit=fe-xxxx&n=all) -> ALL unit questions
  const autoAllPage = runQuizPage(`?unit=${uid}&n=all`, { seedWrongLog });
  const sAutoAll = autoAllPage.api.getSession();
  const autoAllIds = (sAutoAll?.list || []).map((q) => q.id).sort((a, b) => a - b);
  if (JSON.stringify(autoAllIds) !== JSON.stringify(expected)) {
    errors.push(`[${uid}] ?n=all started ${JSON.stringify(autoAllIds)} !== all unit questions ${JSON.stringify(expected)}`);
  }

  // 5. Auto-start (?unit=fe-xxxx&n=1) -> 1 exact unit question (今日の1問)
  const autoOnePage = runQuizPage(`?unit=${uid}&n=1`, { seedWrongLog });
  const sAutoOne = autoOnePage.api.getSession();
  const autoOneIds = (sAutoOne?.list || []).map((q) => q.id);
  if (autoOneIds.length !== 1 || !expectedSet.has(autoOneIds[0])) {
    errors.push(`[${uid}] ?n=1 started ${JSON.stringify(autoOneIds)} vs expected 1 question from ${JSON.stringify(expected)}`);
  }
}

if (errors.length > 0) {
  console.error(`check-quiz-unit-pool FAILED (${errors.length} error(s)):`);
  for (const e of errors) console.error('  -', e);
  process.exit(1);
}

console.log(`check-quiz-unit-pool PASSED: all ${unitIds.length}/55 units serve all N unit questions across getFilteredPool, primaryStartBtn, startFilteredBtn, ?n=all, and unitBanner (0 errors).`);
