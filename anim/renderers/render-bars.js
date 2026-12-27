/**
 * Engine E1: Reusable SVG bar-chart renderer for sorting & searching scenes.
 * Encodes state with BOTH color and non-color symbols/labels/patterns so color alone is never required.
 */
const SVG_NS = 'http://www.w3.org/2000/svg';

function el(tag, attrs = {}, text = null) {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v != null) node.setAttribute(k, String(v));
  }
  if (text != null) node.textContent = String(text);
  return node;
}

export function createBarsRenderer(container) {
  const width = 360;
  const height = 220;
  const svg = el('svg', {
    viewBox: `0 0 ${width} ${height}`,
    role: 'img',
    'aria-label': '配列の棒グラフ表示',
  });

  // Hatch pattern for swapping bars (non-color cue)
  const defs = el('defs');
  const pat = el('pattern', {
    id: 'fe-anim-hatch',
    width: 6,
    height: 6,
    patternUnits: 'userSpaceOnUse',
    patternTransform: 'rotate(45)',
  });
  pat.appendChild(
    el('line', {
      x1: 0,
      y1: 0,
      x2: 0,
      y2: 6,
      stroke: 'rgba(255,255,255,0.45)',
      'stroke-width': 2,
    })
  );
  defs.appendChild(pat);
  svg.appendChild(defs);

  const layer = el('g');
  svg.appendChild(layer);
  container.innerHTML = '';
  container.appendChild(svg);

  function render(step, { reducedMotion = false } = {}) {
    const arr = Array.isArray(step?.state) ? step.state : [];
    const marks = step?.marks || {};
    const comparing = new Set(marks.comparing || []);
    const swapping = new Set(marks.swapping || []);
    const sorted = new Set(marks.sorted || []);
    const pointers = step?.pointers || {};

    layer.innerHTML = '';
    const n = arr.length;
    if (n === 0) return;

    const maxVal = Math.max(...arr.map((v) => Math.abs(v)), 1);
    const padX = 18;
    const topY = 58;
    const baseY = 174;
    const maxBarH = baseY - topY;
    const usableW = width - padX * 2;
    const gap = Math.max(8, Math.min(16, Math.floor(usableW / (n * 5))));
    const barW = Math.min(54, Math.floor((usableW - gap * (n - 1)) / n));
    const totalW = barW * n + gap * (n - 1);
    const startX = Math.floor((width - totalW) / 2);

    // Baseline
    layer.appendChild(
      el('line', {
        x1: padX - 4,
        y1: baseY,
        x2: width - padX + 4,
        y2: baseY,
        stroke: 'var(--line)',
        'stroke-width': 2,
      })
    );

    // Confirmed/sorted right-region bracket
    if (sorted.size > 0) {
      let minSortedIdx = n;
      for (const idx of sorted) {
        if (idx < minSortedIdx) minSortedIdx = idx;
      }
      const rx = startX + minSortedIdx * (barW + gap) - 4;
      const rw = startX + n * barW + (n - 1) * gap - rx + 4;
      layer.appendChild(
        el('rect', {
          x: rx,
          y: topY - 26,
          width: rw,
          height: baseY - (topY - 26) + 22,
          rx: 8,
          fill: 'var(--teal-soft)',
          stroke: 'var(--bar-sorted)',
          'stroke-width': 1.2,
          'stroke-dasharray': '4 3',
        })
      );
      layer.appendChild(
        el(
          'text',
          {
            x: rx + rw / 2,
            y: topY - 32,
            'text-anchor': 'middle',
            'font-size': 11,
            'font-weight': 700,
            fill: 'var(--bar-sorted)',
          },
          '確定 ✓'
        )
      );
    }

    // Bars
    const centers = [];
    for (let i = 0; i < n; i += 1) {
      const val = arr[i];
      const barH = Math.max(24, Math.round((Math.abs(val) / maxVal) * maxBarH));
      const x = startX + i * (barW + gap);
      const y = baseY - barH;
      const cx = x + barW / 2;
      centers.push({ cx, y, x });

      const isSwap = swapping.has(i);
      const isCmp = comparing.has(i);
      const isSorted = sorted.has(i);

      let fill = 'var(--bar-base)';
      let stroke = 'none';
      let strokeWidth = 0;
      let statusGlyph = '';

      if (isSwap) {
        fill = 'var(--bar-swap)';
        stroke = 'var(--ink)';
        strokeWidth = 2;
        statusGlyph = '⇄';
      } else if (isCmp) {
        fill = 'var(--bar-compare)';
        stroke = 'var(--ink)';
        strokeWidth = 2;
        statusGlyph = '比';
      } else if (isSorted) {
        fill = 'var(--bar-sorted)';
        statusGlyph = '✓';
      }

      const rect = el('rect', {
        x,
        y,
        width: barW,
        height: barH,
        rx: 6,
        fill,
        stroke,
        'stroke-width': strokeWidth,
      });
      if (!reducedMotion) {
        rect.style.transition = 'y 160ms ease, height 160ms ease, fill 120ms ease';
      }
      layer.appendChild(rect);

      if (isSwap) {
        layer.appendChild(
          el('rect', {
            x,
            y,
            width: barW,
            height: barH,
            rx: 6,
            fill: 'url(#fe-anim-hatch)',
          })
        );
      }

      // Value label above bar
      layer.appendChild(
        el(
          'text',
          {
            x: cx,
            y: y - 7,
            'text-anchor': 'middle',
            'font-size': 15,
            'font-weight': 900,
            fill: 'var(--ink)',
          },
          val
        )
      );

      // Non-color symbol badge inside top of bar
      if (statusGlyph) {
        layer.appendChild(
          el(
            'text',
            {
              x: cx,
              y: y + 17,
              'text-anchor': 'middle',
              'font-size': 12,
              'font-weight': 900,
              fill: '#fff',
            },
            statusGlyph
          )
        );
      }

      // 1-based FE Subject B index label below baseline
      layer.appendChild(
        el(
          'text',
          {
            x: cx,
            y: baseY + 16,
            'text-anchor': 'middle',
            'font-size': 11.5,
            'font-weight': 700,
            fill: 'var(--muted)',
          },
          `a[${i + 1}]`
        )
      );
    }

    // Swap or compare connector arc between two active indices
    const pair = isArrayPair(marks.swapping)
      ? { indices: marks.swapping, kind: 'swap' }
      : isArrayPair(marks.comparing)
        ? { indices: marks.comparing, kind: 'compare' }
        : null;

    if (pair) {
      const [aIdx, bIdx] = pair.indices;
      if (centers[aIdx] && centers[bIdx]) {
        const x1 = centers[aIdx].cx;
        const x2 = centers[bIdx].cx;
        const midX = (x1 + x2) / 2;
        const arcY = 16;
        layer.appendChild(
          el('path', {
            d: `M ${x1} 30 Q ${midX} ${arcY - 8} ${x2} 30`,
            fill: 'none',
            stroke: pair.kind === 'swap' ? 'var(--bar-swap)' : 'var(--bar-compare)',
            'stroke-width': 2.5,
            'stroke-dasharray': pair.kind === 'compare' ? '4 3' : null,
          })
        );
        layer.appendChild(
          el(
            'text',
            {
              x: midX,
              y: 14,
              'text-anchor': 'middle',
              'font-size': 11.5,
              'font-weight': 900,
              fill: pair.kind === 'swap' ? 'var(--bar-swap)' : 'var(--gold)',
            },
            pair.kind === 'swap' ? '⇄ 交換' : '比較'
          )
        );
      }
    }

    // Pointer labels (j, j+1, etc.) along bottom
    for (const [label, zeroIdx] of Object.entries(pointers)) {
      if (typeof zeroIdx !== 'number' || !centers[zeroIdx]) continue;
      layer.appendChild(
        el(
          'text',
          {
            x: centers[zeroIdx].cx,
            y: baseY + 34,
            'text-anchor': 'middle',
            'font-size': 12,
            'font-weight': 900,
            fill: 'var(--accent)',
          },
          `▲${label}`
        )
      );
    }

    svg.setAttribute(
      'aria-label',
      `現在の配列: ${arr.join(', ')}。${step?.say || ''}`
    );
  }

  return { render };
}

function isArrayPair(list) {
  return Array.isArray(list) && list.length === 2;
}
