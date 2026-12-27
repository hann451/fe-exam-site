/**
 * Reusable SVG containers renderer for stack-queue-list & ds-basics (RPN mode).
 * Supports stack, queue (ring buffer), linked list, and RPN stack+tokens+calc view.
 * ViewBox width fixed to 360; all text >= 11px; non-color cues paired with colors.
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

export function createContainersRenderer(container) {
  const width = 360;
  const svg = el('svg', {
    viewBox: `0 0 ${width} 240`,
    role: 'img',
    'aria-label': 'データ構造の操作表示',
  });

  const defs = el('defs');
  const arrowNavy = el('marker', {
    id: 'fe-cnt-arrow',
    markerWidth: 7,
    markerHeight: 7,
    refX: 6,
    refY: 3.5,
    orient: 'auto',
  });
  arrowNavy.appendChild(el('path', { d: 'M0,0 L7,3.5 L0,7 Z', fill: 'var(--navy)' }));
  defs.appendChild(arrowNavy);

  const arrowAccent = el('marker', {
    id: 'fe-cnt-arrow-accent',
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

  function renderStack(state, marks) {
    svg.setAttribute('viewBox', `0 0 ${width} 240`);
    const slots = state.slots || [];
    const top = state.top || 0;
    const cap = state.cap || 6;
    const out = state.out || [];

    const tubeX = 52;
    const tubeW = 112;
    const slotH = 30;
    const tubeBottom = 218;
    const tubeTop = tubeBottom - cap * slotH;

    // Cylinder U-walls
    layer.appendChild(
      el('path', {
        d: `M ${tubeX - 4} ${tubeTop} L ${tubeX - 4} ${tubeBottom + 4} L ${tubeX + tubeW + 4} ${tubeBottom + 4} L ${tubeX + tubeW + 4} ${tubeTop}`,
        fill: 'none',
        stroke: 'var(--navy)',
        'stroke-width': 2.5,
      })
    );

    layer.appendChild(
      el(
        'text',
        { x: tubeX + tubeW / 2, y: tubeTop - 12, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 900, fill: 'var(--navy)' },
        'スタック（LIFO）'
      )
    );

    // Draw slots bottom-up
    for (let i = 0; i < cap; i += 1) {
      const sy = tubeBottom - (i + 1) * slotH;
      const val = i < slots.length ? slots[i] : null;
      const isTop = i === top - 1;
      const isPush = marks.pushing && isTop;
      const isPop = marks.popping && i === top;

      if (val != null) {
        layer.appendChild(
          el('rect', {
            x: tubeX,
            y: sy + 2,
            width: tubeW,
            height: slotH - 4,
            rx: 6,
            fill: isPush ? 'var(--accent-soft)' : isTop ? 'var(--teal-soft)' : 'var(--paper)',
            stroke: isPush ? 'var(--accent)' : isTop ? 'var(--teal)' : 'var(--line)',
            'stroke-width': isPush || isTop ? 2 : 1.4,
            'stroke-dasharray': isPush ? '4 2' : null,
          })
        );
        layer.appendChild(
          el(
            'text',
            {
              x: tubeX + tubeW / 2,
              y: sy + 20,
              'text-anchor': 'middle',
              'font-size': 15,
              'font-weight': 900,
              fill: 'var(--ink)',
            },
            String(val)
          )
        );
      } else {
        layer.appendChild(
          el('rect', {
            x: tubeX,
            y: sy + 2,
            width: tubeW,
            height: slotH - 4,
            rx: 5,
            fill: 'none',
            stroke: 'var(--line)',
            'stroke-width': 1,
            'stroke-dasharray': '3 3',
          })
        );
      }

      if (isPush) {
        layer.appendChild(
          el(
            'text',
            { x: tubeX + tubeW - 6, y: sy + 18, 'text-anchor': 'end', 'font-size': 11, 'font-weight': 900, fill: 'var(--accent)' },
            '↓push'
          )
        );
      }

      if (isPop && marks.poppedVal != null) {
        layer.appendChild(
          el('rect', {
            x: tubeX + 8,
            y: Math.max(8, sy - 8),
            width: tubeW - 16,
            height: slotH - 4,
            rx: 6,
            fill: 'var(--gold-soft)',
            stroke: 'var(--gold)',
            'stroke-width': 2,
          })
        );
        layer.appendChild(
          el(
            'text',
            {
              x: tubeX + tubeW / 2,
              y: Math.max(25, sy + 10),
              'text-anchor': 'middle',
              'font-size': 13,
              'font-weight': 900,
              fill: 'var(--ink)',
            },
            `↑pop ${marks.poppedVal}`
          )
        );
      }
    }

    // top ▶ pointer on left
    const topY = top > 0 ? tubeBottom - top * slotH + 19 : tubeBottom + 4;
    layer.appendChild(
      el(
        'text',
        { x: tubeX - 8, y: topY, 'text-anchor': 'end', 'font-size': 12, 'font-weight': 900, fill: 'var(--accent)' },
        top > 0 ? 'top ▶' : '空 ▶'
      )
    );

    // Output tray on right
    const trayX = 184;
    const trayW = 164;
    layer.appendChild(
      el('rect', {
        x: trayX,
        y: 44,
        width: trayW,
        height: 112,
        rx: 10,
        fill: 'var(--bg)',
        stroke: 'var(--line)',
        'stroke-width': 1.5,
      })
    );
    layer.appendChild(
      el(
        'text',
        { x: trayX + 10, y: 64, 'font-size': 12, 'font-weight': 900, fill: 'var(--muted)' },
        '取り出した値（pop順）'
      )
    );

    const shownOut = out.slice(0, 6);
    if (shownOut.length === 0) {
      layer.appendChild(
        el('text', { x: trayX + 10, y: 94, 'font-size': 13, fill: 'var(--muted)' }, '（まだ無し）')
      );
    } else {
      shownOut.forEach((v, idx) => {
        const col = idx % 3;
        const row = Math.floor(idx / 3);
        const bx = trayX + 10 + col * 48;
        const by = 76 + row * 34;
        const isLatest = idx === out.length - 1;
        layer.appendChild(
          el('rect', {
            x: bx,
            y: by,
            width: 42,
            height: 28,
            rx: 6,
            fill: isLatest ? 'var(--found-soft)' : 'var(--paper)',
            stroke: isLatest ? 'var(--found)' : 'var(--line)',
            'stroke-width': isLatest ? 2 : 1.4,
          })
        );
        layer.appendChild(
          el(
            'text',
            { x: bx + 21, y: by + 19, 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 900, fill: 'var(--ink)' },
            String(v)
          )
        );
      });
      if (out.length > 6) {
        layer.appendChild(
          el('text', { x: trayX + trayW - 10, y: 148, 'text-anchor': 'end', 'font-size': 12, fill: 'var(--muted)' }, '…')
        );
      }
    }

    if (marks.underflow || marks.overflow) {
      layer.appendChild(
        el('rect', {
          x: trayX,
          y: 168,
          width: trayW,
          height: 36,
          rx: 8,
          fill: 'var(--gold-soft)',
          stroke: 'var(--gold)',
          'stroke-width': 2,
        })
      );
      layer.appendChild(
        el(
          'text',
          { x: trayX + trayW / 2, y: 191, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 900, fill: 'var(--ink)' },
          marks.underflow ? '⚠ 空で pop 不可' : '⚠ 満杯で push 不可'
        )
      );
    }
  }

  function renderQueue(state, marks) {
    svg.setAttribute('viewBox', `0 0 ${width} 170`);
    const cap = state.cap || 6;
    const slots = state.slots || Array(cap).fill(null);
    const head = state.head || 1; // 1-based
    const tail = state.tail || 1; // 1-based
    const out = state.out || [];

    const boxW = 50;
    const gap = 6;
    const totalW = cap * boxW + (cap - 1) * gap;
    const startX = Math.floor((width - totalW) / 2);
    const boxY = 44;
    const boxH = 42;

    for (let i = 0; i < cap; i += 1) {
      const idx1 = i + 1;
      const x = startX + i * (boxW + gap);
      const cx = x + boxW / 2;
      const val = slots[i];
      const isEnq = marks.enq === idx1;
      const isDeq = marks.deq === idx1;

      layer.appendChild(
        el(
          'text',
          { x: cx, y: boxY - 16, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 700, fill: 'var(--muted)' },
          `q[${idx1}]`
        )
      );

      layer.appendChild(
        el('rect', {
          x,
          y: boxY,
          width: boxW,
          height: boxH,
          rx: 7,
          fill: isEnq ? 'var(--accent-soft)' : isDeq ? 'var(--found-soft)' : val != null ? 'var(--teal-soft)' : 'var(--paper)',
          stroke: isEnq ? 'var(--accent)' : isDeq ? 'var(--found)' : val != null ? 'var(--teal)' : 'var(--line)',
          'stroke-width': isEnq || isDeq ? 2.4 : 1.5,
          'stroke-dasharray': val == null ? '4 3' : null,
        })
      );

      layer.appendChild(
        el(
          'text',
          {
            x: cx,
            y: boxY + 27,
            'text-anchor': 'middle',
            'font-size': 16,
            'font-weight': 900,
            fill: val != null ? 'var(--ink)' : 'var(--muted)',
          },
          val != null ? String(val) : '—'
        )
      );

      if (idx1 === head) {
        layer.appendChild(
          el(
            'text',
            { x: cx, y: boxY - 3, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 900, fill: 'var(--navy)' },
            '▼head'
          )
        );
      }
      if (idx1 === tail) {
        layer.appendChild(
          el(
            'text',
            { x: cx, y: boxY + boxH + 14, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 900, fill: 'var(--accent)' },
            '▲tail'
          )
        );
      }
    }

    // Wrap-around ring arrow underneath
    const rx = startX + totalW - boxW / 2;
    const lx = startX + boxW / 2;
    const wy = boxY + boxH + 28;
    const isWrap = Boolean(marks.wrap);
    layer.appendChild(
      el('path', {
        d: `M ${rx} ${boxY + boxH + 4} L ${rx} ${wy} L ${lx} ${wy} L ${lx} ${boxY + boxH + 18}`,
        fill: 'none',
        stroke: isWrap ? 'var(--accent)' : 'var(--line)',
        'stroke-width': isWrap ? 2.8 : 1.5,
        'stroke-dasharray': isWrap ? null : '4 3',
        'marker-end': isWrap ? 'url(#fe-cnt-arrow-accent)' : 'url(#fe-cnt-arrow)',
      })
    );
    layer.appendChild(
      el(
        'text',
        {
          x: width / 2,
          y: wy + 15,
          'text-anchor': 'middle',
          'font-size': 11.5,
          'font-weight': isWrap ? 900 : 700,
          fill: isWrap ? 'var(--accent)' : 'var(--muted)',
        },
        'q[6] の次は q[1]（環状）'
      )
    );

    // Output strip
    if (out.length > 0) {
      layer.appendChild(
        el(
          'text',
          { x: 14, y: 158, 'font-size': 12.5, 'font-weight': 900, fill: 'var(--teal)' },
          `取り出した順：${out.join(' → ')}`
        )
      );
    }

    if (marks.underflow || marks.overflow) {
      layer.appendChild(
        el(
          'text',
          { x: width - 14, y: 158, 'text-anchor': 'end', 'font-size': 12, 'font-weight': 900, fill: 'var(--gold)' },
          marks.underflow ? '⚠ 空で deq 不可' : '⚠ 満杯で enq 不可'
        )
      );
    }
  }

  function renderList(state, marks) {
    svg.setAttribute('viewBox', `0 0 ${width} 190`);
    const nodes = state.nodes || {};
    const order = state.order || [];
    const floating = state.floating || null;
    const lostSet = new Set(state.lost || []);
    const changing = marks.changing || null; // {from, to}
    const ptr = marks.ptr || {};

    const nodeW = 68;
    const nodeH = 34;
    const gapX = 18;
    const row1Y = 36;
    const row2Y = 114;

    const pos = {};
    const perRow = 4;
    order.forEach((id, idx) => {
      const row = Math.floor(idx / perRow);
      const col = idx % perRow;
      const rowCount = Math.min(perRow, order.length - row * perRow);
      const totalW = rowCount * nodeW + Math.max(0, rowCount - 1) * gapX;
      const startX = Math.floor((width - totalW) / 2);
      pos[id] = {
        x: startX + col * (nodeW + gapX),
        y: row === 0 ? row1Y : row2Y,
      };
    });

    if (floating && !pos[floating]) {
      pos[floating] = { x: Math.floor(width / 2 - nodeW / 2), y: 120 };
    }

    // Draw nodes
    for (const [id, p] of Object.entries(pos)) {
      const isLost = lostSet.has(id);
      const isFloat = id === floating;
      const g = el('g', { opacity: isLost ? 0.45 : 1 });

      g.appendChild(
        el('rect', {
          x: p.x,
          y: p.y,
          width: nodeW,
          height: nodeH,
          rx: 7,
          fill: isLost ? 'var(--bg)' : isFloat ? 'var(--gold-soft)' : 'var(--paper)',
          stroke: isLost ? 'var(--bar-muted)' : isFloat ? 'var(--gold)' : 'var(--navy)',
          'stroke-width': isFloat ? 2.2 : 1.6,
          'stroke-dasharray': isLost ? '4 3' : null,
        })
      );
      // Divider between value & next
      g.appendChild(
        el('line', {
          x1: p.x + 38,
          y1: p.y,
          x2: p.x + 38,
          y2: p.y + nodeH,
          stroke: 'var(--line)',
          'stroke-width': 1.2,
        })
      );
      g.appendChild(
        el(
          'text',
          { x: p.x + 19, y: p.y + 23, 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 900, fill: 'var(--ink)' },
          id
        )
      );
      const nextId = nodes[id]?.next || null;
      g.appendChild(
        el(
          'text',
          { x: p.x + 53, y: p.y + 22, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 700, fill: 'var(--muted)' },
          nextId ? '●' : '終'
        )
      );

      if (isLost) {
        g.appendChild(
          el(
            'text',
            { x: p.x + nodeW / 2, y: p.y + nodeH + 14, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 900, fill: 'var(--gold)' },
            '×たどれない'
          )
        );
      }

      if (id === state.head) {
        g.appendChild(
          el(
            'text',
            { x: p.x + 19, y: p.y - 8, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 900, fill: 'var(--teal)' },
            'head'
          )
        );
      }

      layer.appendChild(g);
    }

    // Pointer labels (▼p, ▼c)
    for (const [label, targetId] of Object.entries(ptr)) {
      const p = pos[targetId];
      if (!p) continue;
      layer.appendChild(
        el(
          'text',
          { x: p.x + nodeW / 2, y: p.y - 8, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 900, fill: 'var(--accent)' },
          `▼${label}`
        )
      );
    }

    // Draw edges
    for (const [id, info] of Object.entries(nodes)) {
      const fromP = pos[id];
      const toId = info?.next;
      const toP = toId ? pos[toId] : null;
      if (!fromP || !toP) continue;
      const isChanging = changing && changing.from === id && changing.to === toId;
      const stroke = isChanging ? 'var(--accent)' : 'var(--navy)';
      const sw = isChanging ? 2.8 : 1.6;
      const marker = isChanging ? 'url(#fe-cnt-arrow-accent)' : 'url(#fe-cnt-arrow)';

      if (Math.abs(fromP.y - toP.y) < 10 && toP.x > fromP.x) {
        const y = fromP.y + nodeH / 2;
        if (toP.x - (fromP.x + nodeW) > gapX + 4) {
          // Skip edge arcs over intermediate node
          const midX = (fromP.x + nodeW + toP.x) / 2;
          layer.appendChild(
            el('path', {
              d: `M ${fromP.x + nodeW - 8} ${fromP.y} Q ${midX} ${fromP.y - 26} ${toP.x + 8} ${toP.y}`,
              fill: 'none',
              stroke,
              'stroke-width': sw,
              'marker-end': marker,
            })
          );
        } else {
          layer.appendChild(
            el('line', {
              x1: fromP.x + nodeW,
              y1: y,
              x2: toP.x - 2,
              y2: y,
              stroke,
              'stroke-width': sw,
              'marker-end': marker,
            })
          );
        }
      } else {
        // Curved edge between rows or floating node
        const x1 = fromP.x + nodeW - 12;
        const y1 = fromP.y + (toP.y > fromP.y ? nodeH : 0);
        const x2 = toP.x + 14;
        const y2 = toP.y + (toP.y > fromP.y ? 0 : nodeH);
        const mx = (x1 + x2) / 2;
        const my = (y1 + y2) / 2;
        layer.appendChild(
          el('path', {
            d: `M ${x1} ${y1} Q ${mx} ${my} ${x2} ${y2}`,
            fill: 'none',
            stroke,
            'stroke-width': sw,
            'marker-end': marker,
          })
        );
      }
      if (isChanging) {
        layer.appendChild(
          el(
            'text',
            { x: width / 2, y: 178, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 900, fill: 'var(--accent)' },
            `付け替え：${id}.next → ${toId}`
          )
        );
      }
    }
  }

  function renderRpn(state) {
    svg.setAttribute('viewBox', `0 0 ${width} 240`);
    const tokens = state.tokens || [];
    const cur = typeof state.cur === 'number' ? state.cur : -1;
    const stack = state.stack || [];
    const calc = state.calc || null; // { left, right, op, res }

    // Token strip at top (window of 9 if > 11)
    let startIdx = 0;
    let endIdx = tokens.length;
    let prefixEllipsis = false;
    let suffixEllipsis = false;
    if (tokens.length > 11) {
      const center = Math.max(0, cur);
      startIdx = Math.max(0, Math.min(tokens.length - 9, center - 4));
      endIdx = startIdx + 9;
      prefixEllipsis = startIdx > 0;
      suffixEllipsis = endIdx < tokens.length;
    }

    const slice = tokens.slice(startIdx, endIdx);
    const tokW = 24;
    const tokGap = 4;
    const totalW = slice.length * tokW + Math.max(0, slice.length - 1) * tokGap;
    const startX = Math.floor((width - totalW) / 2);
    const ty = 22;

    if (prefixEllipsis) {
      layer.appendChild(
        el('text', { x: startX - 10, y: ty + 20, 'text-anchor': 'end', 'font-size': 13, fill: 'var(--muted)' }, '…')
      );
    }
    slice.forEach((tok, idx) => {
      const realIdx = startIdx + idx;
      const x = startX + idx * (tokW + tokGap);
      const isCur = realIdx === cur;
      const isDone = realIdx < cur;
      layer.appendChild(
        el('rect', {
          x,
          y: ty,
          width: tokW,
          height: 28,
          rx: 5,
          fill: isCur ? 'var(--accent-soft)' : isDone ? 'var(--teal-soft)' : 'var(--paper)',
          stroke: isCur ? 'var(--accent)' : isDone ? 'var(--teal)' : 'var(--line)',
          'stroke-width': isCur ? 2.2 : 1.3,
        })
      );
      layer.appendChild(
        el(
          'text',
          { x: x + tokW / 2, y: ty + 19, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 900, fill: 'var(--ink)' },
          String(tok)
        )
      );
      if (isCur) {
        layer.appendChild(
          el(
            'text',
            { x: x + tokW / 2, y: ty - 5, 'text-anchor': 'middle', 'font-size': 11.5, 'font-weight': 900, fill: 'var(--accent)' },
            '▼'
          )
        );
      }
    });
    if (suffixEllipsis) {
      layer.appendChild(
        el('text', { x: startX + totalW + 6, y: ty + 20, 'font-size': 13, fill: 'var(--muted)' }, '…')
      );
    }

    // Bottom-left stack (120w)
    const sx = 20;
    const sw = 112;
    const slotH = 26;
    const cap = 5;
    const bottomY = 224;
    const topY = bottomY - cap * slotH;

    layer.appendChild(
      el('path', {
        d: `M ${sx - 3} ${topY} L ${sx - 3} ${bottomY + 3} L ${sx + sw + 3} ${bottomY + 3} L ${sx + sw + 3} ${topY}`,
        fill: 'none',
        stroke: 'var(--navy)',
        'stroke-width': 2.2,
      })
    );
    layer.appendChild(
      el('text', { x: sx + sw / 2, y: topY - 8, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 900, fill: 'var(--navy)' }, 'スタック')
    );

    const visibleStack = stack.slice(-cap);
    for (let i = 0; i < cap; i += 1) {
      const y = bottomY - (i + 1) * slotH;
      const val = i < visibleStack.length ? visibleStack[i] : null;
      if (val != null) {
        const isTop = i === visibleStack.length - 1;
        layer.appendChild(
          el('rect', {
            x: sx,
            y: y + 2,
            width: sw,
            height: slotH - 4,
            rx: 5,
            fill: state.done ? 'var(--found-soft)' : isTop ? 'var(--teal-soft)' : 'var(--paper)',
            stroke: state.done ? 'var(--found)' : isTop ? 'var(--teal)' : 'var(--line)',
            'stroke-width': isTop ? 2 : 1.3,
          })
        );
        layer.appendChild(
          el(
            'text',
            { x: sx + sw / 2, y: y + 18, 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 900, fill: 'var(--ink)' },
            String(val)
          )
        );
      }
    }

    // Bottom-right calculation area (200w)
    const cx = 148;
    const cw = 198;
    layer.appendChild(
      el('rect', {
        x: cx,
        y: 84,
        width: cw,
        height: 140,
        rx: 10,
        fill: 'var(--bg)',
        stroke: 'var(--line)',
        'stroke-width': 1.5,
      })
    );
    layer.appendChild(
      el('text', { x: cx + 12, y: 105, 'font-size': 12, 'font-weight': 900, fill: 'var(--muted)' }, '計算の欄（右←pop、左←pop）')
    );

    if (calc) {
      const leftTxt = calc.left != null ? String(calc.left) : '—';
      const rightTxt = calc.right != null ? String(calc.right) : '—';
      const opTxt = calc.op || '';
      layer.appendChild(
        el(
          'text',
          { x: cx + 14, y: 134, 'font-size': 13, 'font-weight': 700, fill: 'var(--ink)' },
          `左（2番目にpop）：${leftTxt}`
        )
      );
      layer.appendChild(
        el(
          'text',
          { x: cx + 14, y: 158, 'font-size': 13, 'font-weight': 700, fill: 'var(--ink)' },
          `右（1番目にpop）：${rightTxt}`
        )
      );
      if (calc.res != null) {
        layer.appendChild(
          el('rect', {
            x: cx + 12,
            y: 174,
            width: cw - 24,
            height: 36,
            rx: 8,
            fill: 'var(--accent-soft)',
            stroke: 'var(--accent)',
            'stroke-width': 2,
          })
        );
        layer.appendChild(
          el(
            'text',
            { x: cx + cw / 2, y: 198, 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 900, fill: 'var(--ink)' },
            `${leftTxt} ${opTxt} ${rightTxt} = ${calc.res}`
          )
        );
      }
    } else if (state.done && stack.length === 1) {
      layer.appendChild(
        el('rect', {
          x: cx + 12,
          y: 136,
          width: cw - 24,
          height: 44,
          rx: 8,
          fill: 'var(--found-soft)',
          stroke: 'var(--found)',
          'stroke-width': 2.2,
        })
      );
      layer.appendChild(
        el(
          'text',
          { x: cx + cw / 2, y: 164, 'text-anchor': 'middle', 'font-size': 18, 'font-weight': 900, fill: 'var(--ink)' },
          `◎ 答え = ${stack[0]}`
        )
      );
    } else {
      layer.appendChild(
        el('text', { x: cx + 14, y: 146, 'font-size': 13, fill: 'var(--muted)' }, '演算子が来たら2つpop')
      );
    }
  }

  function render(step) {
    layer.innerHTML = '';
    const state = step?.state || {};
    const marks = step?.marks || {};
    if (state.kind === 'queue') {
      renderQueue(state, marks);
    } else if (state.kind === 'list') {
      renderList(state, marks);
    } else if (state.kind === 'rpn') {
      renderRpn(state, marks);
    } else {
      renderStack(state, marks);
    }
    svg.setAttribute('aria-label', step?.say || 'データ構造の操作');
  }

  return { render };
}
