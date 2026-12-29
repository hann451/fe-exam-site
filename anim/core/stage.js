/**
 * 共通「舞台」コンポーネント（7レイアウト対応）
 * row / stack / tree / net / rooms / grid / code+boxes
 * 高さ260px固定、色は3種（ふつう・注目・済み）、1ステップ600ms ease-in-out
 */

const SVG_NS = 'http://www.w3.org/2000/svg';

function svgEl(tag, attrs = {}, text = null) {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v !== undefined && v !== null) el.setAttribute(k, String(v));
  }
  if (text !== null) el.textContent = String(text);
  return el;
}

function measureTextWidth(str) {
  let w = 0;
  for (const ch of String(str)) {
    const code = ch.codePointAt(0);
    w += code <= 0x7e || (code >= 0xff61 && code <= 0xff9f) ? 0.5 : 1;
  }
  return w;
}

/**
 * Wrap text for a net box of width `w` (14px font, W5-C1).
 * Max fullwidth chars per line = floor((w - 12) / 14). Explicit `\n` always breaks.
 */
function wrapNetBoxLines(text, w) {
  const str = String(text ?? '');
  if (!str) return [''];
  if (str.includes('\n')) {
    return str.split('\n').slice(0, 2);
  }
  const maxPerLine = Math.max(1, Math.floor((w - 12) / 14));
  if (measureTextWidth(str) <= maxPerLine) return [str];

  // Try splitting on a half-width space if both halves fit
  const spaceIdx = str.indexOf(' ');
  if (spaceIdx > 0 && spaceIdx < str.length - 1) {
    const left = str.slice(0, spaceIdx);
    const right = str.slice(spaceIdx + 1);
    if (measureTextWidth(left) <= maxPerLine && measureTextWidth(right) <= maxPerLine) {
      return [left, right];
    }
  }

  let acc = 0;
  let splitAt = 0;
  const chars = [...str];
  for (let i = 0; i < chars.length; i += 1) {
    const cw = measureTextWidth(chars[i]);
    if (acc + cw > maxPerLine && i > 0) {
      splitAt = i;
      break;
    }
    acc += cw;
  }
  if (splitAt <= 0) return [str];
  return [chars.slice(0, splitAt).join(''), chars.slice(splitAt).join('')];
}

function setSvgMultilineText(txtEl, lines, cx, cy, lineStepEm = 1.2) {
  txtEl.textContent = '';
  if (lines.length <= 1) {
    txtEl.textContent = lines[0] ?? '';
    return;
  }
  const firstDy = `${-((lines.length - 1) * lineStepEm) / 2}em`;
  lines.forEach((line, idx) => {
    txtEl.appendChild(
      svgEl('tspan', { x: cx, dy: idx === 0 ? firstDy : `${lineStepEm}em` }, line)
    );
  });
}

function clipNetEndpoint(rect, dx, dy, pad) {
  const dist = Math.hypot(dx, dy) || 1;
  const ux = dx / dist;
  const uy = dy / dist;
  if (rect.isBoxNode) {
    const hw = rect.w / 2;
    const hh = rect.h / 2;
    const tx = Math.abs(ux) > 1e-6 ? hw / Math.abs(ux) : Infinity;
    const ty = Math.abs(uy) > 1e-6 ? hh / Math.abs(uy) : Infinity;
    const edgeDist = Math.min(tx, ty) + pad;
    return { x: rect.cx + ux * edgeDist, y: rect.cy + uy * edgeDist };
  }
  const r = rect.r ?? 22;
  return { x: rect.cx + ux * (r + pad), y: rect.cy + uy * (r + pad) };
}

const TREE_POS = {
  A: { x: 185, y: 52 },
  B: { x: 105, y: 130 },
  C: { x: 265, y: 130 },
  D: { x: 60, y: 208 },
  E: { x: 150, y: 208 },
  F: { x: 220, y: 208 },
  G: { x: 310, y: 208 },
};

function calcRowLayout(chapter, state) {
  const itemsById = new Map(chapter.items.map((it) => [it.id, it]));
  const hasInlineBoxes = chapter.items.some((it) => it.type === 'box' && it.inline);

  if (hasInlineBoxes) {
    const seqItems = chapter.items.filter(
      (it) => it.type === 'card' || (it.type === 'box' && it.inline)
    );
    const n = seqItems.length;
    const gap = n >= 7 ? 4 : 6;
    const itemWidths = seqItems.map((it) => {
      if (it.w) return it.w;
      if (n >= 7) {
        const lbl = String(it.label ?? it.value ?? '');
        if (it.type === 'box' && lbl.length >= 6) return 60;
        if (it.type === 'box') return 48;
        return 44;
      }
      return 54;
    });
    const totalW = itemWidths.reduce((a, b) => a + b, 0) + Math.max(0, n - 1) * gap;
    const startX = (370 - totalW) / 2;
    const h = 64;
    const rowY = 96;
    const rects = new Map();
    const rowIds = [];
    let curX = startX;
    seqItems.forEach((it, idx) => {
      const iw = itemWidths[idx];
      rects.set(it.id, {
        x: curX,
        y: rowY,
        w: iw,
        h,
        fontSize: n >= 7 ? 11.5 : 12.5,
        isInlineBox: it.type === 'box',
        isWrapRowCard: true,
      });
      rowIds.push(it.id);
      curX += iw + gap;
    });
    return { rects, rowIds, rowY, h };
  }

  const rowIds = state.order.filter((id) => {
    const it = itemsById.get(id);
    return it && (it.type === 'card' || it.type === 'slot' || it.type === 'node') && !state.hidden.has(id);
  });
  const hasArrows = chapter.items.some((it) => it.type === 'arrow');
  const hasBoxes = chapter.items.some((it) => it.type === 'box');
  const n = rowIds.length;

  let w = 48;
  let h = 64;
  let gap = 10;
  let fontSize = 24;
  if (hasArrows) {
    w = 48;
    h = 48;
    gap = 40;
    fontSize = 20;
  } else if (chapter.wideCards && n <= 4) {
    w = 78;
    h = 64;
    gap = 10;
    fontSize = 15;
  } else if (n >= 8) {
    w = 38;
    h = 54;
    gap = 6;
    fontSize = 20;
  } else if (n >= 7) {
    w = 40;
    h = 56;
    gap = 8;
    fontSize = 20;
  }

  const totalW = n * w + Math.max(0, n - 1) * gap;
  const startX = (370 - totalW) / 2;
  const rowY = hasBoxes ? 66 : hasArrows ? 74 : 96;

  const rects = new Map();
  rowIds.forEach((id, idx) => {
    rects.set(id, { x: startX + idx * (w + gap), y: rowY, w, h, fontSize, isNode: hasArrows });
  });

  // Below-row staging items (e.g. node C or card C before insertion)
  for (const it of chapter.items) {
    if (it.below && !rects.has(it.id)) {
      rects.set(it.id, {
        x: 185 - w / 2,
        y: 176,
        w,
        h,
        fontSize,
        isNode: hasArrows,
      });
    }
  }

  // Boxes below row
  const visibleBoxes = chapter.items.filter((it) => it.type === 'box' && !it.inline && !state.hidden.has(it.id));
  const bw = 110;
  const bh = 46;
  const bGap = 14;
  const bTotal = visibleBoxes.length * bw + Math.max(0, visibleBoxes.length - 1) * bGap;
  const bStartX = (370 - bTotal) / 2;
  visibleBoxes.forEach((b, idx) => {
    rects.set(b.id, { x: bStartX + idx * (bw + bGap), y: 182, w: bw, h: bh, fontSize: 20, isBox: true });
  });

  return { rects, rowIds, rowY, h };
}

function calcStackLayout(chapter, state) {
  const tubeItem = chapter.items.find((it) => it.type === 'tube');
  const isQueue = tubeItem?.kind === 'queue';
  const rects = new Map();

  if (isQueue) {
    const tubeIds = state.tubes[tubeItem.id] || [];
    const w = 54;
    const h = 54;
    const gap = 14;
    tubeIds.forEach((id, idx) => {
      rects.set(id, { x: 64 + idx * (w + gap), y: 103, w, h, fontSize: 22 });
    });
    return { rects, tubeBox: { x: 48, y: 92, w: 274, h: 76, kind: 'queue', label: tubeItem.label || '先頭' } };
  }

  // Stack (optionally with expression cards at top, or fixed capacity)
  const exprCards = chapter.items.filter((it) => it.expr !== undefined);
  const hasExpr = exprCards.length > 0;
  const capacity = tubeItem?.capacity > 0 ? tubeItem.capacity : 0;

  if (hasExpr) {
    const ew = 44;
    const eh = 48;
    const eg = 10;
    const startX = (370 - (exprCards.length * ew + (exprCards.length - 1) * eg)) / 2;
    exprCards.forEach((c) => {
      rects.set(c.id, { x: startX + c.expr * (ew + eg), y: 24, w: ew, h: eh, fontSize: 20 });
    });
  }

  const tubeIds = state.tubes[tubeItem?.id] || [];
  let cw = hasExpr ? 76 : 92;
  let ch = hasExpr ? 36 : 46;
  let cg = 8;
  let tubeBox;
  let bottomY;

  if (capacity > 0 && !hasExpr) {
    ch = 44;
    cg = 8;
    bottomY = 236;
    const tubeBottom = bottomY + 8;
    const tubeTop = bottomY - capacity * ch - (capacity - 1) * cg - 4;
    tubeBox = { x: 122, y: tubeTop, w: 126, h: tubeBottom - tubeTop, kind: 'stack' };
  } else {
    tubeBox = hasExpr
      ? { x: 132, y: 102, w: 106, h: 142, kind: 'stack' }
      : { x: 122, y: 40, w: 126, h: 196, kind: 'stack' };
    bottomY = tubeBox.y + tubeBox.h - 10;
  }

  tubeIds.forEach((id, idx) => {
    rects.set(id, {
      x: 185 - cw / 2,
      y: bottomY - (idx + 1) * ch - idx * cg,
      w: cw,
      h: ch,
      fontSize: hasExpr ? 18 : 22,
    });
  });

  return { rects, tubeBox };
}

function calcNetLayout(chapter, state = null) {
  const rects = new Map();
  for (const it of chapter.items) {
    if (it.type === 'zone') {
      const zx = it.x ?? 0;
      const zy = it.y ?? 0;
      const zw = it.w ?? 100;
      const zh = it.h ?? 100;
      rects.set(it.id, { x: zx, y: zy, w: zw, h: zh, cx: zx + zw / 2, cy: zy + zh / 2, isZone: true });
    } else if (it.type === 'node' || it.type === 'box') {
      const px = it.x ?? 185;
      const py = it.y ?? 130;
      const isBoxShape = it.type === 'box' || it.shape === 'box';
      if (isBoxShape) {
        const bw = it.w ?? 88;
        const val = state && state.values[it.id] !== undefined ? state.values[it.id] : (it.value ?? it.label ?? '');
        const lines = wrapNetBoxLines(val, bw);
        const bh = lines.length >= 2 ? 52 : (chapter.compactBoxes ? 32 : 36);
        rects.set(it.id, {
          x: px - bw / 2,
          y: py - bh / 2,
          w: bw,
          h: bh,
          cx: px,
          cy: py,
          fontSize: 14,
          lines,
          isBoxNode: true,
        });
      } else {
        rects.set(it.id, { x: px - 22, y: py - 22, w: 44, h: 44, cx: px, cy: py, r: 22, fontSize: 18, isNode: true });
      }
    }
  }
  return { rects };
}

function calcTreeLayout(chapter) {
  const rects = new Map();
  for (const it of chapter.items) {
    if (it.type === 'node') {
      const p = TREE_POS[it.id] || { x: it.x || 185, y: it.y || 130 };
      rects.set(it.id, { x: p.x - 22, y: p.y - 22, w: 44, h: 44, cx: p.x, cy: p.y, r: 22, fontSize: 18, isNode: true });
    }
  }
  return { rects };
}

function calcRoomsLayout(chapter, state) {
  const allRooms = chapter.items.filter((it) => it.type === 'room');
  const visibleRooms = allRooms.filter((r) => !state.hidden.has(r.id));
  const movableItems = chapter.items.filter((b) => b.type === 'box' || b.type === 'card');
  const hasStaging = movableItems.some((b) => !b.room);
  const rects = new Map();
  const maxBoxesInAnyRoom = allRooms.reduce((mx, r) => {
    const cnt = movableItems.filter((b) => (state.boxRoom?.[b.id] ?? b.room) === r.id).length;
    return Math.max(mx, cnt);
  }, 0);

  if (hasStaging) {
    // W3 N1: unplaced cards/boxes sit in a top staging tray; rooms sit below it
    const unplaced = movableItems.filter((b) => !(state.boxRoom?.[b.id] ?? b.room) && !state.hidden.has(b.id));
    const stCount = unplaced.length;
    if (stCount > 0) {
      const sGap = 8;
      const sw = Math.min(96, Math.floor((342 - (stCount - 1) * sGap) / stCount));
      const sh = 36;
      const totalW = stCount * sw + (stCount - 1) * sGap;
      const startX = (370 - totalW) / 2;
      unplaced.forEach((b, i) => {
        rects.set(b.id, {
          x: startX + i * (sw + sGap),
          y: 12,
          w: sw,
          h: sh,
          fontSize: sw < 76 ? 12 : 13.5,
          isBox: true,
        });
      });
    }
    const rx = 14;
    const rw = 342;
    const rh = allRooms.length >= 3 ? 58 : 84;
    const gap = allRooms.length >= 3 ? 8 : 12;
    const baseY = 252;
    visibleRooms.forEach((r, idx) => {
      const y = baseY - (idx + 1) * rh - idx * gap;
      rects.set(r.id, { x: rx, y, w: rw, h: rh, isRoom: true });
      const roomBoxes = movableItems.filter(
        (b) => (state.boxRoom?.[b.id] ?? b.room) === r.id && !state.hidden.has(b.id)
      );
      if (roomBoxes.length > 0) {
        const bGap = 8;
        const bw = Math.min(96, Math.floor((rw - 24 - (roomBoxes.length - 1) * bGap) / roomBoxes.length));
        const bh = allRooms.length >= 3 ? 28 : 36;
        const boxY = allRooms.length >= 3 ? y + 24 : y + 36;
        roomBoxes.forEach((b, bi) => {
          rects.set(b.id, {
            x: rx + 12 + bi * (bw + bGap),
            y: boxY,
            w: bw,
            h: bh,
            fontSize: bw < 76 ? 12 : 14,
            isBox: true,
          });
        });
      }
    });
    allRooms.forEach((r) => {
      if (!rects.has(r.id)) {
        rects.set(r.id, { x: rx, y: 58, w: rw, h: rh, isRoom: true });
      }
    });
    return { rects };
  }

  const compactMany = maxBoxesInAnyRoom >= 3 || allRooms.length >= 3;
  const rx = compactMany ? 14 : 40;
  const rw = compactMany ? 342 : 290;
  const rh = allRooms.length >= 3 ? 68 : (maxBoxesInAnyRoom >= 4 ? 104 : (maxBoxesInAnyRoom >= 3 ? 96 : 74));
  const gap = allRooms.length >= 3 ? 10 : (maxBoxesInAnyRoom >= 3 ? 14 : 18);
  const baseY = allRooms.length >= 3 || maxBoxesInAnyRoom >= 3 ? 246 : 238;

  visibleRooms.forEach((r, idx) => {
    const y = baseY - (idx + 1) * rh - idx * gap;
    rects.set(r.id, { x: rx, y, w: rw, h: rh, isRoom: true });
    const roomBoxes = movableItems.filter(
      (b) => (state.boxRoom?.[b.id] ?? b.room) === r.id && !state.hidden.has(b.id)
    );
    const hasLabels = roomBoxes.some((b) => b.label !== '' && b.noLabel !== true);
    if (roomBoxes.length >= 4) {
      // 2-row layout inside room (e.g. normalize 2NF/3NF columns)
      const cols = Math.ceil(roomBoxes.length / 2);
      const bGap = 8;
      const bw = Math.min(100, Math.floor((rw - 24 - (cols - 1) * bGap) / cols));
      const bh = 28;
      const rowGap = 6;
      const topY = y + 30;
      roomBoxes.forEach((b, bi) => {
        const rowIdx = Math.floor(bi / cols);
        const colIdx = bi % cols;
        rects.set(b.id, {
          x: rx + 12 + colIdx * (bw + bGap),
          y: topY + rowIdx * (bh + rowGap),
          w: bw,
          h: bh,
          fontSize: 13.5,
          isBox: true,
        });
      });
    } else if (compactMany && roomBoxes.length >= 2) {
      const bGap = 8;
      const bw = Math.min(98, Math.floor((rw - 24 - (roomBoxes.length - 1) * bGap) / roomBoxes.length));
      const bh = hasLabels ? (allRooms.length >= 3 ? 30 : 38) : 36;
      const boxY = allRooms.length >= 3
        ? y + (hasLabels ? 32 : 24)
        : y + (hasLabels ? 44 : 36);
      const startX = rx + 12;
      roomBoxes.forEach((b, bi) => {
        rects.set(b.id, {
          x: startX + bi * (bw + bGap),
          y: boxY,
          w: bw,
          h: bh,
          fontSize: bw < 84 ? 14 : 15,
          isBox: true,
        });
      });
    } else {
      roomBoxes.forEach((b, bi) => {
        const wideRoom = roomBoxes.length === 1 && (r.label || '').length >= 6;
        const bw = wideRoom ? 94 : 78;
        const bh = 38;
        const bx = compactMany
          ? (roomBoxes.length === 1 ? rx + rw - bw - 14 : rx + 112 + bi * 86)
          : (wideRoom ? rx + 186 : rx + 112 + bi * 86);
        const by = hasLabels && rh <= 68 ? y + 24 : y + (rh - bh) / 2;
        rects.set(b.id, {
          x: bx,
          y: by,
          w: bw,
          h: bh,
          fontSize: 15,
          isBox: true,
        });
      });
    }
  });

  // Hidden rooms stay off-top smoothly
  allRooms.forEach((r) => {
    if (!rects.has(r.id)) {
      rects.set(r.id, { x: rx, y: 12, w: rw, h: rh, isRoom: true });
      chapter.items
        .filter((b) => b.type === 'box' && (state.boxRoom?.[b.id] ?? b.room) === r.id)
        .forEach((b) => rects.set(b.id, { x: rx + 112, y: 20, w: 78, h: 38, fontSize: 15, isBox: true }));
    }
  });

  return { rects };
}

function calcGridMetrics(chapter) {
  if (!chapter.grid) {
    const gap = 6;
    return {
      rows: 3,
      cols: 3,
      rowLabels: ['1', '2', '3'],
      colLabels: ['1', '2', '3'],
      cellW: 50,
      cellH: 50,
      size: 50,
      gap,
      startX: 104,
      startY: 56,
      fontSize: 20,
      isCustom: false,
      isBig: false,
    };
  }
  const rows = chapter.grid.rows || 3;
  const cols = chapter.grid.cols || 3;
  const isBig = Boolean(chapter.grid.big);
  const hasCustomLabelWidth = chapter.grid.labelWidth != null;
  const labelWidth = hasCustomLabelWidth
    ? Math.min(96, Math.max(48, Number(chapter.grid.labelWidth) || 64))
    : 64;
  let gap = 6;
  let cellW;
  let cellH;
  let fontSize;
  let noWrap = false;

  if ((isBig || hasCustomLabelWidth) && cols <= 2) {
    if (isBig && rows >= 5) {
      // W6-C2: 5+ rows in big grid -> single-line cells fitting inside 260px
      gap = 4;
      cellW = Math.min(140, Math.floor((370 - labelWidth - 8) / cols) - 8);
      cellH = Math.floor((260 - 24) / rows) - 4;
      fontSize = 14;
      noWrap = true;
    } else if (rows >= 3) {
      gap = 6;
      cellW = Math.min(140, Math.floor((370 - labelWidth - 8) / cols) - 8);
      cellH = Math.min(80, Math.floor((260 - 34) / rows) - 6);
      fontSize = 15;
    } else {
      gap = 8;
      cellW = Math.min(140, Math.floor((370 - labelWidth - 8) / cols) - 8);
      cellH = Math.min(84, Math.floor((260 - 52) / rows) - 8);
      fontSize = 16;
    }
  } else if (rows >= 5) {
    gap = 3;
    cellH = Math.floor((260 - 44) / rows) - gap;
    cellW = Math.min(50, Math.floor((370 - labelWidth - 8) / cols) - gap);
    const sq = Math.min(cellW, cellH);
    cellW = sq;
    cellH = sq;
    fontSize = sq < 38 ? 14 : 16;
  } else {
    const size = Math.min(50, Math.floor((370 - labelWidth - 8) / cols) - gap);
    cellW = size;
    cellH = size;
    fontSize = size < 48 ? 16 : 20;
  }

  const totalW = cols * cellW + Math.max(0, cols - 1) * gap;
  const totalH = rows * cellH + Math.max(0, rows - 1) * gap;
  const startX = hasCustomLabelWidth
    ? Math.max(labelWidth, Math.round(labelWidth + (370 - labelWidth - totalW) / 2))
    : Math.max(labelWidth, Math.round((370 - totalW + 48) / 2));
  const minStartY = isBig && rows >= 5 ? 24 : (isBig || hasCustomLabelWidth) && rows >= 3 ? 28 : rows >= 5 ? 20 : 40;
  const startY =
    isBig && rows >= 5
      ? minStartY
      : (isBig || hasCustomLabelWidth) && rows >= 3
        ? minStartY
        : rows >= 5
          ? minStartY
          : Math.max(minStartY, Math.round((260 - totalH) / 2) + 4);
  return {
    rows,
    cols,
    rowLabels: chapter.grid.rowLabels || Array.from({ length: rows }, (_, i) => String(i + 1)),
    colLabels: chapter.grid.colLabels || Array.from({ length: cols }, (_, i) => String(i + 1)),
    labelWidth,
    hasCustomLabelWidth,
    cellW,
    cellH,
    size: cellW,
    gap,
    startX,
    startY,
    fontSize,
    noWrap,
    isCustom: true,
    isBig: isBig || hasCustomLabelWidth,
  };
}

function calcGridLayout(chapter) {
  const m = calcGridMetrics(chapter);
  const rects = new Map();
  for (const it of chapter.items) {
    if (it.row != null && it.col != null) {
      rects.set(it.id, {
        x: m.startX + (it.col - 1) * (m.cellW + m.gap),
        y: m.startY + (it.row - 1) * (m.cellH + m.gap),
        w: m.cellW,
        h: m.cellH,
        fontSize: m.fontSize,
        isBigCell: m.isBig,
        noWrap: m.noWrap,
      });
    }
  }
  return { rects, ...m };
}

function calcCodeBoxesLayout(chapter, state) {
  const rects = new Map();
  const lines = chapter.items.filter((it) => it.type === 'line');
  const lineStep = lines.length <= 3 ? 30 : 24;
  const lineStartY = lines.length <= 3 ? 30 : 14;
  lines.forEach((ln, idx) => {
    rects.set(ln.id, { x: 18, y: lineStartY + idx * lineStep, w: 334, h: 22, isLine: true, lineNum: idx + 1 });
  });
  const boxes = chapter.items.filter((it) => it.type === 'box' && !state.hidden.has(it.id));
  if (boxes.length >= 4 && lines.length === 0) {
    const topCount = Math.ceil(boxes.length / 2);
    const botCount = boxes.length - topCount;
    const bw = 96;
    const bh = 48;
    const gap = 14;
    const topStart = (370 - (topCount * bw + (topCount - 1) * gap)) / 2;
    const botStart = (370 - (botCount * bw + (botCount - 1) * gap)) / 2;
    boxes.forEach((b, idx) => {
      if (idx < topCount) {
        rects.set(b.id, { x: topStart + idx * (bw + gap), y: 66, w: bw, h: bh, fontSize: 17, isBox: true });
      } else {
        const bi = idx - topCount;
        rects.set(b.id, { x: botStart + bi * (bw + gap), y: 162, w: bw, h: bh, fontSize: 17, isBox: true });
      }
    });
    return { rects };
  }
  const gap = boxes.length >= 4 ? 8 : 14;
  const bw = boxes.length >= 4 ? Math.floor((346 - (boxes.length - 1) * gap) / boxes.length) : 90;
  const bh = 50;
  const fontSize = bw < 76 ? 14 : (bw < 86 ? 16 : 19);
  const total = boxes.length * bw + Math.max(0, boxes.length - 1) * gap;
  const startX = (370 - total) / 2;
  const boxY = lines.length === 0 ? 112 : 186;
  boxes.forEach((b, idx) => {
    rects.set(b.id, { x: startX + idx * (bw + gap), y: boxY, w: bw, h: bh, fontSize, isBox: true });
  });
  return { rects };
}

function buildAriaLabel(chapter, state, step) {
  const parts = [];
  if (chapter.layout === 'row') {
    const vals = state.order
      .filter((id) => !state.hidden.has(id))
      .map((id) => state.values[id] ?? chapter.items.find((x) => x.id === id)?.value ?? '')
      .filter((v) => v !== '');
    if (vals.length) parts.push(`並び: ${vals.join(', ')}`);
  } else if (chapter.layout === 'stack') {
    const tube = chapter.items.find((it) => it.type === 'tube');
    const ids = tube ? state.tubes[tube.id] || [] : [];
    const vals = ids.map((id) => state.values[id] ?? chapter.items.find((x) => x.id === id)?.value ?? '');
    parts.push(`中身: ${vals.length ? vals.join(', ') : '空'}`);
  }
  if (state.focus) {
    const fIds = Array.isArray(state.focus) ? state.focus : [state.focus];
    const fVals = fIds.map((id) => state.values[id] ?? chapter.items.find((x) => x.id === id)?.label ?? chapter.items.find((x) => x.id === id)?.value ?? id);
    parts.push(`注目: ${fVals.join('と')}`);
  }
  if (step?.say) parts.push(step.say);
  return parts.join('。');
}

export function createStage(wrapEl, chapter) {
  wrapEl.innerHTML = '';
  const svg = svgEl('svg', {
    class: 'story-stage-svg',
    viewBox: '0 0 370 260',
    role: 'img',
    'aria-label': chapter.title,
  });

  // Defs for arrowheads (default + focus)
  const defs = svgEl('defs');
  const marker = svgEl('marker', {
    id: 'st-arrowhead',
    markerWidth: 8,
    markerHeight: 8,
    refX: 6,
    refY: 4,
    orient: 'auto',
  });
  marker.appendChild(svgEl('path', { d: 'M0,1 L7,4 L0,7 Z', fill: 'currentColor', class: 'st-card-text' }));
  defs.appendChild(marker);

  const focusMarker = svgEl('marker', {
    id: 'st-arrowhead-focus',
    markerWidth: 8,
    markerHeight: 8,
    refX: 6,
    refY: 4,
    orient: 'auto',
  });
  focusMarker.appendChild(svgEl('path', { d: 'M0,1 L7,4 L0,7 Z', class: 'st-focus-arrow' }));
  defs.appendChild(focusMarker);

  svg.appendChild(defs);

  const zoneLayer = svgEl('g');
  const bgLayer = svgEl('g');
  const itemLayer = svgEl('g');
  const overlayLayer = svgEl('g');
  svg.append(zoneLayer, bgLayer, itemLayer, overlayLayer);
  wrapEl.appendChild(svg);

  // Track dynamic parents edges (D4), explicit net edges (D1/D2), and zones (W5-C2)
  const parentEdgeEls = [];
  const netEdgeEls = new Map();
  const zoneEls = new Map();

  // Static layout decorations
  if (chapter.layout === 'tree') {
    for (const it of chapter.items) {
      if (it.type === 'node' && it.parent && TREE_POS[it.parent] && TREE_POS[it.id]) {
        const p = TREE_POS[it.parent];
        const c = TREE_POS[it.id];
        bgLayer.appendChild(svgEl('line', { x1: p.x, y1: p.y, x2: c.x, y2: c.y, class: 'st-edge' }));
      }
    }
    const tourItem = chapter.items.find((it) => it.tourPath);
    if (tourItem) {
      const tourPath = svgEl('path', {
        d: 'M185,20 C140,20 90,75 72,115 C45,175 28,205 42,235 C58,250 85,235 98,195 C106,170 112,170 120,195 C132,235 162,250 176,225 C185,205 170,165 148,145 C140,125 160,92 185,92 C210,92 232,125 245,155 C265,180 295,165 292,125 C288,80 230,20 185,20 Z',
        fill: 'none',
        stroke: 'var(--s-focus)',
        'stroke-width': 2.5,
        'stroke-dasharray': '6 5',
        opacity: 0,
        class: 'stage-item',
        'data-tour-id': tourItem.id,
      });
      bgLayer.appendChild(tourPath);
    }
  } else if (chapter.layout === 'net') {
    const byId = new Map(chapter.items.map((it) => [it.id, it]));
    // W5-C2: Create zones behind edges and nodes
    for (const it of chapter.items) {
      if (it.type !== 'zone') continue;
      const zg = svgEl('g', { class: 'stage-item st-zone', 'data-id': it.id });
      zg.style.transform = `translate(${it.x ?? 0}px, ${it.y ?? 0}px)`;
      zg.appendChild(svgEl('rect', {
        x: 0,
        y: 0,
        width: it.w ?? 100,
        height: it.h ?? 100,
        rx: 8,
        class: 'st-zone-rect',
      }));
      if (it.label) {
        zg.appendChild(svgEl('text', { x: 8, y: 16, class: 'st-zone-label' }, it.label));
      }
      zoneLayer.appendChild(zg);
      zoneEls.set(it.id, zg);
    }

    // Create parents edges (both when explicit edges exist or not, if item declares parents)
    for (const it of chapter.items) {
      if ((it.type !== 'node' && it.type !== 'box') || !Array.isArray(it.parents)) continue;
      for (const pid of it.parents) {
        const p = byId.get(pid);
        if (!p) continue;
        const line = svgEl('line', {
          x1: p.x,
          y1: p.y,
          x2: it.x,
          y2: it.y,
          class: 'st-arrow-line',
          'marker-end': 'url(#st-arrowhead)',
        });
        bgLayer.appendChild(line);
        parentEdgeEls.push({ el: line, from: pid, to: it.id });
      }
    }

    // Create explicit net edges (D1/D2, supports circle & box endpoints)
    for (const it of chapter.items) {
      if (it.type !== 'edge') continue;
      const p = byId.get(it.from);
      const q = byId.get(it.to);
      if (!p || !q) continue;
      const eg = svgEl('g', { class: 'stage-item st-net-edge', 'data-id': it.id });
      const pathEl = svgEl('path', {
        d: '',
        class: 'st-net-edge-path',
        'marker-end': 'url(#st-arrowhead)',
      });
      eg.appendChild(pathEl);
      let lblEl = null;
      if (it.label) {
        lblEl = svgEl('text', {
          x: 0,
          y: 0,
          class: 'st-edge-label',
        }, it.label);
        eg.appendChild(lblEl);
      }
      bgLayer.appendChild(eg);
      netEdgeEls.set(it.id, { group: eg, path: pathEl, label: lblEl, item: it });
    }
  } else if (chapter.layout === 'grid') {
    const gm = calcGridMetrics(chapter);
    for (let c = 0; c < gm.cols; c += 1) {
      const colTxt = gm.colLabels[c] ?? String(c + 1);
      bgLayer.appendChild(svgEl('text', {
        x: gm.startX + c * (gm.cellW + gm.gap) + gm.cellW / 2,
        y: gm.startY - (gm.rows >= 5 ? 8 : 12),
        class: 'st-sub-text',
      }, colTxt));
    }
    for (let r = 0; r < gm.rows; r += 1) {
      const rowTxt = gm.rowLabels[r] ?? String(r + 1);
      bgLayer.appendChild(svgEl('text', {
        x: gm.startX - (gm.hasCustomLabelWidth ? 8 : 10),
        y: gm.startY + r * (gm.cellH + gm.gap) + gm.cellH / 2 + 4,
        class: gm.hasCustomLabelWidth ? 'st-sub-text st-grid-row-label' : 'st-sub-text',
        style: 'text-anchor:end',
      }, rowTxt));
    }
    if (gm.isCustom) {
      for (let r = 0; r < gm.rows; r += 1) {
        for (let c = 0; c < gm.cols; c += 1) {
          bgLayer.appendChild(svgEl('rect', {
            x: gm.startX + c * (gm.cellW + gm.gap),
            y: gm.startY + r * (gm.cellH + gm.gap),
            width: gm.cellW,
            height: gm.cellH,
            rx: 8,
            fill: 'none',
            stroke: 'var(--s-line)',
            'stroke-width': 1,
            'stroke-dasharray': '3 3',
            opacity: 0.55,
          }));
        }
      }
    }
  }

  // Create persistent element map
  const itemEls = new Map();
  const labelEls = [];
  const arrowEls = new Map();
  let tubeGroup = null;

  if (chapter.layout === 'stack') {
    const tube = chapter.items.find((it) => it.type === 'tube');
    if (tube) {
      tubeGroup = svgEl('g');
      const { tubeBox } = calcStackLayout(chapter, { tubes: { [tube.id]: [] } });
      if (tubeBox.kind === 'queue') {
        tubeGroup.appendChild(svgEl('line', { x1: tubeBox.x, y1: tubeBox.y, x2: tubeBox.x + tubeBox.w, y2: tubeBox.y, class: 'st-tube-wall' }));
        tubeGroup.appendChild(svgEl('line', { x1: tubeBox.x, y1: tubeBox.y + tubeBox.h, x2: tubeBox.x + tubeBox.w, y2: tubeBox.y + tubeBox.h, class: 'st-tube-wall' }));
        tubeGroup.appendChild(svgEl('text', { x: tubeBox.x + 16, y: tubeBox.y - 10, class: 'st-sub-text' }, tubeBox.label));
      } else {
        const d = `M${tubeBox.x},${tubeBox.y} L${tubeBox.x},${tubeBox.y + tubeBox.h} L${tubeBox.x + tubeBox.w},${tubeBox.y + tubeBox.h} L${tubeBox.x + tubeBox.w},${tubeBox.y}`;
        tubeGroup.appendChild(svgEl('path', { d, class: 'st-tube-wall' }));
      }
      bgLayer.appendChild(tubeGroup);
    }
  }

  for (const it of chapter.items) {
    if (it.type === 'tube' || it.type === 'labels' || it.tourPath || it.type === 'edge' || it.type === 'zone') continue;
    if (it.type === 'arrow') {
      const line = svgEl('line', {
        class: 'st-arrow-line',
        'marker-end': 'url(#st-arrowhead)',
        opacity: 0,
      });
      bgLayer.appendChild(line);
      arrowEls.set(it.id, line);
      continue;
    }

    const g = svgEl('g', { class: 'stage-item', 'data-id': it.id });
    if (it.type === 'line') {
      g.classList.add('st-code-line');
      g.appendChild(svgEl('rect', { x: 0, y: 0, width: 334, height: 22, rx: 5, class: 'st-code-bg' }));
      g.appendChild(svgEl('text', { x: 6, y: 15, class: 'st-code-ptr' }, ''));
      g.appendChild(svgEl('text', { x: 24, y: 15, class: 'st-code-text' }, it.text));
    } else if (it.type === 'room') {
      g.appendChild(svgEl('rect', { x: 0, y: 0, width: 290, height: 74, rx: 12, class: 'st-room-rect' }));
      g.appendChild(svgEl('text', { x: 14, y: 20, class: 'st-room-title' }, it.label));
    } else if (chapter.layout === 'net' && (it.type === 'box' || (it.type === 'node' && it.shape === 'box'))) {
      // W5-C1: net box node
      const bw = it.w ?? 88;
      const bh = 36;
      g.appendChild(svgEl('rect', { x: 0, y: 0, width: bw, height: bh, rx: 6, class: 'st-card-rect st-box-rect' }));
      g.appendChild(svgEl('text', { x: bw / 2, y: bh / 2, 'font-size': 14, class: 'st-card-text' }, ''));
      g.appendChild(svgEl('text', { x: bw - 8, y: 10, class: 'st-done-mark' }, '✓'));
      if (it.sub !== undefined) {
        g.appendChild(svgEl('text', { x: bw / 2, y: bh + 12, class: 'st-sub-text st-net-box-sub' }, it.sub));
      }
      const badgeG = svgEl('g', { opacity: 0, class: 'st-badge' });
      badgeG.appendChild(svgEl('rect', { x: bw - 26, y: -8, width: 26, height: 18, rx: 9, class: 'st-badge-circle' }));
      badgeG.appendChild(svgEl('text', { x: bw - 13, y: 1, class: 'st-badge-text' }, ''));
      g.appendChild(badgeG);
    } else if (it.type === 'node' && (chapter.layout === 'tree' || chapter.layout === 'net')) {
      const valStr = String(it.value ?? it.label ?? '');
      const fs = chapter.layout === 'net' && valStr.length >= 4 ? 12 : (chapter.layout === 'net' && valStr.length === 3 ? 14 : 18);
      g.appendChild(svgEl('circle', { cx: 22, cy: 22, r: 22, class: 'st-card-rect' }));
      if (it.accept) {
        g.appendChild(svgEl('circle', { cx: 22, cy: 22, r: 17, fill: 'none', class: 'st-accept-ring' }));
      }
      g.appendChild(svgEl('text', { x: 22, y: 22, 'font-size': fs, class: 'st-card-text' }, valStr));
      g.appendChild(svgEl('text', { x: 35, y: 9, class: 'st-done-mark' }, '✓'));
      if (chapter.layout === 'net' && it.sub !== undefined) {
        g.appendChild(svgEl('text', { x: 22, y: 55, class: 'st-sub-text' }, it.sub));
      }
      const badgeG = svgEl('g', { opacity: 0, class: 'st-badge' });
      badgeG.appendChild(svgEl('rect', { x: 26, y: -6, width: 26, height: 18, rx: 9, class: 'st-badge-circle' }));
      badgeG.appendChild(svgEl('text', { x: 39, y: 3, class: 'st-badge-text' }, ''));
      g.appendChild(badgeG);
    } else {
      const rect = svgEl('rect', { x: 0, y: 0, width: 48, height: 64, rx: 10, class: 'st-card-rect' });
      const valText = svgEl('text', { x: 24, y: 32, 'font-size': 22, class: 'st-card-text' }, it.value ?? '');
      const doneMark = svgEl('text', { x: 38, y: 12, class: 'st-done-mark' }, '✓');
      g.append(rect, valText, doneMark);
      if (it.type === 'box' && !it.inline && it.label !== '' && it.noLabel !== true) {
        const lbl = svgEl('text', { x: 4, y: -6, class: 'st-sub-text', style: 'text-anchor:start' }, it.label || it.id);
        g.appendChild(lbl);
      }
      const badgeG = svgEl('g', { opacity: 0, class: 'st-badge' });
      badgeG.appendChild(svgEl('rect', { x: 0, y: -9, width: 30, height: 16, rx: 8, class: 'st-badge-circle' }));
      badgeG.appendChild(svgEl('text', { x: 15, y: -1, class: 'st-badge-text' }, ''));
      g.appendChild(badgeG);
    }
    itemLayer.appendChild(g);
    itemEls.set(it.id, g);
  }

  // Index sub-labels pool for row layout
  if (chapter.layout === 'row') {
    for (let i = 0; i < 8; i += 1) {
      const t = svgEl('text', { x: 0, y: 0, class: 'st-sub-text', opacity: 0 }, String(i + 1));
      overlayLayer.appendChild(t);
      labelEls.push(t);
    }
  }

  // Focus frame + ▼ marker (at most 1 frame in overlayLayer)
  const focusGroup = svgEl('g', { class: 'stage-focus-group', opacity: 0 });
  const focusRect = svgEl('rect', { x: 0, y: 0, width: 56, height: 72, rx: 12, class: 'st-focus-rect' });
  const focusArrow = svgEl('text', { x: 28, y: -8, class: 'st-focus-arrow' }, '▼');
  focusGroup.append(focusRect, focusArrow);
  overlayLayer.appendChild(focusGroup);

  function render(state, { step = null, instant = false } = {}) {
    wrapEl.classList.toggle('is-instant', Boolean(instant));
    svg.setAttribute('aria-label', buildAriaLabel(chapter, state, step));

    let layoutInfo;
    if (chapter.layout === 'row') layoutInfo = calcRowLayout(chapter, state);
    else if (chapter.layout === 'stack') layoutInfo = calcStackLayout(chapter, state);
    else if (chapter.layout === 'tree') layoutInfo = calcTreeLayout(chapter);
    else if (chapter.layout === 'net') layoutInfo = calcNetLayout(chapter, state);
    else if (chapter.layout === 'rooms') layoutInfo = calcRoomsLayout(chapter, state);
    else if (chapter.layout === 'grid') layoutInfo = calcGridLayout(chapter);
    else layoutInfo = calcCodeBoxesLayout(chapter, state);

    const { rects } = layoutInfo;
    const focusIds = !state.focus ? [] : Array.isArray(state.focus) ? state.focus : [state.focus];

    // Tour overlay
    const tourItem = chapter.items.find((it) => it.tourPath);
    if (tourItem) {
      const tourEl = bgLayer.querySelector(`[data-tour-id="${tourItem.id}"]`);
      if (tourEl) tourEl.setAttribute('opacity', state.hidden.has(tourItem.id) ? '0' : '1');
    }

    // W5-C2: Update zones
    for (const [zoneId, zg] of zoneEls.entries()) {
      zg.setAttribute('opacity', state.hidden.has(zoneId) ? '0' : '1');
      zg.classList.toggle('is-focus', focusIds.includes(zoneId));
      zg.classList.toggle('is-done', state.done.has(zoneId));
    }

    // Update net parents edges visibility & dynamic box/circle clipping (D4 + W5-C1)
    for (const pe of parentEdgeEls) {
      const visible = !state.hidden.has(pe.from) && !state.hidden.has(pe.to);
      pe.el.setAttribute('opacity', visible ? '1' : '0');
      const rFrom = rects.get(pe.from);
      const rTo = rects.get(pe.to);
      if (rFrom && rTo) {
        const dx = rTo.cx - rFrom.cx;
        const dy = rTo.cy - rFrom.cy;
        const p1 = clipNetEndpoint(rFrom, dx, dy, 1);
        const p2 = clipNetEndpoint(rTo, -dx, -dy, 5);
        pe.el.setAttribute('x1', p1.x.toFixed(1));
        pe.el.setAttribute('y1', p1.y.toFixed(1));
        pe.el.setAttribute('x2', p2.x.toFixed(1));
        pe.el.setAttribute('y2', p2.y.toFixed(1));
      }
    }

    // Update explicit net edges (D1/D2 + W5-C1 box clipping)
    for (const [edgeId, entry] of netEdgeEls.entries()) {
      const edgeIt = entry.item;
      const rFrom = rects.get(edgeIt.from);
      const rTo = rects.get(edgeIt.to);
      if (rFrom && rTo) {
        let d;
        let lx;
        let ly;
        if (edgeIt.from === edgeIt.to) {
          const topOff = rFrom.isBoxNode ? rFrom.h / 2 : (rFrom.r ?? 22);
          const sx = rFrom.cx - 10;
          const sy = rFrom.cy - topOff - 1;
          const ex = rFrom.cx + 10;
          const ey = rFrom.cy - topOff - 2;
          const cy1 = rFrom.cy - topOff - 44;
          d = `M${sx},${sy} C${rFrom.cx - 28},${cy1} ${rFrom.cx + 28},${cy1} ${ex},${ey}`;
          lx = rFrom.cx;
          ly = rFrom.cy - topOff - 38;
        } else {
          const dx = rTo.cx - rFrom.cx;
          const dy = rTo.cy - rFrom.cy;
          const dist = Math.hypot(dx, dy) || 1;
          const ux = dx / dist;
          const uy = dy / dist;
          const nx = -uy;
          const ny = ux;
          const bend = Number(edgeIt.bend) || 0;
          if (bend !== 0) {
            const curveOff = bend * 32;
            const mx = (rFrom.cx + rTo.cx) / 2 + nx * curveOff;
            const my = (rFrom.cy + rTo.cy) / 2 + ny * curveOff;
            const p1 = clipNetEndpoint(rFrom, mx - rFrom.cx, my - rFrom.cy, 2);
            const p2 = clipNetEndpoint(rTo, mx - rTo.cx, my - rTo.cy, 6);
            d = `M${p1.x.toFixed(1)},${p1.y.toFixed(1)} Q${mx.toFixed(1)},${my.toFixed(1)} ${p2.x.toFixed(1)},${p2.y.toFixed(1)}`;
            const bmx = 0.25 * p1.x + 0.5 * mx + 0.25 * p2.x;
            const bmy = 0.25 * p1.y + 0.5 * my + 0.25 * p2.y;
            lx = bmx + nx * (bend * 13);
            ly = bmy + ny * (bend * 13);
          } else {
            const p1 = clipNetEndpoint(rFrom, dx, dy, 2);
            const p2 = clipNetEndpoint(rTo, -dx, -dy, 6);
            d = `M${p1.x.toFixed(1)},${p1.y.toFixed(1)} L${p2.x.toFixed(1)},${p2.y.toFixed(1)}`;
            lx = (p1.x + p2.x) / 2 + nx * 13;
            ly = (p1.y + p2.y) / 2 + ny * 13;
          }
        }
        entry.path.setAttribute('d', d);
        if (entry.label) {
          entry.label.setAttribute('x', lx.toFixed(1));
          entry.label.setAttribute('y', ly.toFixed(1));
        }
      }
      const endpointsHidden = edgeIt && (state.hidden.has(edgeIt.from) || state.hidden.has(edgeIt.to));
      const isHidden = state.hidden.has(edgeId) || endpointsHidden;
      const isFocus = focusIds.includes(edgeId);
      const isDone = state.done.has(edgeId);
      entry.group.setAttribute('opacity', isHidden ? '0' : '1');
      entry.group.classList.toggle('is-focus', isFocus);
      entry.group.classList.toggle('is-done', isDone);
      entry.path.setAttribute('marker-end', isFocus ? 'url(#st-arrowhead-focus)' : 'url(#st-arrowhead)');
    }

    // Update each item
    for (const it of chapter.items) {
      if (it.type === 'tube' || it.type === 'labels' || it.tourPath || it.type === 'arrow' || it.type === 'edge' || it.type === 'zone') continue;
      const g = itemEls.get(it.id);
      if (!g) continue;
      const r = rects.get(it.id);
      const isHidden = state.hidden.has(it.id) || !r;
      g.setAttribute('opacity', isHidden ? '0' : '1');
      if (r) {
        g.style.transform = `translate(${r.x}px, ${r.y}px)`;
        if (it.type === 'line') {
          const isCursor = state.cursor === r.lineNum;
          g.classList.toggle('is-cursor', isCursor);
          const ptr = g.querySelector('.st-code-ptr');
          if (ptr) ptr.textContent = isCursor ? '▶' : '';
        } else if (it.type === 'room') {
          const rr = g.querySelector('.st-room-rect');
          if (rr) {
            rr.setAttribute('width', String(r.w));
            rr.setAttribute('height', String(r.h));
          }
        } else if (r.isBoxNode) {
          // W5-C1: net box node rendering
          const rect = g.querySelector('.st-box-rect');
          const txt = g.querySelector('.st-card-text');
          const doneMark = g.querySelector('.st-done-mark');
          const subEl = g.querySelector('.st-net-box-sub');
          if (rect) {
            rect.setAttribute('width', String(r.w));
            rect.setAttribute('height', String(r.h));
          }
          if (txt) {
            txt.setAttribute('x', String(r.w / 2));
            txt.setAttribute('y', String(r.h / 2));
            txt.setAttribute('font-size', '14');
            setSvgMultilineText(txt, r.lines || [''], r.w / 2, r.h / 2, 1.25);
          }
          if (doneMark) {
            doneMark.setAttribute('x', String(r.w - 8));
            doneMark.setAttribute('y', '10');
          }
          if (subEl) {
            subEl.setAttribute('x', String(r.w / 2));
            subEl.setAttribute('y', String(r.h + 12));
          }
          const bVal = state.badges[it.id];
          const bg = g.querySelector('.st-badge');
          if (bg) {
            bg.setAttribute('opacity', bVal ? '1' : '0');
            if (bVal) {
              const sVal = String(bVal);
              const bw = Math.max(24, sVal.length * 9 + 10);
              const br = bg.querySelector('.st-badge-circle');
              const bt = bg.querySelector('.st-badge-text');
              if (br) {
                br.setAttribute('x', String(r.w - bw + 4));
                br.setAttribute('width', String(bw));
              }
              if (bt) {
                bt.setAttribute('x', String(r.w - bw / 2 + 4));
                bt.textContent = sVal;
              }
            }
          }
        } else if (it.type === 'node' && (chapter.layout === 'tree' || chapter.layout === 'net')) {
          const txt = g.querySelector('.st-card-text');
          if (txt) {
            const v = state.values[it.id];
            const strVal = v !== undefined ? String(v) : String(it.value ?? it.label ?? '');
            txt.textContent = strVal;
            if (chapter.layout === 'net') {
              txt.setAttribute('font-size', strVal.length >= 4 ? '12' : (strVal.length === 3 ? '14' : '18'));
            }
          }
          const bVal = state.badges[it.id];
          const bg = g.querySelector('.st-badge');
          if (bg) {
            bg.setAttribute('opacity', bVal ? '1' : '0');
            if (bVal) {
              const sVal = String(bVal);
              const bw = Math.max(22, sVal.length * 8 + 10);
              const br = bg.querySelector('.st-badge-circle');
              const bt = bg.querySelector('.st-badge-text');
              if (br) {
                br.setAttribute('x', String(39 - bw / 2));
                br.setAttribute('width', String(bw));
              }
              if (bt) bt.textContent = sVal;
            }
          }
        } else {
          const rect = g.querySelector('.st-card-rect');
          const txt = g.querySelector('.st-card-text');
          const doneMark = g.querySelector('.st-done-mark');
          if (rect) {
            rect.setAttribute('width', String(r.w));
            rect.setAttribute('height', String(r.h));
            rect.setAttribute('rx', r.isNode ? String(r.w / 2) : '10');
          }
          if (txt) {
            txt.setAttribute('x', String(r.w / 2));
            txt.setAttribute('y', String(r.h / 2));
            const v = state.values[it.id];
            const strVal =
              v !== undefined
                ? String(v)
                : String(it.value ?? (r.isInlineBox ? it.label ?? '' : ''));
            let fs = r.fontSize || 20;
            if (r.isBigCell) {
              fs = r.noWrap ? 14 : 16;
            } else if (r.isWrapRowCard) {
              fs = r.fontSize || 12;
            } else if (r.isBox && strVal.length > 6) {
              fs = Math.min(fs, 14);
            } else if (!r.isBox && strVal.length >= 5) {
              fs = Math.min(fs, 12);
            } else if (!r.isBox && strVal.length >= 3) {
              fs = Math.min(fs, 14);
            }
            txt.setAttribute('font-size', String(fs));
            if (r.isBigCell && !r.noWrap && strVal.length > 6) {
              const mid = Math.ceil(strVal.length / 2);
              const line1 = strVal.slice(0, mid);
              const line2 = strVal.slice(mid);
              txt.textContent = '';
              txt.appendChild(svgEl('tspan', { x: r.w / 2, dy: '-0.55em' }, line1));
              txt.appendChild(svgEl('tspan', { x: r.w / 2, dy: '1.2em' }, line2));
            } else if (r.isWrapRowCard && strVal.length > 3) {
              const splitAt = strVal.length >= 6 ? Math.ceil(strVal.length * 0.6) : Math.ceil(strVal.length / 2);
              const line1 = strVal.slice(0, splitAt);
              const line2 = strVal.slice(splitAt);
              txt.textContent = '';
              txt.appendChild(svgEl('tspan', { x: r.w / 2, dy: '-0.55em' }, line1));
              txt.appendChild(svgEl('tspan', { x: r.w / 2, dy: '1.2em' }, line2));
            } else {
              txt.textContent = strVal;
            }
          }
          if (doneMark) {
            doneMark.setAttribute('x', String(r.w - 10));
            doneMark.setAttribute('y', '12');
          }
          const bVal = state.badges[it.id];
          const bg = g.querySelector('.st-badge');
          if (bg) {
            bg.setAttribute('opacity', bVal ? '1' : '0');
            if (bVal) {
              const sVal = String(bVal);
              const bw = Math.max(26, sVal.length * 10 + 10);
              const br = bg.querySelector('.st-badge-circle');
              const bt = bg.querySelector('.st-badge-text');
              if (br) {
                br.setAttribute('x', String(r.w - bw + 4));
                br.setAttribute('width', String(bw));
              }
              if (bt) {
                bt.setAttribute('x', String(r.w - bw / 2 + 4));
                bt.textContent = sVal;
              }
            }
          }
        }
      }
      g.classList.toggle('is-done', state.done.has(it.id));
      g.classList.toggle('is-focus', focusIds.includes(it.id));
    }

    // Update arrows (linked list)
    for (const it of chapter.items) {
      if (it.type !== 'arrow') continue;
      const line = arrowEls.get(it.id);
      if (!line) continue;
      const link = state.links[it.id] || { from: it.from, to: it.to };
      const rFrom = rects.get(link.from);
      const rTo = rects.get(link.to);
      if (state.hidden.has(it.id) || !rFrom || !rTo || state.hidden.has(link.from) || state.hidden.has(link.to)) {
        line.setAttribute('opacity', '0');
        continue;
      }
      const x1 = rFrom.x + rFrom.w / 2;
      const y1 = rFrom.y + rFrom.h / 2;
      const x2 = rTo.x + rTo.w / 2;
      const y2 = rTo.y + rTo.h / 2;
      const dx = x2 - x1;
      const dy = y2 - y1;
      const dist = Math.hypot(dx, dy) || 1;
      const padFrom = rFrom.w / 2 + 2;
      const padTo = rTo.w / 2 + 5;
      line.setAttribute('x1', String(x1 + (dx / dist) * padFrom));
      line.setAttribute('y1', String(y1 + (dy / dist) * padFrom));
      line.setAttribute('x2', String(x2 - (dx / dist) * padTo));
      line.setAttribute('y2', String(y2 - (dy / dist) * padTo));
      line.setAttribute('opacity', '1');
    }

    // Update index / sub labels (row layout)
    if (chapter.layout === 'row' && labelEls.length > 0) {
      const itemsById = new Map(chapter.items.map((it) => [it.id, it]));
      const labelsItem = chapter.items.find((it) => it.type === 'labels');
      const showAllLabels = labelsItem && !state.hidden.has(labelsItem.id);
      const { rowIds } = layoutInfo;
      labelEls.forEach((lbl, idx) => {
        const id = rowIds[idx];
        const r = id ? rects.get(id) : null;
        const showThis = r && (
          showAllLabels ||
          Boolean(chapter.showAllSub) ||
          (chapter.showFocusIndex && focusIds.includes(id)) ||
          (chapter.showFocusSub && focusIds.includes(id))
        );
        if (showThis) {
          const it = itemsById.get(id);
          lbl.setAttribute('x', String(r.x + r.w / 2));
          lbl.setAttribute('y', String(r.y + r.h + 16));
          lbl.textContent = it?.sub !== undefined ? String(it.sub) : String(idx + 1);
          lbl.setAttribute('opacity', '1');
        } else {
          lbl.setAttribute('opacity', '0');
        }
      });
    }

    // Update focus frame (zones use their own 4px dashed border instead of overlay rect)
    const fRects = focusIds
      .map((id) => rects.get(id))
      .filter((r) => r && !r.isZone);
    const nonZoneFocusIds = focusIds.filter((id) => {
      const r = rects.get(id);
      return r && !r.isZone;
    });
    if (fRects.length > 0 && nonZoneFocusIds.every((id) => !state.hidden.has(id))) {
      const minX = Math.min(...fRects.map((r) => r.x));
      const minY = Math.min(...fRects.map((r) => r.y));
      const maxX = Math.max(...fRects.map((r) => r.x + r.w));
      const maxY = Math.max(...fRects.map((r) => r.y + r.h));
      const hasBoxFocus = fRects.some((r) => r.isBox);
      const pad = 5;
      const fw = maxX - minX + pad * 2;
      const fh = maxY - minY + pad * 2;
      focusGroup.style.transform = `translate(${minX - pad}px, ${minY - pad}px)`;
      focusRect.setAttribute('width', String(fw));
      focusRect.setAttribute('height', String(fh));
      focusArrow.setAttribute('x', String(fw / 2));
      focusArrow.setAttribute('y', hasBoxFocus ? '-18' : '-8');
      const hideGridArrow = chapter.layout === 'grid' && (layoutInfo.rows || 0) >= 3;
      focusArrow.setAttribute('opacity', hideGridArrow ? '0' : '1');
      focusGroup.setAttribute('opacity', '1');
    } else {
      focusGroup.setAttribute('opacity', '0');
    }
  }

  return { render };
}
