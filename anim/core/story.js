/**
 * 初学者向け v2 ストーリープレイヤー
 * 状態計算（ステップ0から純粋に適用）、3画面切り替え、URL対応、操作制御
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
  }

  return {
    order,
    hidden,
    done,
    values,
    badges,
    links,
    tubes,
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

  let screen = 'start'; // 'start' | 'play' | 'end'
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
  let stageCtrl = null;

  // Check URL entry (?q= or ?ch=)
  if (qParam && story.quizChapter?.[Number(qParam)]) {
    const targetId = story.quizChapter[Number(qParam)];
    const idx = chapters.findIndex((c) => c.id === targetId);
    if (idx >= 0) {
      activeChapterIdx = idx;
      stepIdx = 0;
      screen = 'play';
      directEntry = true;
    }
  } else if (chParam) {
    const idx = chapters.findIndex((c) => c.id === chParam);
    if (idx >= 0) {
      activeChapterIdx = idx;
      const parsedStep = stepParam !== null && stepParam !== '' ? Number.parseInt(stepParam, 10) : 0;
      stepIdx = Number.isInteger(parsedStep)
        ? Math.max(0, Math.min(chapters[idx].steps.length - 1, parsedStep))
        : 0;
      screen = 'play';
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

  function renderStartScreen() {
    clearTimers();
    autoPlayOn = false;
    rootEl.innerHTML = `
      <div class="story-shell">
        <header class="story-topbar">
          <button type="button" class="story-back" id="storyBackBtn">← もどる</button>
          <div class="story-top-title">${escapeHtml(story.title)}</div>
          <div class="story-top-step"></div>
        </header>
        <main class="story-main">
          <h1 class="story-start-title">${escapeHtml(story.title)}</h1>
          <p class="story-goal">${escapeHtml(story.goal)}</p>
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
        </main>
      </div>
    `;
    rootEl.querySelector('#storyBackBtn').addEventListener('click', goExternalBack);
    rootEl.querySelectorAll('[data-ch-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = chapters.findIndex((c) => c.id === btn.dataset.chId);
        if (idx >= 0) {
          activeChapterIdx = idx;
          stepIdx = 0;
          directEntry = false;
          screen = 'play';
          renderPlayScreen();
        }
      });
    });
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

    if (topStep) topStep.textContent = `${stepIdx + 1} / ${ch.steps.length}`;
    if (prevBtn) prevBtn.disabled = stepIdx <= 0;

    if (stageCtrl) {
      stageCtrl.render(state, { step, instant: !useMotion });
    }

    if (captionTimer) {
      clearTimeout(captionTimer);
      captionTimer = null;
    }

    if (useMotion) {
      isAnimating = true;
      subEl.classList.add('is-fading');
      captionTimer = setTimeout(() => {
        subEl.textContent = step.say;
        subEl.classList.remove('is-fading');
      }, 600);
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
    }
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
      screen = 'end';
      renderEndScreen();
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
    const ch = chapters[activeChapterIdx];
    rootEl.innerHTML = `
      <div class="story-shell">
        <header class="story-topbar">
          <button type="button" class="story-back" id="storyBackBtn">← もどる</button>
          <div class="story-top-title">${escapeHtml(ch.title)}</div>
          <div class="story-top-step" id="storyTopStep">1 / ${ch.steps.length}</div>
        </header>
        <main class="story-main">
          ${ch.hint ? `<p class="story-hint">${escapeHtml(ch.hint)}</p>` : ''}
          <div class="story-stage-wrap" id="storyStageWrap"></div>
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

    rootEl.querySelector('#storyBackBtn').addEventListener('click', () => {
      stopAutoPlay();
      if (directEntry && from) {
        goExternalBack();
      } else {
        screen = 'start';
        renderStartScreen();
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

  function renderEndScreen() {
    clearTimers();
    const ch = chapters[activeChapterIdx];
    const hasNext = activeChapterIdx < chapters.length - 1;
    const legacyHref = `legacy/${encodeURIComponent(story.slug)}.html${location.search || ''}`;

    rootEl.innerHTML = `
      <div class="story-shell">
        <header class="story-topbar">
          <button type="button" class="story-back" id="storyBackBtn">← もどる</button>
          <div class="story-top-title">${escapeHtml(ch.title)}</div>
          <div class="story-top-step">完了</div>
        </header>
        <main class="story-main">
          <section class="story-end-card">
            <p class="story-end-kicker">まとめ</p>
            <p class="story-end-summary">${escapeHtml(ch.summary)}</p>
            <div class="story-end-actions">
              ${
                hasNext
                  ? `<button type="button" class="story-end-primary" id="storyNextChBtn">次の章へ ▶</button>`
                  : `<button type="button" class="story-end-primary" id="storyDoneExitBtn">${escapeHtml(
                      externalBackLabel()
                    )}</button>`
              }
              <button type="button" class="story-end-secondary" id="storyReplayBtn">もう一度</button>
            </div>
          </section>
          ${
            story.legacy !== false
              ? `<div class="story-legacy-wrap">
            <a class="story-legacy-link" href="${escapeHtml(legacyHref)}">くわしい版（上級者向け）</a>
          </div>`
              : ''
          }
        </main>
      </div>
    `;

    rootEl.querySelector('#storyBackBtn').addEventListener('click', () => {
      screen = 'start';
      renderStartScreen();
    });
    rootEl.querySelector('#storyReplayBtn').addEventListener('click', () => {
      stepIdx = 0;
      screen = 'play';
      renderPlayScreen();
    });
    const nextChBtn = rootEl.querySelector('#storyNextChBtn');
    if (nextChBtn) {
      nextChBtn.addEventListener('click', () => {
        activeChapterIdx += 1;
        stepIdx = 0;
        screen = 'play';
        renderPlayScreen();
      });
    }
    const exitBtn = rootEl.querySelector('#storyDoneExitBtn');
    if (exitBtn) {
      exitBtn.addEventListener('click', goExternalBack);
    }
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
  else renderStartScreen();
}
