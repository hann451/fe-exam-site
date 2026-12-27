/**
 * Engine E1: Reusable SVG bar-chart renderer for sorting & searching scenes.
 * Supports bubble-sort (W0) + search-sort (W1: range, discarded, found, min, held, hole, sentinel, moved, band view for n>16).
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

  const defs = el('defs');

  // Diagonal hatch pattern for swapping/moved bars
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

  // Subtle dark hatch for discarded range in band view
  const patDisc = el('pattern', {
    id: 'fe-anim-discard-hatch',
    width: 6,
    height: 6,
    patternUnits: 'userSpaceOnUse',
    patternTransform: 'rotate(-45)',
  });
  patDisc.appendChild(
    el('line', {
      x1: 0,
      y1: 0,
      x2: 0,
      y2: 6,
      stroke: 'var(--bar-muted)',
      'stroke-width': 1.5,
      opacity: 0.6,
    })
  );
  defs.appendChild(patDisc);

  // Arrowhead marker for moved bars
  const marker = el('marker', {
    id: 'fe-bars-arrow',
    markerWidth: 7,
    markerHeight: 7,
    refX: 6,
    refY: 3.5,
    orient: 'auto',
  });
  marker.appendChild(el('path', { d: 'M0,0 L7,3.5 L0,7 Z', fill: 'var(--bar-swap)' }));
  defs.appendChild(marker);

  svg.appendChild(defs);

  const layer = el('g');
  svg.appendChild(layer);
  container.innerHTML = '';
  container.appendChild(svg);

  function renderBandView(step, arr) {
    const n = arr.length;
    const marks = step?.marks || {};
    const pointers = step?.pointers || {};
    const range = Array.isArray(marks.range) ? marks.range : [0, n - 1];
    const lo = Math.max(0, range[0]);
    const hi = Math.min(n - 1, range[1]);
    const mid = typeof pointers.mid === 'number' ? pointers.mid : null;
    const found = typeof marks.found === 'number' ? marks.found : null;
    const targetVal = step?.target;

    const padX = 18;
    const bandX = padX;
    const bandY = 74;
    const bandW = width - padX * 2;
    const bandH = 60;

    if (targetVal != null) {
      layer.appendChild(
        el(
          'text',
          {
            x: width - padX,
            y: 22,
            'text-anchor': 'end',
            'font-size': 12.5,
            'font-weight': 900,
            fill: 'var(--navy)',
          },
          `探す値 x = ${targetVal}（全${n}件）`
        )
      );
    }

    // Full number line background (discarded hatched)
    layer.appendChild(
      el('rect', {
        x: bandX,
        y: bandY,
        width: bandW,
        height: bandH,
        rx: 8,
        fill: 'var(--bg)',
        stroke: 'var(--line)',
        'stroke-width': 1.5,
      })
    );
    layer.appendChild(
      el('rect', {
        x: bandX,
        y: bandY,
        width: bandW,
        height: bandH,
        rx: 8,
        fill: 'url(#fe-anim-discard-hatch)',
      })
    );

    // Active range [lo..hi]
    if (lo <= hi) {
      const rx = bandX + (lo / n) * bandW;
      const rw = Math.max(4, ((hi - lo + 1) / n) * bandW);
      layer.appendChild(
        el('rect', {
          x: rx,
          y: bandY,
          width: rw,
          height: bandH,
          rx: 4,
          fill: found != null ? 'var(--found-soft)' : 'var(--teal-soft)',
          stroke: found != null ? 'var(--found)' : 'var(--teal)',
          'stroke-width': 2,
        })
      );
      if (rw > 42) {
        layer.appendChild(
          el(
            'text',
            {
              x: rx + rw / 2,
              y: bandY + bandH / 2 + 4,
              'text-anchor': 'middle',
              'font-size': 12,
              'font-weight': 900,
              fill: 'var(--ink)',
            },
            found != null ? `◎ ${hi - lo + 1}件` : `残 ${hi - lo + 1}件`
          )
        );
      }
    }

    // Scale endpoints
    layer.appendChild(
      el('text', { x: bandX, y: bandY + bandH + 16, 'font-size': 11, fill: 'var(--muted)' }, '1')
    );
    layer.appendChild(
      el(
        'text',
        { x: bandX + bandW, y: bandY + bandH + 16, 'text-anchor': 'end', 'font-size': 11, fill: 'var(--muted)' },
        String(n)
      )
    );

    // Mid marker
    if (mid != null && mid >= 0 && mid < n) {
      const mx = bandX + ((mid + 0.5) / n) * bandW;
      const clampedX = Math.max(bandX + 34, Math.min(bandX + bandW - 34, mx));
      layer.appendChild(
        el('line', {
          x1: mx,
          y1: bandY - 6,
          x2: mx,
          y2: bandY + bandH + 4,
          stroke: found != null ? 'var(--found)' : 'var(--accent)',
          'stroke-width': 2.5,
        })
      );
      layer.appendChild(
        el(
          'text',
          {
            x: clampedX,
            y: bandY - 14,
            'text-anchor': 'middle',
            'font-size': 12,
            'font-weight': 900,
            fill: found != null ? 'var(--found)' : 'var(--accent)',
          },
          `▼ mid=${mid + 1}`
        )
      );
    }

    // Bottom numeric summary line (12px monospace)
    const loTxt = lo <= hi ? lo + 1 : `${lo + 1}`;
    const hiTxt = `${hi + 1}`;
    const midTxt = mid != null ? String(mid + 1) : '—';
    layer.appendChild(
      el(
        'text',
        {
          x: width / 2,
          y: bandY + bandH + 42,
          'text-anchor': 'middle',
          'font-family': 'IBM Plex Mono, monospace',
          'font-size': 12,
          'font-weight': 700,
          fill: 'var(--ink)',
        },
        `lo=${loTxt}   mid=${midTxt}   hi=${hiTxt}`
      )
    );

    svg.setAttribute('aria-label', `全${n}件の探索範囲帯表示。${step?.say || ''}`);
  }

  function render(step, { reducedMotion = false } = {}) {
    const arr = Array.isArray(step?.state) ? step.state : [];
    const marks = step?.marks || {};
    const comparing = new Set(marks.comparing || []);
    const swapping = new Set(marks.swapping || []);
    const sorted = new Set(marks.sorted || []);
    const discarded = new Set(marks.discarded || []);
    const foundIdx = typeof marks.found === 'number' ? marks.found : -1;
    const minIdx = typeof marks.min === 'number' ? marks.min : -1;
    const holeIdx = typeof marks.hole === 'number' ? marks.hole : -1;
    const sentinelIdx = typeof marks.sentinel === 'number' ? marks.sentinel : -1;
    const held = marks.held && typeof marks.held === 'object' ? marks.held : null;
    const moved = Array.isArray(marks.moved) && marks.moved.length === 2 ? marks.moved : null;
    const range = Array.isArray(marks.range) && marks.range.length === 2 ? marks.range : null;
    const pointers = step?.pointers || {};
    const targetVal = step?.target;

    layer.innerHTML = '';
    const n = arr.length;
    if (n === 0) return;

    if (n > 16) {
      renderBandView(step, arr);
      return;
    }

    const allVals = arr.map((v) => Math.abs(v));
    if (held && typeof held.value === 'number') allVals.push(Math.abs(held.value));
    const maxVal = Math.max(...allVals, 1);

    const padX = 16;
    const topY = held ? 76 : 56;
    const baseY = range ? 164 : 174;
    const maxBarH = baseY - topY;
    const usableW = width - padX * 2;
    const gap = Math.max(6, Math.min(16, Math.floor(usableW / (n * 5))));
    const barW = Math.min(54, Math.floor((usableW - gap * (n - 1)) / n));
    const totalW = barW * n + gap * (n - 1);
    const startX = Math.floor((width - totalW) / 2);

    // Optional target value badge (top right)
    if (targetVal != null) {
      layer.appendChild(
        el(
          'text',
          {
            x: width - padX,
            y: 18,
            'text-anchor': 'end',
            'font-size': 12.5,
            'font-weight': 900,
            fill: 'var(--navy)',
          },
          `探す値 x = ${targetVal}`
        )
      );
    }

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

    // Confirmed/sorted contiguous region highlight (supports both right-side bubble-sort & left-side selection/insertion)
    if (sorted.size > 0) {
      const sortedArr = Array.from(sorted).sort((a, b) => a - b);
      const isContiguous = sortedArr.every((v, idx) => idx === 0 || v === sortedArr[idx - 1] + 1);
      if (isContiguous) {
        const firstIdx = sortedArr[0];
        const lastIdx = sortedArr[sortedArr.length - 1];
        const rx = startX + firstIdx * (barW + gap) - 4;
        const rw = (lastIdx - firstIdx + 1) * barW + (lastIdx - firstIdx) * gap + 8;
        layer.appendChild(
          el('rect', {
            x: rx,
            y: topY - 24,
            width: rw,
            height: baseY - (topY - 24) + 20,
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
              y: topY - 29,
              'text-anchor': 'middle',
              'font-size': 11,
              'font-weight': 700,
              fill: 'var(--bar-sorted)',
            },
            '確定 ✓'
          )
        );
      }
    }

    // Floating held bar (insertion sort)
    if (held) {
      const hx = Math.floor(width / 2 - Math.max(barW, 44) / 2);
      const hw = Math.max(barW, 44);
      layer.appendChild(
        el('rect', {
          x: hx,
          y: 16,
          width: hw,
          height: 26,
          rx: 6,
          fill: 'var(--accent-soft)',
          stroke: 'var(--accent)',
          'stroke-width': 2,
        })
      );
      layer.appendChild(
        el(
          'text',
          {
            x: hx + hw / 2,
            y: 34,
            'text-anchor': 'middle',
            'font-size': 13,
            'font-weight': 900,
            fill: 'var(--ink)',
          },
          `x=${held.value}`
        )
      );
      layer.appendChild(
        el(
          'text',
          {
            x: hx - 8,
            y: 33,
            'text-anchor': 'end',
            'font-size': 11.5,
            'font-weight': 700,
            fill: 'var(--accent)',
          },
          '手に持つ'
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

      const isHole = i === holeIdx;
      const isSentinel = i === sentinelIdx;
      const isFound = i === foundIdx;
      const isSwap = swapping.has(i);
      const isCmp = comparing.has(i);
      const isSorted = sorted.has(i);
      const isDiscarded = discarded.has(i);
      const isMin = i === minIdx;

      if (isHole) {
        layer.appendChild(
          el('rect', {
            x,
            y: baseY - 36,
            width: barW,
            height: 36,
            rx: 6,
            fill: 'none',
            stroke: 'var(--muted)',
            'stroke-width': 1.8,
            'stroke-dasharray': '4 3',
          })
        );
        layer.appendChild(
          el(
            'text',
            {
              x: cx,
              y: baseY - 14,
              'text-anchor': 'middle',
              'font-size': 11,
              'font-weight': 700,
              fill: 'var(--muted)',
            },
            '空き'
          )
        );
      } else {
        let fill = 'var(--bar-base)';
        let stroke = 'none';
        let strokeWidth = 0;
        let dash = null;
        let statusGlyph = '';
        let glyphFill = '#fff';

        if (isFound) {
          fill = 'var(--found)';
          stroke = 'var(--ink)';
          strokeWidth = 2.5;
          statusGlyph = '◎';
          glyphFill = 'var(--on-strong)';
        } else if (isSwap) {
          fill = 'var(--bar-swap)';
          stroke = 'var(--ink)';
          strokeWidth = 2;
          statusGlyph = '⇄';
        } else if (isCmp) {
          fill = 'var(--bar-compare)';
          stroke = 'var(--ink)';
          strokeWidth = 2;
          statusGlyph = '比';
        } else if (isMin) {
          fill = 'var(--gold)';
          stroke = 'var(--ink)';
          strokeWidth = 2;
          statusGlyph = '★';
        } else if (isSentinel) {
          fill = 'var(--blue-soft)';
          stroke = 'var(--navy)';
          strokeWidth = 1.8;
          dash = '4 3';
          statusGlyph = '番';
          glyphFill = 'var(--navy)';
        } else if (isDiscarded) {
          fill = 'var(--bar-muted)';
          statusGlyph = '×';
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
          'stroke-dasharray': dash,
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
              'font-size': 14.5,
              'font-weight': 900,
              fill: isDiscarded ? 'var(--muted)' : 'var(--ink)',
            },
            val
          )
        );

        // Min label above value
        if (isMin) {
          layer.appendChild(
            el(
              'text',
              {
                x: cx,
                y: Math.max(12, y - 22),
                'text-anchor': 'middle',
                'font-size': 11,
                'font-weight': 900,
                fill: 'var(--gold)',
              },
              '★最小'
            )
          );
        }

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
                fill: glyphFill,
              },
              statusGlyph
            )
          );
        }
      }

      // 1-based FE Subject B index label below baseline
      const idxLabel = isSentinel ? `a[${i + 1}]` : `a[${i + 1}]`;
      layer.appendChild(
        el(
          'text',
          {
            x: cx,
            y: baseY + 15,
            'text-anchor': 'middle',
            'font-size': 11,
            'font-weight': 700,
            fill: isSentinel ? 'var(--navy)' : 'var(--muted)',
          },
          idxLabel
        )
      );
    }

    // Range bracket under baseline (binary search)
    if (range) {
      const [lo, hi] = range;
      if (lo <= hi && centers[lo] && centers[hi]) {
        const x1 = centers[lo].x;
        const x2 = centers[hi].x + barW;
        const by = baseY + 24;
        layer.appendChild(
          el('path', {
            d: `M ${x1} ${by - 4} L ${x1} ${by} L ${x2} ${by} L ${x2} ${by - 4}`,
            fill: 'none',
            stroke: 'var(--teal)',
            'stroke-width': 2,
          })
        );
        layer.appendChild(
          el(
            'text',
            {
              x: (x1 + x2) / 2,
              y: by + 13,
              'text-anchor': 'middle',
              'font-size': 11,
              'font-weight': 700,
              fill: 'var(--teal)',
            },
            '探索範囲'
          )
        );
      }
    }

    // Moved arrow (insertion sort shift)
    if (moved) {
      const [fromIdx, toIdx] = moved;
      if (centers[fromIdx] && centers[toIdx]) {
        const x1 = centers[fromIdx].cx;
        const x2 = centers[toIdx].cx;
        const ay = topY - 4;
        layer.appendChild(
          el('path', {
            d: `M ${x1} ${ay + 12} Q ${(x1 + x2) / 2} ${ay - 8} ${x2} ${ay + 12}`,
            fill: 'none',
            stroke: 'var(--bar-swap)',
            'stroke-width': 2,
            'marker-end': 'url(#fe-bars-arrow)',
          })
        );
        layer.appendChild(
          el(
            'text',
            {
              x: (x1 + x2) / 2,
              y: ay - 6,
              'text-anchor': 'middle',
              'font-size': 11,
              'font-weight': 900,
              fill: 'var(--bar-swap)',
            },
            'ずらす'
          )
        );
      }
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

    // Pointer labels along bottom (group multiple pointers on same index cleanly)
    const ptrByIdx = new Map();
    for (const [label, zeroIdx] of Object.entries(pointers)) {
      if (typeof zeroIdx !== 'number' || !centers[zeroIdx]) continue;
      if (!ptrByIdx.has(zeroIdx)) ptrByIdx.set(zeroIdx, []);
      ptrByIdx.get(zeroIdx).push(label);
    }
    const ptrY = range ? baseY + 46 : baseY + 34;
    for (const [zeroIdx, labels] of ptrByIdx.entries()) {
      layer.appendChild(
        el(
          'text',
          {
            x: centers[zeroIdx].cx,
            y: ptrY,
            'text-anchor': 'middle',
            'font-size': 11.5,
            'font-weight': 900,
            fill: 'var(--accent)',
          },
          `▲${labels.join(',')}`
        )
      );
    }

    svg.setAttribute('aria-label', `現在の配列: ${arr.join(', ')}。${step?.say || ''}`);
  }

  return { render };
}

function isArrayPair(list) {
  return Array.isArray(list) && list.length === 2;
}
