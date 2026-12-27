/**
 * FE学習サイト — 動きで分かるアニメーション解説 共通再生エンジン
 * シーン定義（steps を事前計算する純関数）を受け取り、再生・ステップ送り・速度変更・
 * 擬似言語行ハイライト・変数表・?step=N・キーボード操作・クイズ/解説との往復を一元管理します。
 */
import { createBarsRenderer } from '../renderers/render-bars.js';

const SPEEDS = [0.5, 1, 2];
const BASE_INTERVAL_MS = 950;

function getRendererFactory(name) {
  if (name === 'bars') return createBarsRenderer;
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

export function mountPlayer(rootEl, scene) {
  const params = new URLSearchParams(location.search);
  const from = params.get('from') || '';
  const qId = params.get('q') || '';
  const spotParam = params.get('spot') || '';
  const unitParam = params.get('unit') || '';
  const caseParam = params.get('case') || (qId ? `q${qId}` : '');
  const inputParam = params.get('input') || '';
  const stepParam = params.get('step');
  const modeParam = params.get('mode') || '';

  const modes = Array.isArray(scene.modes) && scene.modes.length > 0
    ? scene.modes
    : [{ id: 'basic', label: '基本' }];

  let activeMode = modes.some((m) => m.id === modeParam)
    ? modeParam
    : (caseParam && scene.cases?.[caseParam]?.mode) || modes[0].id;

  let currentInput = scene.presets[0].input.slice();
  let activePresetId = scene.presets[0].id;

  if (inputParam) {
    const parsed = scene.validate(inputParam);
    if (parsed.ok) {
      currentInput = parsed.value;
      activePresetId = 'custom';
    }
  } else if (caseParam && scene.cases?.[caseParam]?.input) {
    currentInput = scene.cases[caseParam].input.slice();
    const matchedPreset = scene.presets.find(
      (p) => JSON.stringify(p.input) === JSON.stringify(currentInput)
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

  // Resolve back-link & exit-link URLs
  const primaryRef = spotParam || scene.refKeys?.[0] || '';
  const primaryUnit = unitParam || scene.unitIds?.[0] || '';
  const learnExitHref = primaryRef
    ? `../learn.html?from=anim#${encodeURIComponent(primaryRef)}`
    : `../learn.html?from=anim#${encodeURIComponent(primaryUnit)}`;
  const quizExitHref = primaryUnit
    ? `../quiz.html?unit=${encodeURIComponent(primaryUnit)}`
    : '../quiz.html';

  let backLabel = '← 一覧へ';
  let backHandler = () => {
    location.href = 'index.html';
  };

  if (from === 'quiz') {
    backLabel = '← クイズに戻る';
    backHandler = () => {
      const cameFromQuizRef = /quiz\.html(?:[?#]|$)/i.test(document.referrer || '');
      const fallback = qId
        ? `../quiz.html?resume=${encodeURIComponent(qId)}`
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

  rootEl.innerHTML = `
    <header class="anim-topbar">
      <div class="anim-topbar-left">
        <button type="button" class="anim-back-btn" id="animBackBtn">${escapeHtml(backLabel)}</button>
      </div>
      <nav class="anim-topbar-links" aria-label="サイト移動">
        <a href="index.html">一覧</a>
        <a href="${escapeHtml(learnExitHref)}">解説</a>
        <a href="${escapeHtml(quizExitHref)}">クイズ</a>
      </nav>
    </header>
    <main class="anim-wrap">
      <div class="anim-head">
        <div class="anim-head-meta">
          ${(scene.unitIds || []).map((uid) => `<span class="anim-pill">${escapeHtml(uid)}</span>`).join('')}
          ${qId ? `<span class="anim-pill">問${escapeHtml(qId)}の数列</span>` : ''}
        </div>
        <h1>${escapeHtml(scene.title)}</h1>
        <p class="anim-summary">${escapeHtml(scene.summary)}</p>
      </div>

      <section class="anim-config" aria-label="入力とモードの選択">
        <div class="anim-config-row" id="animPresetRow">
          ${scene.presets
            .map(
              (p) =>
                `<button type="button" class="anim-chip" data-preset="${escapeHtml(p.id)}" aria-pressed="${
                  activePresetId === p.id ? 'true' : 'false'
                }">${escapeHtml(p.label)}</button>`
            )
            .join('')}
          <button type="button" class="anim-chip" id="animRandomBtn">ランダム</button>
          <button type="button" class="anim-chip" id="animCustomToggle" aria-pressed="${
            activePresetId === 'custom' ? 'true' : 'false'
          }">自分で入力</button>
        </div>
        <form class="anim-custom-form" id="animCustomForm" ${activePresetId === 'custom' ? '' : 'hidden'}>
          <input type="text" class="anim-custom-input" id="animCustomInput" value="${escapeHtml(
            currentInput.join(', ')
          )}" placeholder="例: 5, 3, 8, 1, 4" aria-label="数列をカンマ区切りで入力" inputmode="numeric">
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
      </section>

      <section class="anim-stage-card" aria-label="アニメーション舞台">
        <div class="anim-stage" id="animStage"></div>
        <div class="anim-legend" aria-hidden="true">
          <span class="anim-legend-item"><span class="anim-swatch anim-swatch--compare"></span>比較中（比）</span>
          <span class="anim-legend-item"><span class="anim-swatch anim-swatch--swap"></span>交換（⇄）</span>
          <span class="anim-legend-item"><span class="anim-swatch anim-swatch--sorted"></span>確定済み（✓）</span>
        </div>
      </section>

      <div class="anim-caption" id="animCaption" role="status" aria-live="polite"></div>

      <section class="anim-counters" aria-label="回数カウンタ">
        <div class="anim-counter"><span class="anim-counter-label">パス</span><span class="anim-counter-val" id="cntPass">0</span></div>
        <div class="anim-counter"><span class="anim-counter-label">比較回数</span><span class="anim-counter-val" id="cntCmp">0</span></div>
        <div class="anim-counter"><span class="anim-counter-label">交換回数</span><span class="anim-counter-val" id="cntSwp">0</span></div>
        <div class="anim-counter"><span class="anim-counter-label">ステップ</span><span class="anim-counter-val" id="cntStep">0/0</span></div>
      </section>

      <details class="anim-trace" id="animTrace" open>
        <summary>擬似言語と変数表（実行行を強調）</summary>
        <div class="anim-trace-body">
          <div class="anim-code" id="animCode" aria-label="擬似言語"></div>
          <table class="anim-vars" aria-label="変数の値">
            <thead><tr><th>変数</th><th>いまの値</th></tr></thead>
            <tbody id="animVarsBody"></tbody>
          </table>
        </div>
      </details>

      <div class="anim-exits">
        <a class="anim-exit-link" href="${escapeHtml(learnExitHref)}">解説の該当箇所を見る</a>
        <a class="anim-exit-link" href="${escapeHtml(quizExitHref)}">この単元のクイズを解く</a>
        <a class="anim-exit-link" href="index.html">55単元の視覚資料一覧</a>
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
  const captionEl = rootEl.querySelector('#animCaption');
  const cntPass = rootEl.querySelector('#cntPass');
  const cntCmp = rootEl.querySelector('#cntCmp');
  const cntSwp = rootEl.querySelector('#cntSwp');
  const cntStep = rootEl.querySelector('#cntStep');
  const codeEl = rootEl.querySelector('#animCode');
  const varsBody = rootEl.querySelector('#animVarsBody');
  const scrubber = rootEl.querySelector('#animScrubber');
  const stepLabel = rootEl.querySelector('#animStepLabel');
  const btnFirst = rootEl.querySelector('#btnFirst');
  const btnPrev = rootEl.querySelector('#btnPrev');
  const btnPlay = rootEl.querySelector('#btnPlay');
  const btnNext = rootEl.querySelector('#btnNext');
  const btnSpeed = rootEl.querySelector('#btnSpeed');
  const customForm = rootEl.querySelector('#animCustomForm');
  const customInput = rootEl.querySelector('#animCustomInput');
  const customErr = rootEl.querySelector('#animCustomErr');
  const customToggle = rootEl.querySelector('#animCustomToggle');

  rootEl.querySelector('#animBackBtn').addEventListener('click', backHandler);

  const renderer = getRendererFactory(scene.renderer)(stageEl);

  function renderCodeList() {
    const lines = scene.getCode ? scene.getCode(activeMode) : scene.code || [];
    codeEl.innerHTML = lines
      .map(
        (txt, i) =>
          `<div class="anim-code-line" data-line="${i + 1}"><span class="anim-code-ln">${
            i + 1
          }</span><span>${escapeHtml(txt)}</span></div>`
      )
      .join('');
  }

  function stopPlay() {
    if (timer !== null) {
      clearInterval(timer);
      timer = null;
    }
    btnPlay.textContent = '▶ 再生';
    btnPlay.setAttribute('aria-label', '再生');
  }

  function renderStep() {
    const step = steps[stepIdx];
    const lastIdx = steps.length - 1;
    renderer.render(step, { reducedMotion: prefersReducedMotion() });

    captionEl.textContent = step.say;
    captionEl.classList.toggle('is-swap', step.kind === 'swap');
    captionEl.classList.toggle('is-done', step.kind === 'done');

    cntPass.textContent = String(step.counters?.pass ?? 0);
    cntCmp.textContent = String(step.counters?.comparisons ?? 0);
    cntSwp.textContent = String(step.counters?.swaps ?? 0);
    cntStep.textContent = `${stepIdx}/${lastIdx}`;

    scrubber.max = String(lastIdx);
    scrubber.value = String(stepIdx);
    stepLabel.textContent = `${stepIdx} / ${lastIdx}`;

    btnFirst.disabled = stepIdx <= 0;
    btnPrev.disabled = stepIdx <= 0;
    btnNext.disabled = stepIdx >= lastIdx;

    // Highlight active pseudo-code line
    codeEl.querySelectorAll('.anim-code-line').forEach((lineEl) => {
      const ln = Number(lineEl.dataset.line);
      lineEl.classList.toggle('is-active', ln === step.line);
    });

    // Update variable table
    const vars = step.vars || {};
    varsBody.innerHTML = Object.entries(vars)
      .map(
        ([k, v]) => `<tr><td>${escapeHtml(k)}</td><td>${escapeHtml(v)}</td></tr>`
      )
      .join('');
  }

  function startPlay() {
    if (prefersReducedMotion()) {
      // Respect prefers-reduced-motion: no auto-play; step once forward instead
      if (stepIdx < steps.length - 1) {
        stepIdx += 1;
        renderStep();
      }
      return;
    }
    if (stepIdx >= steps.length - 1) {
      stepIdx = 0;
      renderStep();
    }
    stopPlay();
    const interval = Math.round(BASE_INTERVAL_MS / SPEEDS[speedIdx]);
    btnPlay.textContent = '⏸ 停止';
    btnPlay.setAttribute('aria-label', '一時停止');
    timer = setInterval(() => {
      if (stepIdx >= steps.length - 1) {
        stopPlay();
        return;
      }
      stepIdx += 1;
      renderStep();
      if (stepIdx >= steps.length - 1) {
        stopPlay();
      }
    }, interval);
  }

  function reloadScene(nextInput, nextMode, presetId) {
    stopPlay();
    currentInput = nextInput.slice();
    activeMode = nextMode;
    activePresetId = presetId;
    steps = scene.generate(currentInput, activeMode);
    stepIdx = 0;
    customInput.value = currentInput.join(', ');
    customErr.hidden = true;

    rootEl.querySelectorAll('[data-preset]').forEach((b) => {
      b.setAttribute('aria-pressed', b.dataset.preset === activePresetId ? 'true' : 'false');
    });
    customToggle.setAttribute('aria-pressed', activePresetId === 'custom' ? 'true' : 'false');
    rootEl.querySelectorAll('[data-mode]').forEach((b) => {
      b.setAttribute('aria-pressed', b.dataset.mode === activeMode ? 'true' : 'false');
    });

    renderCodeList();
    renderStep();
  }

  // Presets, random, custom input, mode buttons
  rootEl.querySelectorAll('[data-preset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const p = scene.presets.find((item) => item.id === btn.dataset.preset);
      if (!p) return;
      customForm.hidden = true;
      reloadScene(p.input, activeMode, p.id);
    });
  });

  rootEl.querySelector('#animRandomBtn').addEventListener('click', () => {
    customForm.hidden = true;
    reloadScene(scene.randomInput(), activeMode, 'random');
  });

  customToggle.addEventListener('click', () => {
    customForm.hidden = !customForm.hidden;
    if (!customForm.hidden) {
      customInput.focus();
    }
  });

  customForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const res = scene.validate(customInput.value);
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
      reloadScene(currentInput, btn.dataset.mode, activePresetId);
    });
  });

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

  renderCodeList();
  renderStep();
}
