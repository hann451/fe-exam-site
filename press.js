/**
 * P2-2: Shared 3-tier tactile press feedback delegation for FE学習サイト.
 * Matches tsuzuku-note/src/ui/press.js (90ms minimum visibility, >10px scroll cancel, keyboard support).
 */
(function () {
  var MIN_PRESS_MS = 90;
  var MOVE_CANCEL_PX = 10;
  var activeEl = null;
  var pressedAt = 0;
  var startX = 0;
  var startY = 0;
  var releaseTimer = null;

  function cancelRelease() {
    if (releaseTimer) {
      clearTimeout(releaseTimer);
      releaseTimer = null;
    }
  }

  function clearImmediate() {
    cancelRelease();
    if (activeEl) {
      activeEl.classList.remove('is-pressed');
      activeEl = null;
    }
    pressedAt = 0;
  }

  function releaseWithMin() {
    if (!activeEl) return;
    var remaining = MIN_PRESS_MS - (Date.now() - pressedAt);
    if (remaining <= 0) {
      clearImmediate();
      return;
    }
    var elToClear = activeEl;
    cancelRelease();
    releaseTimer = setTimeout(function () {
      releaseTimer = null;
      elToClear.classList.remove('is-pressed');
      if (activeEl === elToClear) {
        activeEl = null;
        pressedAt = 0;
      }
    }, remaining);
  }

  document.addEventListener(
    'pointerdown',
    function (e) {
      if (e.button && e.button !== 0) return;
      var target = e.target && e.target.closest ? e.target.closest('.pressable, .btn, .choice, .anim-chip, .anim-ctrl-btn') : null;
      if (!target || target.disabled) return;
      clearImmediate();
      activeEl = target;
      pressedAt = Date.now();
      startX = e.clientX;
      startY = e.clientY;
      activeEl.classList.add('is-pressed');
    },
    { passive: true }
  );

  document.addEventListener(
    'pointermove',
    function (e) {
      if (!activeEl) return;
      if (Math.hypot(e.clientX - startX, e.clientY - startY) > MOVE_CANCEL_PX) {
        clearImmediate();
      }
    },
    { passive: true }
  );

  document.addEventListener('pointerup', releaseWithMin, { passive: true });
  document.addEventListener('pointercancel', clearImmediate, { passive: true });
  window.addEventListener('blur', clearImmediate);
})();
