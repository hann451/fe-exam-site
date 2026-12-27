/**
 * Reusable SVG tree & recursion renderer (recursion-tree).
 * ViewBox width 360; binary tree depth layout (y = 30 + 50*(d-1)),
 * vertical chain for factorial, level bands for complete binary tree,
 * call-stack chips (<=5 + overflow badge), and output strip.
 */
const SVG_NS = 'http://www.w3.org/2000/svg';
const CIRCLED = ['⓪', '①', '②', '③', '④', '⑤', '⑥', '⑦', '⑧', '⑨', '⑩', '⑪', '⑫', '⑬', '⑭', '⑮'];

function el(tag, attrs = {}, text = null) {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v != null) node.setAttribute(k, String(v));
  }
  if (text != null) node.textContent = String(text);
  return node;
}

export function createTreeRenderer(container) {
  const width = 360;
  const svg = el('svg', {
    viewBox: `0 0 ${width} 260`,
    role: 'img',
    'aria-label': '再帰と木の走査表示',
  });

  const defs = el('defs');
  const arrow = el('marker', {
    id: 'fe-tree-arrow',
    markerWidth: 7,
    markerHeight: 7,
    refX: 6,
    refY: 3.5,
    orient: 'auto',
  });
  arrow.appendChild(el('path', { d: 'M0,0 L7,3.5 L0,7 Z', fill: 'var(--teal)' }));
  defs.appendChild(arrow);
  svg.appendChild(defs);

  const layer = el('g');
  svg.appendChild(layer);
  container.innerHTML = '';
  container.appendChild(svg);

  function renderCallStackAndOutput(callStack, output, startY) {
    // Call stack strip
    layer.appendChild(
      el('text', { x: 12, y: startY + 14, 'font-size': 11.5, 'font-weight': 900, fill: 'var(--muted)' }, '呼び出しスタック：')
    );

    const chips = Array.isArray(callStack) ? callStack : [];
    const maxChips = 4;
    const shown = chips.length > maxChips ? chips.slice(0, maxChips - 1) : chips;
    const extra = chips.length > maxChips ? chips.length - shown.length : 0;

    let cx = 12;
    const cy = startY + 20;
    if (chips.length === 0) {
      layer.appendChild(
        el('text', { x: 120, y: startY + 14, 'font-size': 12, fill: 'var(--muted)' }, '（空）')
      );
    } else {
      shown.forEach((label, idx) => {
        const w = Math.min(80, Math.max(46, label.length * 9 + 14));
        const isTop = extra === 0 && idx === shown.length - 1;
        layer.appendChild(
          el('rect', {
            x: cx,
            y: cy,
            width: w,
            height: 24,
            rx: 6,
            fill: isTop ? 'var(--accent-soft)' : 'var(--bg)',
            stroke: isTop ? 'var(--accent)' : 'var(--line)',
            'stroke-width': isTop ? 2 : 1.3,
          })
        );
        layer.appendChild(
          el(
            'text',
            { x: cx + w / 2, y: cy + 16, 'text-anchor': 'middle', 'font-size': 11.5, 'font-weight': 700, fill: 'var(--ink)' },
            label
          )
        );
        cx += w + 5;
      });
      if (extra > 0) {
        layer.appendChild(
          el('rect', { x: cx, y: cy, width: 52, height: 24, rx: 6, fill: 'var(--gold-soft)', stroke: 'var(--gold)', 'stroke-width': 1.4 })
        );
        layer.appendChild(
          el('text', { x: cx + 26, y: cy + 16, 'text-anchor': 'middle', 'font-size': 11.5, 'font-weight': 900, fill: 'var(--ink)' }, `…＋${extra}`)
        );
      }
    }

    // Output strip
    const outY = startY + 60;
    layer.appendChild(
      el('rect', {
        x: 12,
        y: outY - 16,
        width: width - 24,
        height: 26,
        rx: 7,
        fill: 'var(--teal-soft)',
        stroke: 'var(--teal)',
        'stroke-width': 1.4,
      })
    );
    layer.appendChild(
      el(
        'text',
        { x: 22, y: outY + 1, 'font-family': 'IBM Plex Mono, monospace', 'font-size': 12.5, 'font-weight': 900, fill: 'var(--ink)' },
        `出力：${output.length > 0 ? output.join(' ') : '（まだ無し）'}`
      )
    );
  }

  function renderChain(state, marks) {
    const chain = state.chain || []; // [{id, label, retVal?, state: 'active'|'waiting'|'returned'}]
    const n = chain.length;
    const rowH = 38;
    const topY = 18;
    const treeH = Math.max(120, n * rowH + 26);
    const totalH = treeH + 84;
    svg.setAttribute('viewBox', `0 0 ${width} ${totalH}`);

    const boxW = 150;
    const boxX = 48;
    for (let i = 0; i < n; i += 1) {
      const item = chain[i];
      const y = topY + i * rowH;
      const isCur = marks.current === item.id;
      const isRet = item.retVal !== undefined && item.retVal !== null;
      const fill = isCur ? 'var(--accent-soft)' : isRet ? 'var(--teal-soft)' : 'var(--paper)';
      const stroke = isCur ? 'var(--ink)' : isRet ? 'var(--teal)' : 'var(--navy)';
      const sw = isCur ? 2.5 : 1.5;

      if (i > 0) {
        layer.appendChild(
          el('line', {
            x1: boxX + boxW / 2,
            y1: y - rowH + 28,
            x2: boxX + boxW / 2,
            y2: y,
            stroke: 'var(--line)',
            'stroke-width': 2,
          })
        );
      }

      layer.appendChild(
        el('rect', {
          x: boxX,
          y,
          width: boxW,
          height: 28,
          rx: 7,
          fill,
          stroke,
          'stroke-width': sw,
          'stroke-dasharray': item.onStack && !isCur ? '4 2' : null,
        })
      );
      layer.appendChild(
        el(
          'text',
          { x: boxX + boxW / 2, y: y + 19, 'text-anchor': 'middle', 'font-size': 13.5, 'font-weight': 900, fill: 'var(--ink)' },
          `${isCur ? '▶ ' : ''}${item.label}`
        )
      );

      if (isRet) {
        layer.appendChild(
          el(
            'text',
            { x: boxX + boxW + 12, y: y + 19, 'font-size': 13, 'font-weight': 900, fill: 'var(--teal)' },
            `← 戻り値 ${item.retVal}`
          )
        );
      }
    }

    renderCallStackAndOutput(state.callStack || [], state.output || [], treeH + 2);
  }

  function renderBinaryTree(state, marks) {
    const nodes = state.nodes || {};
    const root = state.root;
    const visited = marks.visited || {};
    const onStack = new Set(marks.onStack || []);
    const activeLevel = typeof marks.level === 'number' ? marks.level : -1;

    // Assign (depth, slot) via BFS/DFS
    const coords = {};
    let maxDepth = 1;
    function walk(id, d, slot) {
      if (!id || !nodes[id]) return;
      if (d > maxDepth) maxDepth = d;
      coords[id] = { d, slot };
      const node = nodes[id];
      if (node.left) walk(node.left, d + 1, slot * 2);
      if (node.right) walk(node.right, d + 1, slot * 2 + 1);
    }
    walk(root, 1, 0);

    const hasBottom = !state.hideCallStack;
    const treeH = maxDepth * 50 + 24;
    const totalH = hasBottom ? maxDepth * 50 + 110 : treeH + 16;
    svg.setAttribute('viewBox', `0 0 ${width} ${totalH}`);

    const r = maxDepth >= 4 ? 14 : 16;
    const pos = {};
    for (const [id, c] of Object.entries(coords)) {
      const slotsInRow = 1 << (c.d - 1);
      const cellW = width / slotsInRow;
      pos[id] = {
        x: Math.round(cellW * (c.slot + 0.5)),
        y: 30 + 50 * (c.d - 1),
        d: c.d,
      };
    }

    // Level highlight bands (for levels mode)
    if (activeLevel >= 1) {
      for (let lv = 1; lv <= maxDepth; lv += 1) {
        const ly = 30 + 50 * (lv - 1);
        const isLit = lv <= activeLevel;
        const isCurrentLv = lv === activeLevel;
        if (isLit) {
          layer.appendChild(
            el('rect', {
              x: 8,
              y: ly - 21,
              width: width - 16,
              height: 42,
              rx: 8,
              fill: isCurrentLv ? 'var(--accent-soft)' : 'var(--teal-soft)',
              stroke: isCurrentLv ? 'var(--accent)' : 'var(--teal)',
              'stroke-width': isCurrentLv ? 2 : 1,
              opacity: isCurrentLv ? 0.9 : 0.45,
            })
          );
        }
        const countAtLv = 1 << (lv - 1);
        layer.appendChild(
          el(
            'text',
            {
              x: width - 14,
              y: ly - 9,
              'text-anchor': 'end',
              'font-size': 11,
              'font-weight': 900,
              fill: isLit ? 'var(--ink)' : 'var(--muted)',
            },
            `深さ${lv}：${countAtLv}個`
          )
        );
      }
    }

    // Edges
    for (const [id, node] of Object.entries(nodes)) {
      const p = pos[id];
      if (!p) continue;
      for (const childId of [node.left, node.right]) {
        const cp = childId ? pos[childId] : null;
        if (!cp) continue;
        const dimmed = activeLevel >= 1 && cp.d > activeLevel;
        layer.appendChild(
          el('line', {
            x1: p.x,
            y1: p.y + r,
            x2: cp.x,
            y2: cp.y - r,
            stroke: dimmed ? 'var(--line)' : 'var(--navy)',
            'stroke-width': 1.6,
            opacity: dimmed ? 0.35 : 0.85,
          })
        );
      }
    }

    // Nodes
    for (const [id, node] of Object.entries(nodes)) {
      const p = pos[id];
      if (!p) continue;
      const isCur = marks.current === id;
      const visOrder = visited[id];
      const isOnStack = onStack.has(id);
      const dimmed = activeLevel >= 1 && p.d > activeLevel;

      const g = el('g', { opacity: dimmed ? 0.3 : 1 });

      if (isOnStack) {
        g.appendChild(
          el('circle', {
            cx: p.x,
            cy: p.y,
            r: r + 4,
            fill: 'none',
            stroke: 'var(--accent)',
            'stroke-width': 1.5,
            'stroke-dasharray': '3 2',
          })
        );
      }

      let fill = 'var(--paper)';
      let stroke = 'var(--navy)';
      let sw = 1.8;
      if (isCur) {
        fill = 'var(--accent-soft)';
        stroke = 'var(--ink)';
        sw = 2.6;
      } else if (visOrder != null) {
        fill = 'var(--teal-soft)';
        stroke = 'var(--teal)';
        sw = 2;
      } else if (activeLevel >= 1 && p.d <= activeLevel) {
        fill = p.d === activeLevel ? 'var(--accent-soft)' : 'var(--teal-soft)';
        stroke = p.d === activeLevel ? 'var(--accent)' : 'var(--teal)';
      }

      g.appendChild(
        el('circle', {
          cx: p.x,
          cy: p.y,
          r,
          fill,
          stroke,
          'stroke-width': sw,
        })
      );

      g.appendChild(
        el(
          'text',
          {
            x: p.x,
            y: p.y + 5,
            'text-anchor': 'middle',
            'font-size': 13,
            'font-weight': 900,
            fill: 'var(--ink)',
          },
          String(node.label ?? id)
        )
      );

      if (isCur) {
        g.appendChild(
          el(
            'text',
            { x: p.x - r - 3, y: p.y + 4, 'text-anchor': 'end', 'font-size': 11, 'font-weight': 900, fill: 'var(--accent)' },
            '▶'
          )
        );
      }

      if (visOrder != null) {
        const badge = CIRCLED[visOrder] || String(visOrder);
        g.appendChild(
          el(
            'text',
            { x: p.x + r + 2, y: p.y - r + 10, 'font-size': 12, 'font-weight': 900, fill: 'var(--teal)' },
            badge
          )
        );
      }

      layer.appendChild(g);
    }

    if (hasBottom) {
      renderCallStackAndOutput(state.callStack || [], state.output || [], treeH + 4);
    }
  }

  function render(step) {
    layer.innerHTML = '';
    const state = step?.state || {};
    const marks = step?.marks || {};
    if (Array.isArray(state.chain)) {
      renderChain(state, marks);
    } else {
      renderBinaryTree(state, marks);
    }
    svg.setAttribute('aria-label', step?.say || '再帰と木の走査');
  }

  return { render };
}
