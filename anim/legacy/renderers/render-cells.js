/**
 * Reusable SVG cells renderer for 1D arrays/strings, 2D grids (array-scan),
 * and dual array-vs-list comparison (ds-basics).
 * ViewBox width fixed to 360; all labels >= 11px; non-color symbols always paired with colors.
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

export function createCellsRenderer(container) {
  const width = 360;
  const svg = el('svg', {
    viewBox: `0 0 ${width} 170`,
    role: 'img',
    'aria-label': '配列のマス表示',
  });

  const defs = el('defs');
  const arrow = el('marker', {
    id: 'fe-cells-arrow',
    markerWidth: 7,
    markerHeight: 7,
    refX: 6,
    refY: 3.5,
    orient: 'auto',
  });
  arrow.appendChild(el('path', { d: 'M0,0 L7,3.5 L0,7 Z', fill: 'var(--navy)' }));
  defs.appendChild(arrow);

  const arrowAccent = el('marker', {
    id: 'fe-cells-arrow-accent',
    markerWidth: 7,
    markerHeight: 7,
    refX: 6,
    refY: 3.5,
    orient: 'auto',
  });
  arrowAccent.appendChild(el('path', { d: 'M0,0 L7,3.5 L0,7 Z', fill: 'var(--accent)' }));
  defs.appendChild(arrowAccent);

  svg.appendChild(defs);
  const layer = el('g');
  svg.appendChild(layer);
  container.innerHTML = '';
  container.appendChild(svg);

  function renderAggBox(agg, y) {
    if (!agg) return;
    const x = 16;
    const w = width - 32;
    const h = 38;
    const changed = agg.prev !== undefined && agg.prev !== null && String(agg.prev) !== String(agg.value);
    layer.appendChild(
      el('rect', {
        x,
        y,
        width: w,
        height: h,
        rx: 8,
        fill: changed ? 'var(--accent-soft)' : 'var(--bg)',
        stroke: changed ? 'var(--accent)' : 'var(--line)',
        'stroke-width': changed ? 2 : 1.5,
      })
    );
    layer.appendChild(
      el(
        'text',
        {
          x: x + 12,
          y: y + 24,
          'font-size': 13,
          'font-weight': 700,
          fill: 'var(--muted)',
        },
        `${agg.label} =`
      )
    );
    if (changed) {
      layer.appendChild(
        el(
          'text',
          {
            x: x + 84,
            y: y + 24,
            'font-size': 14,
            'font-weight': 700,
            fill: 'var(--muted)',
            'text-decoration': 'line-through',
          },
          String(agg.prev)
        )
      );
      layer.appendChild(
        el(
          'text',
          {
            x: x + 124,
            y: y + 24,
            'font-size': 16,
            'font-weight': 900,
            fill: 'var(--accent)',
          },
          `→ ● ${agg.value}`
        )
      );
    } else {
      layer.appendChild(
        el(
          'text',
          {
            x: x + 84,
            y: y + 24,
            'font-size': 17,
            'font-weight': 900,
            fill: 'var(--ink)',
          },
          String(agg.value)
        )
      );
    }
  }

  function render1D(state, marks, agg) {
    svg.setAttribute('viewBox', `0 0 ${width} 170`);
    const cells = state.cells || [];
    const name = state.name || 'a';
    const showGhost = Boolean(marks.ghost);
    const totalBoxes = cells.length + (showGhost ? 1 : 0);
    const gap = 6;
    const boxW = Math.min(52, Math.floor((340 - gap * Math.max(0, totalBoxes - 1)) / Math.max(1, totalBoxes)));
    const boxH = 52;
    const totalW = boxW * totalBoxes + gap * Math.max(0, totalBoxes - 1);
    const startX = Math.floor((width - totalW) / 2);
    const boxY = 34;

    const visited = new Set(marks.visited || []);
    const hits = new Set(marks.hit || []);
    const activeIdx = typeof marks.active === 'number' ? marks.active : -1;
    const bestIdx = typeof marks.best === 'number' ? marks.best : -1;

    let slot = 0;
    if (showGhost) {
      const gx = startX;
      layer.appendChild(
        el('rect', {
          x: gx,
          y: boxY,
          width: boxW,
          height: boxH,
          rx: 7,
          fill: 'none',
          stroke: 'var(--muted)',
          'stroke-width': 1.4,
          'stroke-dasharray': '4 3',
        })
      );
      layer.appendChild(
        el(
          'text',
          {
            x: gx + boxW / 2,
            y: boxY + 29,
            'text-anchor': 'middle',
            'font-size': 11,
            'font-weight': 700,
            fill: 'var(--muted)',
          },
          '無い'
        )
      );
      layer.appendChild(
        el(
          'text',
          {
            x: gx + boxW / 2,
            y: boxY + boxH + 15,
            'text-anchor': 'middle',
            'font-size': 11,
            fill: 'var(--muted)',
          },
          `${name}[0]`
        )
      );
      slot = 1;
    }

    const valFontSize = boxW < 40 ? 15 : 18;
    for (let i = 0; i < cells.length; i += 1) {
      const x = startX + (i + slot) * (boxW + gap);
      const cx = x + boxW / 2;
      const isAct = i === activeIdx;
      const isBest = i === bestIdx;
      const isHit = hits.has(i);
      const isVis = visited.has(i);

      let fill = 'var(--paper)';
      let stroke = 'var(--line)';
      let sw = 1.5;
      let glyph = '';
      let glyphColor = 'var(--muted)';

      if (isHit) {
        fill = 'var(--accent-soft)';
        stroke = 'var(--accent)';
        sw = isAct ? 2.5 : 1.8;
        glyph = '●';
        glyphColor = 'var(--accent)';
      } else if (isBest) {
        fill = 'var(--gold-soft)';
        stroke = 'var(--gold)';
        sw = isAct ? 2.5 : 2;
        glyph = '★';
        glyphColor = 'var(--gold)';
      } else if (isVis) {
        fill = 'var(--teal-soft)';
        stroke = 'var(--teal)';
        sw = isAct ? 2.5 : 1.5;
        glyph = '✓';
        glyphColor = 'var(--teal)';
      }
      if (isAct) {
        stroke = 'var(--ink)';
        sw = 2.6;
      }

      layer.appendChild(
        el('rect', {
          x,
          y: boxY,
          width: boxW,
          height: boxH,
          rx: 7,
          fill,
          stroke,
          'stroke-width': sw,
        })
      );

      if (isAct) {
        layer.appendChild(
          el(
            'text',
            {
              x: cx,
              y: boxY - 9,
              'text-anchor': 'middle',
              'font-size': 12,
              'font-weight': 900,
              fill: 'var(--accent)',
            },
            `▼i=${i + 1}`
          )
        );
      }

      if (glyph) {
        layer.appendChild(
          el(
            'text',
            {
              x: x + boxW - 5,
              y: boxY + 13,
              'text-anchor': 'end',
              'font-size': 11,
              'font-weight': 900,
              fill: glyphColor,
            },
            glyph
          )
        );
      }

      layer.appendChild(
        el(
          'text',
          {
            x: cx,
            y: boxY + 33,
            'text-anchor': 'middle',
            'font-size': valFontSize,
            'font-weight': 900,
            fill: 'var(--ink)',
          },
          String(cells[i])
        )
      );

      layer.appendChild(
        el(
          'text',
          {
            x: cx,
            y: boxY + boxH + 15,
            'text-anchor': 'middle',
            'font-size': 11,
            'font-weight': 700,
            fill: isAct ? 'var(--ink)' : 'var(--muted)',
          },
          `${name}[${i + 1}]`
        )
      );
    }

    renderAggBox(agg, 120);
  }

  function render2D(state, marks, agg) {
    svg.setAttribute('viewBox', `0 0 ${width} 230`);
    const grid = state.grid || [];
    const name = state.name || 'a';
    const rows = grid.length;
    const cols = rows > 0 ? grid[0].length : 0;
    const cellSize = rows >= 3 ? 52 : 58;
    const gap = 6;
    const totalW = cols * cellSize + (cols - 1) * gap;
    const startX = Math.floor((width - totalW) / 2);
    const startY = 12;

    const visited = new Set((marks.visited || []).map((p) => `${p[0]},${p[1]}`));
    const active = Array.isArray(marks.active) ? `${marks.active[0]},${marks.active[1]}` : '';

    if (marks.diag && rows >= 2) {
      layer.appendChild(
        el('line', {
          x1: startX + 8,
          y1: startY + 8,
          x2: startX + totalW - 8,
          y2: startY + rows * cellSize + (rows - 1) * gap - 8,
          stroke: 'var(--teal)',
          'stroke-width': 2,
          'stroke-dasharray': '5 4',
          opacity: 0.65,
        })
      );
    }

    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        const key = `${r},${c}`;
        const x = startX + c * (cellSize + gap);
        const y = startY + r * (cellSize + gap);
        const isDiag = r === c;
        const isAct = key === active;
        const isVis = visited.has(key);

        let fill = 'var(--paper)';
        let stroke = 'var(--line)';
        let sw = 1.5;
        let opacity = marks.diag && !isDiag ? 0.45 : 1;

        if (isVis) {
          fill = 'var(--teal-soft)';
          stroke = 'var(--teal)';
        }
        if (isAct) {
          fill = 'var(--accent-soft)';
          stroke = 'var(--ink)';
          sw = 2.6;
          opacity = 1;
        }

        const g = el('g', { opacity });
        g.appendChild(
          el('rect', {
            x,
            y,
            width: cellSize,
            height: cellSize,
            rx: 7,
            fill,
            stroke,
            'stroke-width': sw,
          })
        );
        g.appendChild(
          el(
            'text',
            {
              x: x + 4,
              y: y + 12,
              'font-size': 11,
              'font-weight': 700,
              fill: 'var(--muted)',
            },
            `${name}[${r + 1}][${c + 1}]`
          )
        );
        if (isVis || isAct) {
          g.appendChild(
            el(
              'text',
              {
                x: x + cellSize - 5,
                y: y + 13,
                'text-anchor': 'end',
                'font-size': 11,
                'font-weight': 900,
                fill: isAct ? 'var(--accent)' : 'var(--teal)',
              },
              isAct ? '●' : '✓'
            )
          );
        }
        g.appendChild(
          el(
            'text',
            {
              x: x + cellSize / 2,
              y: y + cellSize - 13,
              'text-anchor': 'middle',
              'font-size': 18,
              'font-weight': 900,
              fill: 'var(--ink)',
            },
            String(grid[r][c])
          )
        );
        layer.appendChild(g);
      }
    }

    renderAggBox(agg, 184);
  }

  function renderDual(state, marks) {
    svg.setAttribute('viewBox', `0 0 ${width} 220`);
    const arr = state.array || [];
    const listNodes = state.list || [];
    const floating = state.floating || null;
    const moved = Array.isArray(marks.moved) ? marks.moved : null;
    const activeArr = typeof marks.activeArr === 'number' ? marks.activeArr : -1;
    const relinkIdx = typeof marks.relinkIdx === 'number' ? marks.relinkIdx : -1;
    const removedListVal = marks.removedListVal || null;

    // Top section: Array
    layer.appendChild(
      el('text', { x: 14, y: 16, 'font-size': 12, 'font-weight': 900, fill: 'var(--navy)' }, '配列（連続した箱：ずらす必要あり）')
    );
    const n = arr.length;
    const boxW = Math.min(44, Math.floor((332 - 5 * Math.max(0, n - 1)) / Math.max(1, n)));
    const gap = 5;
    const totalW = n * boxW + (n - 1) * gap;
    const startX = Math.floor((width - totalW) / 2);
    const ay = 34;

    for (let i = 0; i < n; i += 1) {
      const x = startX + i * (boxW + gap);
      const val = arr[i];
      const isEmpty = val === '' || val == null;
      const isAct = i === activeArr;
      layer.appendChild(
        el('rect', {
          x,
          y: ay,
          width: boxW,
          height: 36,
          rx: 6,
          fill: isAct ? 'var(--accent-soft)' : isEmpty ? 'none' : 'var(--paper)',
          stroke: isAct ? 'var(--accent)' : isEmpty ? 'var(--muted)' : 'var(--line)',
          'stroke-width': isAct ? 2.2 : 1.5,
          'stroke-dasharray': isEmpty ? '4 3' : null,
        })
      );
      layer.appendChild(
        el(
          'text',
          {
            x: x + boxW / 2,
            y: ay + 24,
            'text-anchor': 'middle',
            'font-size': 15,
            'font-weight': 900,
            fill: isEmpty ? 'var(--muted)' : 'var(--ink)',
          },
          isEmpty ? '空' : String(val)
        )
      );
      layer.appendChild(
        el(
          'text',
          {
            x: x + boxW / 2,
            y: ay + 50,
            'text-anchor': 'middle',
            'font-size': 11,
            fill: 'var(--muted)',
          },
          `a[${i + 1}]`
        )
      );
    }

    if (moved) {
      const [fromIdx, toIdx] = moved;
      const x1 = startX + fromIdx * (boxW + gap) + boxW / 2;
      const x2 = startX + toIdx * (boxW + gap) + boxW / 2;
      layer.appendChild(
        el('path', {
          d: `M ${x1} ${ay - 2} Q ${(x1 + x2) / 2} ${ay - 16} ${x2} ${ay - 2}`,
          fill: 'none',
          stroke: 'var(--accent)',
          'stroke-width': 2,
          'marker-end': 'url(#fe-cells-arrow-accent)',
        })
      );
    }

    // Divider
    layer.appendChild(
      el('line', { x1: 14, y1: 102, x2: width - 14, y2: 102, stroke: 'var(--line)', 'stroke-width': 1 })
    );

    // Bottom section: Linked list
    layer.appendChild(
      el('text', { x: 14, y: 120, 'font-size': 12, 'font-weight': 900, fill: 'var(--teal)' }, '連結リスト（矢印の付け替えだけ）')
    );

    const ln = listNodes.length;
    const nodeW = Math.min(44, Math.floor((332 - 14 * Math.max(0, ln - 1)) / Math.max(1, ln)));
    const lGap = 14;
    const lTotalW = ln * nodeW + Math.max(0, ln - 1) * lGap;
    const lStartX = Math.floor((width - lTotalW) / 2);
    const ly = 132;

    for (let i = 0; i < ln; i += 1) {
      const x = lStartX + i * (nodeW + lGap);
      const val = listNodes[i];
      const isNew = val === 'X';
      const isRelink = i === relinkIdx;
      layer.appendChild(
        el('rect', {
          x,
          y: ly,
          width: nodeW,
          height: 30,
          rx: 6,
          fill: isNew ? 'var(--teal-soft)' : 'var(--paper)',
          stroke: isNew || isRelink ? 'var(--teal)' : 'var(--navy)',
          'stroke-width': isNew || isRelink ? 2.2 : 1.5,
        })
      );
      layer.appendChild(
        el(
          'text',
          {
            x: x + nodeW / 2,
            y: ly + 20,
            'text-anchor': 'middle',
            'font-size': 14,
            'font-weight': 900,
            fill: 'var(--ink)',
          },
          String(val)
        )
      );
      if (i < ln - 1) {
        const highlightEdge = i === relinkIdx;
        layer.appendChild(
          el('line', {
            x1: x + nodeW,
            y1: ly + 15,
            x2: x + nodeW + lGap - 2,
            y2: ly + 15,
            stroke: highlightEdge ? 'var(--accent)' : 'var(--navy)',
            'stroke-width': highlightEdge ? 2.5 : 1.6,
            'marker-end': highlightEdge ? 'url(#fe-cells-arrow-accent)' : 'url(#fe-cells-arrow)',
          })
        );
      }
    }

    if (floating) {
      const fx = Math.floor(width / 2 - 24);
      const fy = 178;
      layer.appendChild(
        el('rect', {
          x: fx,
          y: fy,
          width: 48,
          height: 28,
          rx: 6,
          fill: 'var(--gold-soft)',
          stroke: 'var(--gold)',
          'stroke-width': 2,
          'stroke-dasharray': '4 2',
        })
      );
      layer.appendChild(
        el(
          'text',
          {
            x: fx + 24,
            y: fy + 19,
            'text-anchor': 'middle',
            'font-size': 13,
            'font-weight': 900,
            fill: 'var(--ink)',
          },
          String(floating)
        )
      );
    }

    if (removedListVal) {
      layer.appendChild(
        el(
          'text',
          {
            x: width / 2,
            y: 196,
            'text-anchor': 'middle',
            'font-size': 12,
            'font-weight': 700,
            fill: 'var(--muted)',
          },
          `外した節点：${removedListVal}`
        )
      );
    }
  }

  function render(step) {
    layer.innerHTML = '';
    const state = step?.state || {};
    const marks = step?.marks || {};
    if (state.kind === '2d') {
      render2D(state, marks, step.agg);
    } else if (state.kind === 'dual') {
      renderDual(state, marks);
    } else {
      render1D(state, marks, step.agg);
    }
    svg.setAttribute('aria-label', step?.say || '配列の走査表示');
  }

  return { render };
}
