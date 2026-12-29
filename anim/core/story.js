/**
 * 初学者向け v3 ストーリープレイヤー（問い→理由→答え）
 * 状態計算（ステップ0から純粋に適用）、5画面切り替え（A冒頭・B問い・C再生・D章の結末・E結末）、URL対応、操作制御
 */
import { createStage } from './stage.js';

export const VALID_OPS = new Set([
  'show',
  'hide',
  'focus',
  'set',
  'swap',
  'move',
  'done',
  'push',
  'pop',
  'link',
  'badge',
  'cursor',
  'note',
]);

export function createInitialState(chapter) {
  const order = [];
  const hidden = new Set();
  const done = new Set();
  const values = {};
  const badges = {};
  const links = {};
  const tubes = {};
  const boxRoom = {};

  for (const it of chapter.items || []) {
    if (it.hidden) hidden.add(it.id);
    if (it.value !== undefined) values[it.id] = it.value;
    if (it.type === 'card' || it.type === 'slot' || it.type === 'node') {
      if (!it.below && it.expr === undefined) order.push(it.id);
    }
    if (it.type === 'tube') {
      tubes[it.id] = Array.isArray(it.items) ? it.items.slice() : [];
    }
    if (it.type === 'arrow') {
      links[it.id] = { from: it.from, to: it.to };
    }
    if ((it.type === 'box' || it.type === 'card') && it.room) {
      boxRoom[it.id] = it.room;
    }
  }

  return {
    order,
    hidden,
    done,
    values,
    badges,
    links,
    tubes,
    boxRoom,
    focus: null,
    cursor: null,
  };
}

function cloneState(s) {
  const tubes = {};
  for (const [k, v] of Object.entries(s.tubes)) tubes[k] = v.slice();
  const links = {};
  for (const [k, v] of Object.entries(s.links)) links[k] = { ...v };
  return {
    order: s.order.slice(),
    hidden: new Set(s.hidden),
    done: new Set(s.done),
    values: { ...s.values },
    badges: { ...s.badges },
    links,
    tubes,
    boxRoom: { ...(s.boxRoom || {}) },
    focus: Array.isArray(s.focus) ? s.focus.slice() : s.focus,
    cursor: s.cursor,
  };
}

function removeFromFocus(focus, idsToRemove) {
  if (!focus) return null;
  const set = new Set(idsToRemove);
  if (Array.isArray(focus)) {
    const rest = focus.filter((id) => !set.has(id));
    if (rest.length === 0) return null;
    if (rest.length === 1) return rest[0];
    return rest;
  }
  return set.has(focus) ? null : focus;
}

export function applyStep(prevState, step) {
  const s = cloneState(prevState);
  switch (step.op) {
    case 'note':
      break;
    case 'show': {
      const id = step.id;
      s.hidden.delete(id);
      if (step.value !== undefined) s.values[id] = step.value;
      if (step.focus) s.focus = id;
      break;
    }
    case 'hide': {
      const id = step.id;
      s.hidden.add(id);
      s.focus = removeFromFocus(s.focus, [id]);
      break;
    }
    case 'focus': {
      if (Array.isArray(step.ids)) s.focus = step.ids.slice();
      else s.focus = step.id ?? null;
      break;
    }
    case 'set': {
      s.values[step.id] = step.value;
      if (step.focus) s.focus = step.id;
      break;
    }
    case 'swap': {
      const [a, b] = step.ids;
      const ia = s.order.indexOf(a);
      const ib = s.order.indexOf(b);
      if (ia !== -1 && ib !== -1) {
        s.order[ia] = b;
        s.order[ib] = a;
      }
      break;
    }
    case 'move': {
      const id = step.id;
      const to = step.to;
      if (typeof to === 'string') {
        s.boxRoom[id] = to;
        if (step.focus) s.focus = id;
        break;
      }
      const idx = s.order.indexOf(id);
      if (idx !== -1) {
        s.order.splice(idx, 1);
        s.order.splice(to, 0, id);
      } else {
        // Inserting an item from outside (e.g. replacing an empty slot)
        const replaced = s.order[to];
        if (replaced) s.hidden.add(replaced);
        s.order.splice(to, 1, id);
        s.hidden.delete(id);
      }
      break;
    }
    case 'done': {
      const ids = Array.isArray(step.ids) ? step.ids : [step.id];
      for (const id of ids) s.done.add(id);
      s.focus = removeFromFocus(s.focus, ids);
      break;
    }
    case 'push': {
      const tubeId = step.tube || Object.keys(s.tubes)[0];
      if (!s.tubes[tubeId]) s.tubes[tubeId] = [];
      s.hidden.delete(step.id);
      s.tubes[tubeId].push(step.id);
      s.focus = step.focus ? step.id : removeFromFocus(s.focus, [step.id]);
      break;
    }
    case 'pop': {
      const tubeId = step.tube || Object.keys(s.tubes)[0];
      const arr = s.tubes[tubeId] || [];
      const isQueue = step.kind === 'queue' || tubeId === 'qu';
      const count = step.count || 1;
      for (let i = 0; i < count; i += 1) {
        const popped = isQueue ? arr.shift() : arr.pop();
        if (popped) s.hidden.add(popped);
      }
      break;
    }
    case 'link': {
      const cur = s.links[step.id] || {};
      s.links[step.id] = {
        from: step.from ?? cur.from,
        to: step.to ?? cur.to,
      };
      break;
    }
    case 'badge': {
      s.badges[step.id] = step.text ?? step.value;
      s.focus = step.id;
      break;
    }
    case 'cursor': {
      s.cursor = step.line ?? null;
      break;
    }
    default:
      throw new Error(`Unknown op: ${step.op}`);
  }
  return s;
}

export function computeState(chapter, stepIdx) {
  let state = createInitialState(chapter);
  const limit = Math.min(stepIdx, (chapter.steps || []).length - 1);
  for (let i = 0; i <= limit; i += 1) {
    state = applyStep(state, chapter.steps[i]);
  }
  return state;
}

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  }[c]));
}

function safeBackUrl(raw) {
  if (!raw || typeof raw !== 'string') return null;
  try {
    const u = new URL(raw, location.href);
    if (u.protocol === 'https:' || u.protocol === 'http:' || u.protocol === 'file:') {
      return u.href;
    }
  } catch {
    // ignore
  }
  return null;
}

function prefersReducedMotion() {
  return Boolean(globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches);
}

export function mountStory(rootEl, story) {
  const params = new URLSearchParams(location.search);
  const from = params.get('from') || '';
  const qParam = params.get('q') || '';
  const chParam = params.get('ch') || '';
  const stepParam = params.get('step');
  const returnUrl = safeBackUrl(params.get('return') || params.get('back') || '');

  const chapters = story.chapters || [];
  const basicChapters = chapters.filter((c) => c.level === 'basic');
  const advChapters = chapters.filter((c) => c.level === 'advanced');
  const lastBasicIdx = chapters.reduce((acc, c, i) => (c.level === 'basic' ? i : acc), -1);

  // Resolve exit navigation
  function goExternalBack() {
    if (returnUrl) {
      location.href = returnUrl;
      return;
    }
    if (from === 'quiz') {
      location.href = qParam
        ? `../quiz.html?resume=${encodeURIComponent(qParam)}`
        : '../quiz.html?from=anim';
      return;
    }
    if (from === 'learn') {
      location.href = '../learn.html?from=anim';
      return;
    }
    if (from === 'note') {
      if (history.length > 1) history.back();
      else location.href = 'index.html';
      return;
    }
    location.href = 'index.html';
  }

  function externalBackLabel() {
    if (from === 'quiz') return 'クイズへ戻る';
    if (from === 'learn') return '解説へ戻る';
    if (from === 'note') return 'ノートへ戻る';
    return '一覧へ戻る';
  }

  function chapterProgressText(ch) {
    if (ch.level === 'basic') {
      const bi = basicChapters.findIndex((c) => c.id === ch.id);
      return `${bi + 1} / ${basicChapters.length}`;
    }
    if (advChapters.length > 1) {
      const ai = advChapters.findIndex((c) => c.id === ch.id);
      return `発展 ${ai + 1} / ${advChapters.length}`;
    }
    return '発展';
  }

  let screen = 'intro'; // 'intro' (A) | 'ask' (B) | 'play' (C) | 'chapterEnd' (D) | 'outro' (E)
  let activeChapterIdx = 0;
  let stepIdx = 0;
  let directEntry = false;
  let autoPlayOn = false;
  let autoTimer = null;
  let isAnimating = false;
  let pendingNext = false;
  let lastNextClickAt = 0;
  let animTimer = null;
  let captionTimer = null;
  let whyTimer = null;
  let lastWhyText = null;
  let stageCtrl = null;

  // Check URL entry (?ch= takes precedence over ?q= so Q_ANIM_MAP is the single source of truth):
  // Direct entry always skips A and opens Screen B (問いカード) so context & ask are shown first.
  if (chParam) {
    const idx = chapters.findIndex((c) => c.id === chParam);
    if (idx >= 0) {
      activeChapterIdx = idx;
      if (stepParam !== null && stepParam !== '') {
        const parsedStep = Number.parseInt(stepParam, 10);
        stepIdx = Number.isInteger(parsedStep)
          ? Math.max(0, Math.min(chapters[idx].steps.length - 1, parsedStep))
          : 0;
        screen = 'play';
      } else {
        stepIdx = 0;
        screen = 'ask';
      }
      directEntry = true;
    } else {
      console.warn(`[story] Unknown chapter "${chParam}" in "${story.slug}", opening first chapter`);
      activeChapterIdx = 0;
      stepIdx = 0;
      screen = 'ask';
      directEntry = true;
    }
  } else if (qParam && story.quizChapter?.[Number(qParam)]) {
    const targetId = story.quizChapter[Number(qParam)];
    const idx = chapters.findIndex((c) => c.id === targetId);
    if (idx >= 0) {
      activeChapterIdx = idx;
      stepIdx = 0;
      screen = 'ask';
      directEntry = true;
    }
  }

  function clearTimers() {
    if (autoTimer) {
      clearInterval(autoTimer);
      autoTimer = null;
    }
    if (animTimer) {
      clearTimeout(animTimer);
      animTimer = null;
    }
    if (captionTimer) {
      clearTimeout(captionTimer);
      captionTimer = null;
    }
    if (whyTimer) {
      clearTimeout(whyTimer);
      whyTimer = null;
    }
    isAnimating = false;
    pendingNext = false;
  }

  function stopAutoPlay() {
    autoPlayOn = false;
    if (autoTimer) {
      clearInterval(autoTimer);
      autoTimer = null;
    }
    const autoBtn = rootEl.querySelector('#storyAutoBtn');
    if (autoBtn) autoBtn.setAttribute('aria-pressed', 'false');
  }

  function startAutoPlay() {
    stopAutoPlay();
    autoPlayOn = true;
    const autoBtn = rootEl.querySelector('#storyAutoBtn');
    if (autoBtn) autoBtn.setAttribute('aria-pressed', 'true');
    autoTimer = setInterval(() => {
      if (screen !== 'play') {
        stopAutoPlay();
        return;
      }
      advanceOne(false);
    }, 4000);
  }

  function openChapterAsk(idx, isDirect = false) {
    activeChapterIdx = idx;
    stepIdx = 0;
    directEntry = isDirect;
    screen = 'ask';
    renderAskScreen();
  }

  function legacyLinkHtml() {
    if (story.legacy === false) return '';
    const legacyHref = `legacy/${encodeURIComponent(story.slug)}.html${location.search || ''}`;
    return `<div class="story-legacy-wrap">
      <a class="story-legacy-link" href="${escapeHtml(legacyHref)}">くわしい版（上級者向け）</a>
    </div>`;
  }

  /* ---------- Screen A: 冒頭画面 (Intro - Audit2 P1-5: max 2 visible text blocks) ---------- */
  function renderIntroScreen() {
    clearTimers();
    autoPlayOn = false;
    const intro = story.intro || {};
    rootEl.innerHTML = `
      <div class="story-shell" data-screen="intro">
        <header class="story-topbar">
          <button type="button" class="story-back" id="storyBackBtn">← もどる</button>
          <div class="story-top-title">${escapeHtml(story.title)}</div>
          <div class="story-top-step"></div>
        </header>
        <main class="story-main story-screen-intro">
          <h1 class="story-hero">${escapeHtml(intro.topic || story.title)}</h1>
          <p class="story-intro-why">${escapeHtml(intro.why || '')}</p>
          <div class="story-cta-wrap">
            <button type="button" class="story-primary-btn" id="storyStartBtn">はじめる ▶</button>
          </div>
          <details class="story-picker">
            <summary>章を選ぶ ›</summary>
            <div class="story-chapters">
              ${basicChapters
                .map(
                  (ch, i) => `
                <button type="button" class="story-ch-btn" data-ch-id="${escapeHtml(ch.id)}">
                  <span><span class="story-ch-num">${i + 1}.</span>${escapeHtml(ch.title)}</span>
                  <span aria-hidden="true">›</span>
                </button>`
                )
                .join('')}
              ${advChapters
                .map(
                  (ch) => `
                <button type="button" class="story-ch-btn story-ch-btn-adv" data-ch-id="${escapeHtml(ch.id)}">
                  <span><span class="story-ch-num">発展</span>${escapeHtml(ch.title)}</span>
                  <span aria-hidden="true">›</span>
                </button>`
                )
                .join('')}
            </div>
          </details>
          ${legacyLinkHtml()}
        </main>
      </div>
    `;

    rootEl.querySelector('#storyBackBtn').addEventListener('click', goExternalBack);
    rootEl.querySelector('#storyStartBtn').addEventListener('click', () => {
      openChapterAsk(0, false);
    });
    rootEl.querySelectorAll('[data-ch-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = chapters.findIndex((c) => c.id === btn.dataset.chId);
        if (idx >= 0) openChapterAsk(idx, false);
      });
    });
  }

  /* ---------- Screen B: 問いカード (Ask) ---------- */
  function renderAskScreen() {
    clearTimers();
    autoPlayOn = false;
    const ch = chapters[activeChapterIdx];
    rootEl.innerHTML = `
      <div class="story-shell" data-screen="ask">
        <header class="story-topbar">
          <button type="button" class="story-back" id="storyBackBtn">← もどる</button>
          <div class="story-top-title">${escapeHtml(ch.title)}</div>
          <div class="story-top-step">${escapeHtml(chapterProgressText(ch))}</div>
        </header>
        <main class="story-main story-screen-ask">
          <p class="story-meta">${escapeHtml(story.title)} ・ ${escapeHtml(chapterProgressText(ch))}</p>
          <p class="story-context">${escapeHtml(ch.context || '')}</p>
          <div class="story-ask-block">
            <p class="story-ask-tag">問い</p>
            <h1 class="story-hero">${escapeHtml(ch.ask || '')}</h1>
          </div>
          <div class="story-cta-wrap">
            <button type="button" class="story-primary-btn" id="storyBeginChapterBtn">はじめる ▶</button>
          </div>
        </main>
      </div>
    `;

    rootEl.querySelector('#storyBackBtn').addEventListener('click', () => {
      if (directEntry && from) {
        goExternalBack();
      } else {
        screen = 'intro';
        renderIntroScreen();
      }
    });

    rootEl.querySelector('#storyBeginChapterBtn').addEventListener('click', () => {
      stepIdx = 0;
      screen = 'play';
      renderPlayScreen();
    });
  }

  /* ---------- Screen C: 再生画面 (Play - Audit2 P1-6) ---------- */
  function setWhyContent(whyEl, text) {
    if (text) {
      whyEl.classList.remove('is-hidden', 'is-empty');
      whyEl.innerHTML = `<span class="story-why-prefix">なぜ：</span>${escapeHtml(text)}`;
    } else {
      whyEl.classList.add('is-hidden', 'is-empty');
      whyEl.textContent = '';
    }
  }

  function updatePlayStep({ animate = false } = {}) {
    const ch = chapters[activeChapterIdx];
    const step = ch.steps[stepIdx];
    const state = computeState(ch, stepIdx);
    const reduced = prefersReducedMotion();
    const useMotion = animate && !reduced;

    const topStep = rootEl.querySelector('#storyTopStep');
    const prevBtn = rootEl.querySelector('#storyPrevBtn');
    const subEl = rootEl.querySelector('#storySubtitle');
    const whyEl = rootEl.querySelector('#storyWhy');
    const askBarEl = rootEl.querySelector('.story-ask-bar');

    if (topStep) topStep.textContent = `${stepIdx + 1} / ${ch.steps.length}`;
    if (prevBtn) prevBtn.disabled = stepIdx <= 0;
    if (askBarEl) askBarEl.classList.toggle('is-compact', stepIdx >= 1);

    if (stageCtrl) {
      stageCtrl.render(state, { step, instant: !useMotion });
    }

    if (captionTimer) {
      clearTimeout(captionTimer);
      captionTimer = null;
    }
    if (whyTimer) {
      clearTimeout(whyTimer);
      whyTimer = null;
    }

    // P1-6: Show 'why' ONLY on the first step where a given reason appears; hide when repeating
    const prevStepWhy = stepIdx > 0 ? (ch.steps[stepIdx - 1]?.why || '') : '';
    const rawWhy = step.why || '';
    const displayWhy = rawWhy && rawWhy !== prevStepWhy ? rawWhy : '';
    const whyChanged = lastWhyText !== displayWhy;

    if (useMotion) {
      isAnimating = true;
      subEl.classList.add('is-fading');
      captionTimer = setTimeout(() => {
        subEl.textContent = step.say;
        subEl.classList.remove('is-fading');
      }, 600);

      if (whyEl && whyChanged) {
        whyEl.classList.add('is-fading');
        whyTimer = setTimeout(() => {
          setWhyContent(whyEl, displayWhy);
          whyEl.classList.remove('is-fading');
        }, 150);
      }

      if (animTimer) clearTimeout(animTimer);
      animTimer = setTimeout(() => {
        isAnimating = false;
        if (pendingNext) {
          pendingNext = false;
          advanceOne(true);
        }
      }, 620);
    } else {
      isAnimating = false;
      pendingNext = false;
      subEl.classList.remove('is-fading');
      subEl.textContent = step.say;
      if (whyEl) {
        whyEl.classList.remove('is-fading');
        if (whyChanged || lastWhyText === null) {
          setWhyContent(whyEl, displayWhy);
        }
      }
    }

    lastWhyText = displayWhy;
  }

  function advanceOne(fromUser = true) {
    const ch = chapters[activeChapterIdx];
    if (fromUser && !prefersReducedMotion()) {
      const now = Date.now();
      if (now - lastNextClickAt < 140) return;
      lastNextClickAt = now;
    }
    if (isAnimating) {
      pendingNext = true;
      return;
    }
    if (stepIdx < ch.steps.length - 1) {
      stepIdx += 1;
      updatePlayStep({ animate: true });
    } else {
      stopAutoPlay();
      screen = 'chapterEnd';
      renderChapterEndScreen();
    }
  }

  function goPrev() {
    stopAutoPlay();
    if (animTimer) {
      clearTimeout(animTimer);
      animTimer = null;
    }
    if (captionTimer) {
      clearTimeout(captionTimer);
      captionTimer = null;
    }
    if (whyTimer) {
      clearTimeout(whyTimer);
      whyTimer = null;
    }
    isAnimating = false;
    pendingNext = false;
    if (stepIdx > 0) {
      stepIdx -= 1;
      updatePlayStep({ animate: false });
    }
  }

  function renderPlayScreen() {
    clearTimers();
    autoPlayOn = false;
    lastWhyText = null;
    const ch = chapters[activeChapterIdx];
    rootEl.innerHTML = `
      <div class="story-shell" data-screen="play">
        <header class="story-topbar">
          <button type="button" class="story-back" id="storyBackBtn">← もどる</button>
          <div class="story-top-title">${escapeHtml(ch.title)}</div>
          <div class="story-top-step" id="storyTopStep">1 / ${ch.steps.length}</div>
        </header>
        <main class="story-main story-screen-play">
          <p class="story-ask-bar"><span class="story-ask-prefix">問い：</span>${escapeHtml(ch.ask || '')}</p>
          <div class="story-stage-wrap" id="storyStageWrap"></div>
          <p class="story-why is-empty" id="storyWhy"></p>
          <p class="story-subtitle" id="storySubtitle" role="status" aria-live="polite"></p>
          <div class="story-controls">
            <button type="button" class="story-btn-prev" id="storyPrevBtn">◀ 戻る</button>
            <button type="button" class="story-btn-next" id="storyNextBtn">次へ ▶</button>
          </div>
          <div class="story-auto-row">
            <button type="button" class="story-auto-btn" id="storyAutoBtn" aria-pressed="false">
              <span class="story-auto-dot" aria-hidden="true"></span>
              <span>自動でゆっくり</span>
            </button>
          </div>
        </main>
      </div>
    `;

    const stageWrap = rootEl.querySelector('#storyStageWrap');
    stageCtrl = createStage(stageWrap, ch);
    // Append stage-internal hint AFTER createStage (which clears stageWrap)
    if (ch.hint) {
      const stageHint = document.createElement('p');
      stageHint.className = 'story-stage-hint' + (ch.hintAlign ? ` story-stage-hint--${ch.hintAlign}` : '');
      stageHint.textContent = ch.hint;
      stageWrap.appendChild(stageHint);
    }

    rootEl.querySelector('#storyBackBtn').addEventListener('click', () => {
      stopAutoPlay();
      if (directEntry && from) {
        goExternalBack();
      } else {
        screen = 'intro';
        renderIntroScreen();
      }
    });

    stageWrap.addEventListener('click', () => advanceOne(true));
    rootEl.querySelector('#storyNextBtn').addEventListener('click', () => advanceOne(true));
    rootEl.querySelector('#storyPrevBtn').addEventListener('click', goPrev);
    rootEl.querySelector('#storyAutoBtn').addEventListener('click', () => {
      if (autoPlayOn) stopAutoPlay();
      else startAutoPlay();
    });

    updatePlayStep({ animate: false });
  }

  /* ---------- Screen D: 章の結末 (Chapter End) ---------- */
  function renderChapterEndScreen() {
    clearTimers();
    const ch = chapters[activeChapterIdx];
    const isQuizSingleChapter = from === 'quiz' && directEntry;
    const isEndOfBasic = ch.level === 'basic' && activeChapterIdx === lastBasicIdx;
    const hasNextSameLevel =
      !isQuizSingleChapter &&
      !isEndOfBasic &&
      activeChapterIdx < chapters.length - 1 &&
      chapters[activeChapterIdx + 1].level === ch.level;

    const primaryLabel = hasNextSameLevel ? '次の章へ ▶' : 'まとめを見る ▶';

    rootEl.innerHTML = `
      <div class="story-shell" data-screen="chapterEnd">
        <header class="story-topbar">
          <button type="button" class="story-back" id="storyBackBtn">← もどる</button>
          <div class="story-top-title">${escapeHtml(ch.title)}</div>
          <div class="story-top-step">完了</div>
        </header>
        <main class="story-main story-screen-ch-end">
          <p class="story-meta">${escapeHtml(ch.title)} ・ 分かったこと</p>
          <h1 class="story-hero">${escapeHtml(ch.learned || '')}</h1>
          <div class="story-sowhat">
            <span class="story-sowhat-tag">だから</span>
            <p class="story-sowhat-text">${escapeHtml(ch.sowhat || '')}</p>
          </div>
          <div class="story-end-row">
            <button type="button" class="story-btn-prev" id="storyReplayBtn">もう一度</button>
            <button type="button" class="story-btn-next" id="storyContinueBtn">${escapeHtml(primaryLabel)}</button>
          </div>
        </main>
      </div>
    `;

    rootEl.querySelector('#storyBackBtn').addEventListener('click', () => {
      if (directEntry && from) {
        goExternalBack();
      } else {
        screen = 'intro';
        renderIntroScreen();
      }
    });
    rootEl.querySelector('#storyReplayBtn').addEventListener('click', () => {
      stepIdx = 0;
      screen = 'play';
      renderPlayScreen();
    });
    rootEl.querySelector('#storyContinueBtn').addEventListener('click', () => {
      if (hasNextSameLevel) {
        openChapterAsk(activeChapterIdx + 1, false);
      } else {
        screen = 'outro';
        renderOutroScreen();
      }
    });
  }

  /* ---------- Screen E: 結末画面 (Outro) ---------- */
  function renderOutroScreen() {
    clearTimers();
    const outro = story.outro || { keep: [], exam: '' };
    const keepItems = Array.isArray(outro.keep) ? outro.keep : [];

    rootEl.innerHTML = `
      <div class="story-shell" data-screen="outro">
        <header class="story-topbar">
          <button type="button" class="story-back" id="storyBackBtn">← もどる</button>
          <div class="story-top-title">${escapeHtml(story.title)}</div>
          <div class="story-top-step">まとめ</div>
        </header>
        <main class="story-main story-screen-outro">
          <p class="story-meta">${escapeHtml(story.title)} ・ まとめ</p>
          <h1 class="story-hero">覚えるのはこれだけ</h1>
          <ol class="story-keep-list">
            ${keepItems.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}
          </ol>
          <section class="story-exam-box">
            <p class="story-exam-tag">試験での使い方</p>
            <p class="story-exam-text">${escapeHtml(outro.exam || '')}</p>
          </section>
          <div class="story-cta-wrap">
            <button type="button" class="story-primary-btn" id="storyExitBtn">${escapeHtml(externalBackLabel())}</button>
          </div>
          ${
            advChapters.length > 0
              ? `
            <details class="story-adv">
              <summary>もっと知りたい人へ ›</summary>
              <div class="story-chapters">
                ${advChapters
                  .map(
                    (ch) => `
                  <button type="button" class="story-ch-btn" data-ch-id="${escapeHtml(ch.id)}">
                    <span>${escapeHtml(ch.title)}</span>
                    <span aria-hidden="true">›</span>
                  </button>`
                  )
                  .join('')}
              </div>
            </details>`
              : ''
          }
          <div class="story-outro-links">
            <button type="button" class="story-text-link" id="storyToIntroBtn">冒頭へもどる</button>
          </div>
          ${legacyLinkHtml()}
        </main>
      </div>
    `;

    rootEl.querySelector('#storyBackBtn').addEventListener('click', () => {
      if (directEntry && from) {
        goExternalBack();
      } else {
        screen = 'intro';
        renderIntroScreen();
      }
    });
    rootEl.querySelector('#storyExitBtn').addEventListener('click', goExternalBack);
    rootEl.querySelector('#storyToIntroBtn').addEventListener('click', () => {
      directEntry = false;
      screen = 'intro';
      renderIntroScreen();
    });
    rootEl.querySelectorAll('[data-ch-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = chapters.findIndex((c) => c.id === btn.dataset.chId);
        if (idx >= 0) openChapterAsk(idx, false);
      });
    });
  }

  // Global keyboard shortcuts while in Play screen
  document.addEventListener('keydown', (e) => {
    if (screen !== 'play') return;
    const tag = e.target?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      advanceOne(true);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goPrev();
    } else if (e.key === ' ' || e.code === 'Space' || e.key === 'Enter') {
      if (tag === 'BUTTON' || tag === 'A' || tag === 'SUMMARY') return;
      e.preventDefault();
      advanceOne(true);
    }
  });

  if (screen === 'play') renderPlayScreen();
  else if (screen === 'ask') renderAskScreen();
  else renderIntroScreen();
}
