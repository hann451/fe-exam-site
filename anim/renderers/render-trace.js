/**
 * Reusable SVG trace renderer for pseudo-trace & call-stack (Engine E2).
 * Renders stacked call frames (bottom = main), variable boxes with strikethrough diffs,
 * condition banner (○ 真 / × 偽), return-value arrow along right edge, and output strip.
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

export function createTraceRenderer(container) {
  const width = 360;
  const svg = el('svg', {
    viewBox: `0 0 ${width} 200`,
    role: 'img',
    'aria-label': '変数の箱と呼び出しフレームの追跡',
  });

  const defs = el('defs');
  const retArrow = el('marker', {
    id: 'fe-trace-ret-arrow',
    markerWidth: 7,
    markerHeight: 7,
    refX: 6,
    refY: 3.5,
    orient: 'auto',
  });
  retArrow.appendChild(el('path', { d: 'M0,0 L7,3.5 L0,7 Z', fill: 'var(--teal)' }));
  defs.appendChild(retArrow);
  svg.appendChild(defs);

  const layer = el('g');
  svg.appendChild(layer);
  container.innerHTML = '';
  container.appendChild(svg);

  function render(step) {
    layer.innerHTML = '';
    const state = step?.state || {};
    const frames = Array.isArray(state.frames) ? state.frames : [];
    const cond = state.cond || null;
    const output = Array.isArray(state.output) ? state.output : [];
    const ret = state.ret || null;

    const padX = 12;
    const frameW = ret ? width - padX * 2 - 46 : width - padX * 2;
    let curY = 8;

    // Condition banner above frames
    if (cond) {
      const ok = Boolean(cond.result);
      layer.appendChild(
        el('rect', {
          x: padX,
          y: curY,
          width: width - padX * 2,
          height: 30,
          rx: 8,
          fill: ok ? 'var(--teal-soft)' : 'var(--gold-soft)',
          stroke: ok ? 'var(--teal)' : 'var(--gold)',
          'stroke-width': 1.8,
        })
      );
      layer.appendChild(
        el(
          'text',
          {
            x: width / 2,
            y: curY + 20,
            'text-anchor': 'middle',
            'font-size': 12.5,
            'font-weight': 900,
            fill: 'var(--ink)',
          },
          `条件 ${cond.text} → ${ok ? '○ 真' : '× 偽'}`
        )
      );
      curY += 38;
    }

    // Display frames top-down (top of stack first, main at bottom)
    const displayFrames = frames.slice().reverse();
    const frameBoxes = [];

    for (let fi = 0; fi < displayFrames.length; fi += 1) {
      const fr = displayFrames[fi];
      const entries = Object.entries(fr.vars || {});
      const isActive = fr.active !== false;
      const changedSet = new Set(fr.changed || []);
      const highlightSet = new Set(fr.highlight || []);
      const prevVars = fr.prevVars || {};

      let fh;
      if (!isActive) {
        fh = 44;
      } else {
        const rows = Math.max(1, Math.ceil(entries.length / 3));
        fh = 26 + rows * 58 + 6;
      }

      const fy = curY;
      frameBoxes.push({ name: fr.name, x: padX, y: fy, w: frameW, h: fh, active: isActive });

      const g = el('g', { opacity: isActive ? 1 : 0.65 });
      g.appendChild(
        el('rect', {
          x: padX,
          y: fy,
          width: frameW,
          height: fh,
          rx: 10,
          fill: isActive ? 'var(--paper)' : 'var(--bg)',
          stroke: isActive ? 'var(--navy)' : 'var(--line)',
          'stroke-width': isActive ? 2 : 1.4,
          'stroke-dasharray': isActive ? null : '5 3',
        })
      );

      // Frame header
      g.appendChild(
        el(
          'text',
          {
            x: padX + 10,
            y: fy + 18,
            'font-size': 12.5,
            'font-weight': 900,
            fill: isActive ? 'var(--navy)' : 'var(--muted)',
          },
          fr.name || 'main'
        )
      );

      if (!isActive) {
        g.appendChild(
          el(
            'text',
            {
              x: padX + frameW - 10,
              y: fy + 18,
              'text-anchor': 'end',
              'font-size': 11,
              'font-weight': 700,
              fill: 'var(--muted)',
            },
            '待機中'
          )
        );
        const summary = entries.map(([k, v]) => `${k}=${v}`).join('  ');
        g.appendChild(
          el(
            'text',
            {
              x: padX + 10,
              y: fy + 36,
              'font-family': 'IBM Plex Mono, monospace',
              'font-size': 12,
              'font-weight': 700,
              fill: 'var(--ink)',
            },
            summary || '—'
          )
        );
      } else {
        const cols = 3;
        const innerGap = 8;
        const boxW = Math.min(100, Math.floor((frameW - 20 - innerGap * (cols - 1)) / cols));
        const boxH = 52;
        const startX = padX + 10;

        for (let vi = 0; vi < entries.length; vi += 1) {
          const [k, v] = entries[vi];
          const col = vi % cols;
          const row = Math.floor(vi / cols);
          const bx = startX + col * (boxW + innerGap);
          const by = fy + 26 + row * (boxH + 6);
          const valStr = String(v);
          const isUnset = valStr === '—';
          const isChanged = changedSet.has(k);
          const isHi = highlightSet.has(k);
          const prevVal = prevVars[k];

          let fill = 'var(--bg)';
          let stroke = 'var(--line)';
          let sw = 1.4;
          let dash = null;

          if (isUnset) {
            fill = 'none';
            dash = '4 3';
          } else if (isHi) {
            fill = 'var(--found-soft)';
            stroke = 'var(--found)';
            sw = 2.5;
          } else if (isChanged) {
            fill = 'var(--accent-soft)';
            stroke = 'var(--accent)';
            sw = 2.4;
          }

          g.appendChild(
            el('rect', {
              x: bx,
              y: by,
              width: boxW,
              height: boxH,
              rx: 7,
              fill,
              stroke,
              'stroke-width': sw,
              'stroke-dasharray': dash,
            })
          );

          g.appendChild(
            el(
              'text',
              {
                x: bx + 7,
                y: by + 15,
                'font-size': 12,
                'font-weight': 700,
                fill: 'var(--muted)',
              },
              k
            )
          );

          if (isChanged) {
            g.appendChild(
              el(
                'text',
                {
                  x: bx + boxW - 6,
                  y: by + 15,
                  'text-anchor': 'end',
                  'font-size': 11,
                  'font-weight': 900,
                  fill: 'var(--accent)',
                },
                '●'
              )
            );
          } else if (isHi) {
            g.appendChild(
              el(
                'text',
                {
                  x: bx + boxW - 6,
                  y: by + 15,
                  'text-anchor': 'end',
                  'font-size': 11,
                  'font-weight': 900,
                  fill: 'var(--found)',
                },
                '◎'
              )
            );
          }

          if (isUnset) {
            g.appendChild(
              el(
                'text',
                {
                  x: bx + boxW / 2,
                  y: by + 37,
                  'text-anchor': 'middle',
                  'font-size': 12,
                  'font-weight': 700,
                  fill: 'var(--muted)',
                },
                '未設定'
              )
            );
          } else if (isChanged && prevVal !== undefined && String(prevVal) !== '—' && String(prevVal) !== valStr) {
            g.appendChild(
              el(
                'text',
                {
                  x: bx + 8,
                  y: by + 39,
                  'font-size': 12.5,
                  'font-weight': 700,
                  fill: 'var(--muted)',
                  'text-decoration': 'line-through',
                },
                String(prevVal)
              )
            );
            g.appendChild(
              el(
                'text',
                {
                  x: bx + boxW - 8,
                  y: by + 40,
                  'text-anchor': 'end',
                  'font-size': 18,
                  'font-weight': 900,
                  fill: 'var(--ink)',
                },
                `→${valStr}`
              )
            );
          } else {
            g.appendChild(
              el(
                'text',
                {
                  x: bx + boxW / 2,
                  y: by + 40,
                  'text-anchor': 'middle',
                  'font-size': valStr.length > 4 ? 15 : 20,
                  'font-weight': 900,
                  fill: 'var(--ink)',
                },
                valStr
              )
            );
          }
        }
      }

      layer.appendChild(g);
      curY += fh + 8;
    }

    // Return value arrow along right edge (from top callee frame to caller frame below)
    if (ret && frameBoxes.length >= 2) {
      const fromBox = frameBoxes[0];
      const toBox = frameBoxes[1];
      const ax = fromBox.x + fromBox.w + 14;
      const y1 = fromBox.y + fromBox.h / 2;
      const y2 = toBox.y + toBox.h / 2;
      layer.appendChild(
        el('path', {
          d: `M ${fromBox.x + fromBox.w} ${y1} L ${ax} ${y1} L ${ax} ${y2} L ${toBox.x + toBox.w + 2} ${y2}`,
          fill: 'none',
          stroke: 'var(--teal)',
          'stroke-width': 2.2,
          'stroke-dasharray': '4 3',
          'marker-end': 'url(#fe-trace-ret-arrow)',
        })
      );
      layer.appendChild(
        el(
          'text',
          {
            x: ax + 4,
            y: (y1 + y2) / 2 - 4,
            'font-size': 11,
            'font-weight': 900,
            fill: 'var(--teal)',
          },
          '戻り値'
        )
      );
      layer.appendChild(
        el(
          'text',
          {
            x: ax + 4,
            y: (y1 + y2) / 2 + 12,
            'font-size': 13,
            'font-weight': 900,
            fill: 'var(--teal)',
          },
          String(ret.value)
        )
      );
    }

    // Output strip at bottom
    if (output.length > 0) {
      layer.appendChild(
        el('rect', {
          x: padX,
          y: curY,
          width: width - padX * 2,
          height: 30,
          rx: 7,
          fill: 'var(--teal-soft)',
          stroke: 'var(--teal)',
          'stroke-width': 1.5,
        })
      );
      layer.appendChild(
        el(
          'text',
          {
            x: padX + 10,
            y: curY + 20,
            'font-family': 'IBM Plex Mono, monospace',
            'font-size': 13,
            'font-weight': 900,
            fill: 'var(--ink)',
          },
          `出力：${output.join(' ')}`
        )
      );
      curY += 38;
    }

    const viewH = Math.max(170, Math.min(300, curY + 6));
    svg.setAttribute('viewBox', `0 0 ${width} ${viewH}`);
    svg.setAttribute('aria-label', step?.say || '変数の値の追跡');
  }

  return { render };
}
