/**
 * FE学習サイト — 動きで分かるアニメーション解説 共通再生エンジン
 * P0-1〜P0-9 対応（bars / cells / trace / containers / tree、動的凡例・カウンタ、
 * 非配列入力、think 一時停止、focus ジャンプ、trace レイアウト、後方互換 bubble-sort）
 */
import { createBarsRenderer } from './renderers/render-bars.js';

const SPEEDS = [0.5, 1, 2];
const DEFAULT_BASE_INTERVAL_MS = 950;

const DEFAULT_LEGEND = [
  { swatch: 'compare', glyph: '比', label: '比較中' },
  { swatch: 'swap', glyph: '⇄', label: '交換' },
  { swatch: 'sorted', glyph: '✓', label: '確定済み' },
];

const DEFAULT_COUNTERS = [
  { key: 'pass', label: 'パス' },
  { key: 'comparisons', label: '比較回数' },
  { key: 'swaps', label: '交換回数' },
];

const RENDERERS = {
  bars: createBarsRenderer,
};

export function registerRenderer(name, factory) {
  RENDERERS[name] = factory;
}

async function resolveRendererFactory(name) {
  if (RENDERERS[name]) return RENDERERS[name];
  if (name === 'cells') {
    const mod = await import('./renderers/render-cells.js');
    RENDERERS.cells = mod.createCellsRenderer;
    return RENDERERS.cells;
  }
  if (name === 'trace') {
    const mod = await import('./renderers/render-trace.js');
    RENDERERS.trace = mod.createTraceRenderer;
    return RENDERERS.trace;
  }
  if (name === 'containers') {
    const mod = await import('./renderers/render-containers.js');
    RENDERERS.containers = mod.createContainersRenderer;
    return RENDERERS.containers;
  }
  if (name === 'tree') {
    const mod = await import('./renderers/render-tree.js');
    RENDERERS.tree = mod.createTreeRenderer;
    return RENDERERS.tree;
  }
  throw new Error(`Unknown renderer: ${name}`);
}

function prefersReducedMotion() {
  return Boolean(globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches);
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

function defaultCloneInput(input) {
  if (typeof input === 'string' || typeof input === 'number' || input == null) return input;
  if (typeof globalThis.structuredClone === 'function') return globalThis.structuredClone(input);
  return JSON.parse(JSON.stringify(input));
}

function defaultFormatInput(input) {
  if (Array.isArray(input)) return input.join(', ');
  if (typeof input === 'string') return input;
  return JSON.stringify(input);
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

export async function mountPlayer(rootEl, scene) {
  const params = new URLSearchParams(location.search);
  const from = params.get('from') || '';
  const qId = params.get('q') || '';
  const spotParam = params.get('spot') || '';
  const unitParam = params.get('unit') || '';
  const backParam = safeBackUrl(params.get('back') || '');
  const caseParam = params.get('case') || (qId ? `q${qId}` : '');
  const inputParam = params.get('input') || '';
  const stepParam = params.get('step');
  const modeParam = params.get('mode') || '';

  const cloneInput = (inp) =>
    typeof scene.cloneInput === 'function' ? scene.cloneInput(inp) : defaultCloneInput(inp);
  const formatInput = (inp, mode) =>
    typeof scene.formatInput === 'function' ? scene.formatInput(inp, mode) : defaultFormatInput(inp);
  const allowCustomFor = (mode) =>
    typeof scene.allowCustom === 'function'
      ? Boolean(scene.allowCustom(mode))
      : scene.allowCustom !== false;
  const placeholderFor = (mode) =>
    typeof scene.inputPlaceholder === 'function'
      ? scene.inputPlaceholder(mode)
      : scene.inputPlaceholder || '例: 5, 3, 8, 1, 4';
  const rendererNameFor = (mode) =>
    typeof scene.renderer === 'function' ? scene.renderer(mode) : scene.renderer || 'bars';
  const legendFor = (mode) => {
    const raw = typeof scene.legend === 'function' ? scene.legend(mode) : scene.legend;
    return Array.isArray(raw) && raw.length > 0 ? raw : DEFAULT_LEGEND;
  };
  const countersFor = (mode) => {
    const raw = typeof scene.counters === 'function' ? scene.counters(mode) : scene.counters;
    return (Array.isArray(raw) && raw.length > 0 ? raw : DEFAULT_COUNTERS).slice(0, 3);
  };
  const presetsFor = (mode) =>
    (scene.presets || []).filter((p) => !Array.isArray(p.modes) || p.modes.includes(mode));

  const modes = Array.isArray(scene.modes) && scene.modes.length > 0
    ? scene.modes
    : [{ id: 'basic', label: '基本' }];

  const caseEntry = caseParam && scene.cases?.[caseParam] ? scene.cases[caseParam] : null;
  let activeMode = modes.some((m) => m.id === modeParam)
    ? modeParam
    : caseEntry?.mode && modes.some((m) => m.id === caseEntry.mode)
      ? caseEntry.mode
      : modes[0].id;

  const initialPresets = presetsFor(activeMode);
  const fallbackPreset = initialPresets[0] || scene.presets[0];
  let currentInput = cloneInput(fallbackPreset.input);
  let activePresetId = fallbackPreset.id;

  if (inputParam) {
    const parsed = scene.validate(inputParam, activeMode);
    if (parsed.ok) {
      currentInput = cloneInput(parsed.value);
      activePresetId = 'custom';
    }
  } else if (caseEntry && caseEntry.input !== undefined) {
    const validated = scene.validate(caseEntry.input, activeMode);
    currentInput = validated.ok ? cloneInput(validated.value) : cloneInput(caseEntry.input);
    const matchedPreset = presetsFor(activeMode).find(
      (p) => JSON.stringify(p.input) === JSON.stringify(caseEntry.input) ||
        JSON.stringify(p.input) === JSON.stringify(currentInput)
    );
    activePresetId = matchedPreset ? matchedPreset.id : 'custom';
  }

  let steps = scene.generate(currentInput, activeMode);
  let stepIdx = 0;
  if (stepParam !== null && stepParam !== '') {
    const n = Number.parseInt(stepParam, 10);
    if (Number.isInteger(n)) {
      stepIdx = Math.max(0, Math.min(steps.length - 1, n));
    }
  }

  let speedIdx = 1; // 1x
  let timer = null;
  let prevVarsSnapshot = null;

  const baseIntervalMs =
    typeof scene.baseIntervalMs === 'number' && scene.baseIntervalMs > 0
      ? scene.baseIntervalMs
      : DEFAULT_BASE_INTERVAL_MS;
  const isTraceLayout = scene.layout === 'trace';

  // Resolve back-link & exit-link URLs
  const primaryRef = spotParam || scene.refKeys?.[0] || '';
  const primaryUnit = unitParam || scene.unitIds?.[0] || '';
  const learnExitHref = primaryRef
    ? `../../learn.html?from=anim#${encodeURIComponent(primaryRef)}`
    : `../../learn.html?from=anim#${encodeURIComponent(primaryUnit)}`;
  const quizExitHref = primaryUnit
    ? `../../quiz.html?unit=${encodeURIComponent(primaryUnit)}&from=anim`
    : '../../quiz.html?from=anim';
  const quiz1Href = primaryUnit
    ? `../../quiz.html?unit=${encodeURIComponent(primaryUnit)}&n=1&from=anim`
    : '../../quiz.html?n=1&from=anim';

  let backLabel = '← 一覧へ';
  let backHandler = () => {
    location.href = '../index.html';
  };

  if (from === 'note') {
    backLabel = '← つづくノートに戻る';
    backHandler = () => {
      if (backParam) {
        location.href = backParam;
      } else if (history.length > 1) {
        history.back();
      } else {
        location.href = '../index.html';
      }
    };
  } else if (from === 'quiz') {
    backLabel = '← クイズに戻る';
    backHandler = () => {
      const cameFromQuizRef = /quiz\.html(?:[?#]|$)/i.test(document.referrer || '');
      const fallback = qId
        ? `../../quiz.html?resume=${encodeURIComponent(qId)}`
        : quizExitHref;
      if (cameFromQuizRef && history.length > 1) {
        const fbTimer = setTimeout(() => {
          location.href = fallback;
        }, 350);
        window.addEventListener('pagehide', () => clearTimeout(fbTimer), { once: true });
        history.back();
      } else {
        location.href = fallback;
      }
    };
  } else if (from === 'learn') {
    backLabel = '← 解説に戻る';
    backHandler = () => {
      location.href = learnExitHref;
    };
  }

  const focusTag =
    from === 'quiz' && qId && caseEntry?.focus ? String(caseEntry.focus) : '';

  const noteLinkHtml = scene.noteLink
    ? `<a class="anim-note-link" href="${escapeHtml(
        scene.noteLink.href + (location.search || '')
      )}">${escapeHtml(scene.noteLink.label)}</a>`
    : '';

  const configInnerHtml = `
    <div class="anim-config-row" id="animPresetRow"></div>
    <form class="anim-custom-form" id="animCustomForm" ${activePresetId === 'custom' && allowCustomFor(activeMode) ? '' : 'hidden'}>
      <input type="text" class="anim-custom-input" id="animCustomInput" value="${escapeHtml(
        formatInput(currentInput, activeMode)
      )}" placeholder="${escapeHtml(placeholderFor(activeMode))}" aria-label="入力値を変更">
      <button type="submit" class="anim-chip">適用</button>
    </form>
    <p class="anim-custom-err" id="animCustomErr" role="alert" hidden></p>
    ${
      modes.length > 1
        ? `<div class="anim-config-row" id="animModeRow" role="group" aria-label="動作モード">
            ${modes
              .map(
                (m) =>
                  `<button type="button" class="anim-chip" data-mode="${escapeHtml(m.id)}" aria-pressed="${
                    activeMode === m.id ? 'true' : 'false'
                  }">${escapeHtml(m.label)}</button>`
              )
              .join('')}
          </div>`
        : ''
    }
  `;

  const configSectionHtml = isTraceLayout
    ? `<section class="anim-config" aria-label="入力とモードの選択">
         <details class="anim-config-details" id="animConfigDetails">
           <summary>題材・モードを変える</summary>
           <div class="anim-config-inner">${configInnerHtml}</div>
         </details>
       </section>`
    : `<section class="anim-config" aria-label="入力とモードの選択">${configInnerHtml}</section>`;

  const traceHtml = `
    <details class="anim-trace ${isTraceLayout ? 'is-trace-layout' : ''}" id="animTrace" open>
      <summary>${isTraceLayout ? '擬似言語（実行行を強調）' : '擬似言語と変数表（実行行を強調）'}</summary>
      <div class="anim-trace-body">
        <div class="anim-code" id="animCode" aria-label="擬似言語"></div>
        <table class="anim-vars" aria-label="変数の値">
          <thead><tr><th>変数</th><th>いまの値</th></tr></thead>
          <tbody id="animVarsBody"></tbody>
        </table>
      </div>
    </details>
  `;

  const countersHtml = `<section class="anim-counters" id="animCounters" aria-label="回数カウンタ"></section>`;

  rootEl.innerHTML = `
    <header class="anim-topbar">
      <div class="anim-topbar-left">
        <button type="button" class="anim-back-btn" id="animBackBtn">${escapeHtml(backLabel)}</button>
      </div>
      <nav class="anim-topbar-links" aria-label="サイト移動">
        <a href="../index.html">一覧</a>
        <a href="${escapeHtml(learnExitHref)}">解説</a>
        <a href="${escapeHtml(quizExitHref)}">クイズ</a>
      </nav>
    </header>
    <main class="anim-wrap">
      <div class="anim-head">
        <div class="anim-head-meta">
          ${(scene.unitIds || []).map((uid) => `<span class="anim-pill">${escapeHtml(uid)}</span>`).join('')}
          ${qId ? `<span class="anim-pill">問${escapeHtml(qId)}の例</span>` : ''}
        </div>
        <h1>${escapeHtml(scene.title)}</h1>
        <p class="anim-summary">${escapeHtml(scene.summary)}</p>
      </div>

      <div class="anim-focus-bar" id="animFocusBar" ${focusTag ? '' : 'hidden'}>
        <button type="button" class="anim-focus-chip" id="animFocusBtn">▶ 問${escapeHtml(qId)}の答えの場面へ</button>
      </div>

      ${configSectionHtml}
      ${noteLinkHtml}

      <section class="anim-stage-card" aria-label="アニメーション舞台">
        <div class="anim-stage" id="animStage"></div>
        <div class="anim-legend" id="animLegend" aria-hidden="true"></div>
      </section>

      <div class="anim-caption" id="animCaption" role="status" aria-live="polite">
        <div class="anim-caption-text" id="animCaptionText"></div>
        <div class="anim-think" id="animThink" hidden></div>
        <a class="anim-step-link" id="animStepLink" hidden></a>
        <div class="anim-done-bar" id="animDoneBar" hidden>
          <a class="is-primary" href="${escapeHtml(quiz1Href)}">確認 1問 ›</a>
          <button type="button" id="animDoneBackBtn">戻る</button>
        </div>
      </div>

      ${isTraceLayout ? traceHtml + countersHtml : countersHtml + traceHtml}

      <div class="anim-exits">
        <a class="anim-exit-link" href="${escapeHtml(learnExitHref)}">解説の該当箇所を見る</a>
        <a class="anim-exit-link" href="${escapeHtml(quizExitHref)}">この単元のクイズを解く</a>
        <a class="anim-exit-link" href="../index.html">視覚資料の一覧</a>
      </div>
      <p class="anim-shortcut-hint">キーボード操作：← / → で1ステップ移動、Space で再生・一時停止</p>
    </main>

    <div class="anim-controls" role="region" aria-label="再生コントロール">
      <div class="anim-controls-in">
        <div class="anim-scrubber-row">
          <input type="range" class="anim-scrubber" id="animScrubber" min="0" max="0" value="0" aria-label="ステップ位置">
          <span class="anim-step-label" id="animStepLabel">0 / 0</span>
        </div>
        <div class="anim-btn-row">
          <button type="button" class="anim-ctrl-btn" id="btnFirst" aria-label="最初へ">最初</button>
          <button type="button" class="anim-ctrl-btn" id="btnPrev" aria-label="1つ戻る">戻る</button>
          <button type="button" class="anim-ctrl-btn is-primary" id="btnPlay" aria-label="再生">▶ 再生</button>
          <button type="button" class="anim-ctrl-btn" id="btnNext" aria-label="1つ進む">進む</button>
          <button type="button" class="anim-ctrl-btn" id="btnSpeed" aria-label="再生速度を切り替え">1×</button>
        </div>
      </div>
    </div>
  `;

  const stageEl = rootEl.querySelector('#animStage');
  const legendEl = rootEl.querySelector('#animLegend');
  const captionEl = rootEl.querySelector('#animCaption');
  const captionTextEl = rootEl.querySelector('#animCaptionText');
  const thinkEl = rootEl.querySelector('#animThink');
  const stepLinkEl = rootEl.querySelector('#animStepLink');
  const doneBarEl = rootEl.querySelector('#animDoneBar');
  const doneBackBtn = rootEl.querySelector('#animDoneBackBtn');
  const countersEl = rootEl.querySelector('#animCounters');
  const codeEl = rootEl.querySelector('#animCode');
  const varsBody = rootEl.querySelector('#animVarsBody');
  const scrubber = rootEl.querySelector('#animScrubber');
  const stepLabel = rootEl.querySelector('#animStepLabel');
  const btnFirst = rootEl.querySelector('#btnFirst');
  const btnPrev = rootEl.querySelector('#btnPrev');
  const btnPlay = rootEl.querySelector('#btnPlay');
  const btnNext = rootEl.querySelector('#btnNext');
  const btnSpeed = rootEl.querySelector('#btnSpeed');
  const presetRow = rootEl.querySelector('#animPresetRow');
  const customForm = rootEl.querySelector('#animCustomForm');
  const customInput = rootEl.querySelector('#animCustomInput');
  const customErr = rootEl.querySelector('#animCustomErr');
  const focusBtn = rootEl.querySelector('#animFocusBtn');

  rootEl.querySelector('#animBackBtn').addEventListener('click', backHandler);
  doneBackBtn.addEventListener('click', backHandler);

  let currentRendererName = rendererNameFor(activeMode);
  let renderer = (await resolveRendererFactory(currentRendererName))(stageEl);

  async function ensureRenderer(mode) {
    const wanted = rendererNameFor(mode);
    if (wanted !== currentRendererName) {
      if (typeof renderer?.destroy === 'function') renderer.destroy();
      currentRendererName = wanted;
      renderer = (await resolveRendererFactory(wanted))(stageEl);
    }
  }

  function renderPresetButtons() {
    const list = presetsFor(activeMode);
    const canCustom = allowCustomFor(activeMode);
    const hasRandom = typeof scene.randomInput === 'function';
    presetRow.innerHTML =
      list
        .map(
          (p) =>
            `<button type="button" class="anim-chip" data-preset="${escapeHtml(p.id)}" aria-pressed="${
              activePresetId === p.id ? 'true' : 'false'
            }">${escapeHtml(p.label)}</button>`
        )
        .join('') +
      (hasRandom ? `<button type="button" class="anim-chip" id="animRandomBtn">ランダム</button>` : '') +
      (canCustom
        ? `<button type="button" class="anim-chip" id="animCustomToggle" aria-pressed="${
            activePresetId === 'custom' ? 'true' : 'false'
          }">自分で入力</button>`
        : '');

    customInput.placeholder = placeholderFor(activeMode);
    if (!canCustom) customForm.hidden = true;

    presetRow.querySelectorAll('[data-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const p = presetsFor(activeMode).find((item) => item.id === btn.dataset.preset);
        if (!p) return;
        customForm.hidden = true;
        reloadScene(p.input, activeMode, p.id);
      });
    });

    const randomBtn = presetRow.querySelector('#animRandomBtn');
    if (randomBtn) {
      randomBtn.addEventListener('click', () => {
        customForm.hidden = true;
        reloadScene(scene.randomInput(activeMode), activeMode, 'random');
      });
    }

    const customToggle = presetRow.querySelector('#animCustomToggle');
    if (customToggle) {
      customToggle.addEventListener('click', () => {
        customForm.hidden = !customForm.hidden;
        if (!customForm.hidden) {
          customInput.focus();
        }
      });
    }
  }

  function renderLegend() {
    const items = legendFor(activeMode);
    legendEl.innerHTML = items
      .map((it) => {
        const glyph = it.glyph ? `（${escapeHtml(it.glyph)}）` : '';
        return `<span class="anim-legend-item"><span class="anim-swatch anim-swatch--${escapeHtml(
          it.swatch
        )}"></span>${escapeHtml(it.label)}${glyph}</span>`;
      })
      .join('');
  }

  function renderCodeList() {
    const lines = scene.getCode ? scene.getCode(activeMode, currentInput) : scene.code || [];
    codeEl.innerHTML = lines
      .map(
        (txt, i) =>
          `<div class="anim-code-line" data-line="${i + 1}"><span class="anim-code-ptr" aria-hidden="true"></span><span class="anim-code-ln">${
            i + 1
          }</span><span>${escapeHtml(txt)}</span></div>`
      )
      .join('');
  }

  function renderCountersDom(step, lastIdx) {
    const defs = countersFor(activeMode);
    countersEl.dataset.cols = String(defs.length + 1);
    countersEl.innerHTML =
      defs
        .map(
          (c) =>
            `<div class="anim-counter"><span class="anim-counter-label">${escapeHtml(
              c.label
            )}</span><span class="anim-counter-val">${escapeHtml(
              step.counters?.[c.key] ?? 0
            )}</span></div>`
        )
        .join('') +
      `<div class="anim-counter"><span class="anim-counter-label">ステップ</span><span class="anim-counter-val">${stepIdx}/${lastIdx}</span></div>`;
  }

  function stopPlay() {
    if (timer !== null) {
      clearInterval(timer);
      timer = null;
    }
    btnPlay.textContent = '▶ 再生';
    btnPlay.setAttribute('aria-label', '再生');
  }

  function renderStep({ fromAutoPlay = false } = {}) {
    const step = steps[stepIdx];
    const lastIdx = steps.length - 1;
    renderer.render(step, { reducedMotion: prefersReducedMotion(), mode: activeMode });

    captionTextEl.textContent = step.say || '';
    const tone = step.tone;
    const isSwap = tone ? tone === 'change' : step.kind === 'swap';
    const isDone = tone ? tone === 'done' : step.kind === 'done';
    const isWarn = tone === 'warn' || step.kind === 'warn';
    captionEl.classList.toggle('is-swap', isSwap);
    captionEl.classList.toggle('is-done', isDone);
    captionEl.classList.toggle('is-warn', isWarn);

    if (step.think) {
      thinkEl.textContent = `考える：${step.think}　→ 考えたら［進む］`;
      thinkEl.hidden = false;
      if (fromAutoPlay) {
        stopPlay();
      }
    } else {
      thinkEl.hidden = true;
      thinkEl.textContent = '';
    }

    if (step.exitLink && step.exitLink.href && step.exitLink.label) {
      stepLinkEl.href = step.exitLink.href;
      stepLinkEl.textContent = step.exitLink.label;
      stepLinkEl.hidden = false;
    } else {
      stepLinkEl.hidden = true;
    }

    doneBarEl.hidden = stepIdx !== lastIdx;

    renderCountersDom(step, lastIdx);

    scrubber.max = String(lastIdx);
    scrubber.value = String(stepIdx);
    stepLabel.textContent = `${stepIdx} / ${lastIdx}`;

    btnFirst.disabled = stepIdx <= 0;
    btnPrev.disabled = stepIdx <= 0;
    btnNext.disabled = stepIdx >= lastIdx;

    // Highlight active pseudo-code line with ▶ cue
    codeEl.querySelectorAll('.anim-code-line').forEach((lineEl) => {
      const ln = Number(lineEl.dataset.line);
      const active = ln === step.line;
      lineEl.classList.toggle('is-active', active);
      const ptr = lineEl.querySelector('.anim-code-ptr');
      if (ptr) ptr.textContent = active ? '▶' : '';
    });

    // Update variable table with change markers
    const vars = step.vars || {};
    const prevVars = stepIdx > 0 ? steps[stepIdx - 1]?.vars || null : null;
    varsBody.innerHTML = Object.entries(vars)
      .map(([k, v]) => {
        const valStr = String(v);
        const changed = prevVars && Object.prototype.hasOwnProperty.call(prevVars, k) && String(prevVars[k]) !== valStr;
        return `<tr class="${changed ? 'is-changed' : ''}"><td>${escapeHtml(k)}</td><td>${
          changed ? '● ' : ''
        }${escapeHtml(valStr)}</td></tr>`;
      })
      .join('');
    prevVarsSnapshot = vars;
  }

  function startPlay() {
    if (prefersReducedMotion()) {
      if (stepIdx < steps.length - 1) {
        stepIdx += 1;
        renderStep({ fromAutoPlay: false });
      }
      return;
    }
    if (stepIdx >= steps.length - 1) {
      stepIdx = 0;
      renderStep({ fromAutoPlay: false });
    }
    stopPlay();
    const interval = Math.round(baseIntervalMs / SPEEDS[speedIdx]);
    btnPlay.textContent = '⏸ 停止';
    btnPlay.setAttribute('aria-label', '一時停止');
    timer = setInterval(() => {
      if (stepIdx >= steps.length - 1) {
        stopPlay();
        return;
      }
      stepIdx += 1;
      renderStep({ fromAutoPlay: true });
      if (stepIdx >= steps.length - 1) {
        stopPlay();
      }
    }, interval);
  }

  async function reloadScene(nextInput, nextMode, presetId) {
    stopPlay();
    activeMode = nextMode;
    let candidate = nextInput;
    let nextPresetId = presetId;
    const valid = scene.validate(candidate, activeMode);
    if (!valid.ok) {
      const modePresets = presetsFor(activeMode);
      const fallback = modePresets[0] || scene.presets[0];
      candidate = fallback.input;
      nextPresetId = fallback.id;
    } else {
      candidate = valid.value;
    }
    currentInput = cloneInput(candidate);
    activePresetId = nextPresetId;
    await ensureRenderer(activeMode);
    steps = scene.generate(currentInput, activeMode);
    stepIdx = 0;
    customInput.value = formatInput(currentInput, activeMode);
    customErr.hidden = true;

    renderPresetButtons();
    renderLegend();
    rootEl.querySelectorAll('[data-mode]').forEach((b) => {
      b.setAttribute('aria-pressed', b.dataset.mode === activeMode ? 'true' : 'false');
    });

    renderCodeList();
    renderStep();
  }

  customForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const res = scene.validate(customInput.value, activeMode);
    if (!res.ok) {
      customErr.textContent = res.error;
      customErr.hidden = false;
      customInput.focus();
      return;
    }
    reloadScene(res.value, activeMode, 'custom');
  });

  rootEl.querySelectorAll('[data-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetMode = btn.dataset.mode;
      const modePresets = presetsFor(targetMode);
      const currentPresetStillValid =
        activePresetId !== 'custom' &&
        activePresetId !== 'random' &&
        modePresets.some((p) => p.id === activePresetId);
      if (!currentPresetStillValid && modePresets.length > 0) {
        const res = scene.validate(currentInput, targetMode);
        if (!res.ok) {
          reloadScene(modePresets[0].input, targetMode, modePresets[0].id);
          return;
        }
      }
      reloadScene(currentInput, targetMode, activePresetId);
    });
  });

  if (focusBtn && focusTag) {
    focusBtn.addEventListener('click', () => {
      stopPlay();
      const idx = steps.findIndex((s) => s.tag === focusTag);
      if (idx >= 0) {
        stepIdx = idx;
        renderStep();
      }
    });
  }

  // Playback controls
  btnFirst.addEventListener('click', () => {
    stopPlay();
    stepIdx = 0;
    renderStep();
  });
  btnPrev.addEventListener('click', () => {
    stopPlay();
    if (stepIdx > 0) {
      stepIdx -= 1;
      renderStep();
    }
  });
  btnNext.addEventListener('click', () => {
    stopPlay();
    if (stepIdx < steps.length - 1) {
      stepIdx += 1;
      renderStep();
    }
  });
  btnPlay.addEventListener('click', () => {
    if (timer !== null) stopPlay();
    else startPlay();
  });
  btnSpeed.addEventListener('click', () => {
    speedIdx = (speedIdx + 1) % SPEEDS.length;
    btnSpeed.textContent = `${SPEEDS[speedIdx]}×`;
    if (timer !== null) startPlay();
  });
  scrubber.addEventListener('input', () => {
    stopPlay();
    stepIdx = Math.max(0, Math.min(steps.length - 1, Number.parseInt(scrubber.value, 10) || 0));
    renderStep();
  });

  // Keyboard shortcuts
  document.addEventListener('keydown', (e) => {
    const tag = e.target?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      stopPlay();
      if (stepIdx < steps.length - 1) {
        stepIdx += 1;
        renderStep();
      }
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      stopPlay();
      if (stepIdx > 0) {
        stepIdx -= 1;
        renderStep();
      }
    } else if (e.key === ' ' || e.code === 'Space') {
      e.preventDefault();
      if (timer !== null) stopPlay();
      else startPlay();
    } else if (e.key === 'Home') {
      e.preventDefault();
      stopPlay();
      stepIdx = 0;
      renderStep();
    } else if (e.key === 'End') {
      e.preventDefault();
      stopPlay();
      stepIdx = steps.length - 1;
      renderStep();
    }
  });

  renderPresetButtons();
  renderLegend();
  renderCodeList();
  renderStep();
}
