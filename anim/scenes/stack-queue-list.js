/**
 * W1 シーン5：スタック・キュー・連結リストの操作
 * 対象：fe-b-0103、クイズ：q102, q103, q104
 */

const CODE = {
  stack: [
    '○push(整数型: x)',
    '  top ← top + 1',
    '  stack[top] ← x',
    '○整数型: pop()',
    '  x ← stack[top]',
    '  top ← top − 1',
    '  return x',
  ],
  queue: [
    '○enq(x)',
    '  q[tail] ← x',
    '  tail ← tail mod 6 + 1',
    '  count ← count + 1',
    '○deq()',
    '  x ← q[head]',
    '  head ← head mod 6 + 1',
    '  count ← count − 1',
    '  return x',
  ],
  list: [
    '○ins(新しい節点 c, 節点 p) // p の後ろへ',
    '  c.next ← p.next',
    '  p.next ← c',
    '○del(節点 p) // p の次を外す',
    '  p.next ← p.next.next',
  ],
};

const CAP = 6;
const VAL_RE = /^(\d{1,2}|[A-Z])$/;

function parseOps(raw, mode) {
  const str = typeof raw === 'string' ? raw.trim() : '';
  if (!str) return { ok: false, error: '操作列を入力してください' };
  const parts = str.split(/[,、\n]+/).map((s) => s.trim()).filter(Boolean);
  if (parts.length < 1 || parts.length > 12) {
    return { ok: false, error: '操作は1〜12個にしてください' };
  }
  const ops = [];
  for (const part of parts) {
    const tok = part.split(/\s+/);
    const cmd = tok[0];
    if (mode === 'stack') {
      if (cmd === 'push' && tok.length === 2 && VAL_RE.test(tok[1])) {
        ops.push({ op: 'push', val: /^\d+$/.test(tok[1]) ? Number(tok[1]) : tok[1] });
      } else if (cmd === 'pop' && tok.length === 1) {
        ops.push({ op: 'pop' });
      } else {
        return { ok: false, error: `スタック操作は push 値 / pop で書いてください（誤: ${part}）` };
      }
    } else if (mode === 'queue') {
      if (cmd === 'enq' && tok.length === 2 && VAL_RE.test(tok[1])) {
        ops.push({ op: 'enq', val: /^\d+$/.test(tok[1]) ? Number(tok[1]) : tok[1] });
      } else if (cmd === 'deq' && tok.length === 1) {
        ops.push({ op: 'deq' });
      } else {
        return { ok: false, error: `キュー操作は enq 値 / deq で書いてください（誤: ${part}）` };
      }
    } else {
      if (cmd === 'init' && tok.length >= 3 && tok.length <= 6 && tok.slice(1).every((t) => /^[A-Z]$/.test(t))) {
        const uniq = new Set(tok.slice(1));
        if (uniq.size !== tok.length - 1) return { ok: false, error: 'init の節点名は重複させないでください' };
        ops.push({ op: 'init', nodes: tok.slice(1) });
      } else if ((cmd === 'ins' || cmd === 'insWrong') && tok.length === 3 && /^[A-Z]$/.test(tok[1]) && /^[A-Z]$/.test(tok[2])) {
        ops.push({ op: cmd, node: tok[1], after: tok[2] });
      } else if (cmd === 'del' && tok.length === 2 && /^[A-Z]$/.test(tok[1])) {
        ops.push({ op: 'del', node: tok[1] });
      } else {
        return { ok: false, error: `リスト操作は init A B D, ins C B / del C で書いてください（誤: ${part}）` };
      }
    }
  }
  if (mode === 'list' && ops[0].op !== 'init') {
    return { ok: false, error: '先頭に init A B D のように初期リストを書いてください' };
  }
  return { ok: true, value: str, ops };
}

export const stackQueueListScene = {
  slug: 'stack-queue-list',
  title: 'スタック・キュー・連結リストの操作',
  summary: 'push と pop、環状のキューの先頭と末尾、ポインタを付け替える順番を1操作ずつ見ます。',
  unitIds: ['fe-b-0103'],
  refKeys: ['r-subb-ds'],
  renderer: 'containers',
  modes: [
    { id: 'stack', label: 'スタック' },
    { id: 'queue', label: 'キュー' },
    { id: 'list', label: '連結リスト' },
  ],
  presets: [
    { id: 'q102', label: '問102', input: 'push 3, push 5, pop, push 7, pop', modes: ['stack'] },
    { id: 'st-under', label: '空で pop', input: 'push 1, pop, pop', modes: ['stack'] },
    { id: 'q103', label: '問103', input: 'enq A, enq B, enq C, deq', modes: ['queue'] },
    { id: 'qu-wrap', label: '一周する', input: 'enq A, enq B, enq C, enq D, enq E, deq, deq, deq, enq F, enq G, enq H', modes: ['queue'] },
    { id: 'q104', label: '問104 挿入', input: 'init A B D, ins C B', modes: ['list'] },
    { id: 'li-del', label: '削除', input: 'init A B C D, del C', modes: ['list'] },
    { id: 'li-wrong', label: '誤った順番', input: 'init A B D, insWrong C B', modes: ['list'] },
  ],
  cases: {
    q102: { mode: 'stack', input: 'push 3, push 5, pop, push 7, pop', focus: 'answer' },
    q103: { mode: 'queue', input: 'enq A, enq B, enq C, deq', focus: 'answer' },
    q104: { mode: 'list', input: 'init A B D, ins C B', focus: 'answer' },
  },

  legend(mode) {
    if (mode === 'stack') {
      return [
        { swatch: 'changed', glyph: '↓', label: 'push（積む）' },
        { swatch: 'min', glyph: '↑', label: 'pop（取り出す）' },
        { swatch: 'found', label: '取り出した値' },
      ];
    }
    if (mode === 'queue') {
      return [
        { swatch: 'changed', label: 'enq（末尾に追加）' },
        { swatch: 'found', label: 'deq（先頭から取出）' },
        { swatch: 'range', label: '待ち行列の中身' },
      ];
    }
    return [
      { swatch: 'changed', label: '付け替えた矢印' },
      { swatch: 'min', label: '新しい節点' },
      { swatch: 'discard', glyph: '×', label: 'たどれない' },
    ];
  },

  counters(mode) {
    if (mode === 'stack') {
      return [
        { key: 'size', label: '積んだ数' },
        { key: 'ops', label: '操作回数' },
      ];
    }
    if (mode === 'queue') {
      return [
        { key: 'count', label: '要素数' },
        { key: 'ops', label: '操作回数' },
      ];
    }
    return [
      { key: 'relinks', label: '付け替えた矢印' },
      { key: 'shifts', label: 'ずらした要素' },
    ];
  },

  formatInput(input) {
    return typeof input === 'string' ? input : '';
  },

  inputPlaceholder(mode) {
    if (mode === 'queue') return '例: enq A, enq B, enq C, deq';
    if (mode === 'list') return '例: init A B D, ins C B';
    return '例: push 3, push 5, pop, push 7, pop';
  },

  randomInput(mode = 'stack') {
    if (mode === 'stack') {
      const a = 1 + Math.floor(Math.random() * 9);
      const b = 1 + Math.floor(Math.random() * 9);
      const c = 1 + Math.floor(Math.random() * 9);
      return `push ${a}, push ${b}, pop, push ${c}, pop`;
    }
    if (mode === 'queue') {
      return 'enq A, enq B, deq, enq C, enq D, deq';
    }
    return Math.random() < 0.5 ? 'init A B D, ins C B' : 'init A B C D, del B';
  },

  testInputs(rand, mode) {
    const out = [];
    const alpha = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
    for (let i = 0; i < 100; i += 1) {
      if (mode === 'stack') {
        const len = 3 + Math.floor(rand() * 7);
        const parts = [];
        for (let k = 0; k < len; k += 1) {
          if (k === 0 || rand() < 0.6) {
            parts.push(`push ${1 + Math.floor(rand() * 20)}`);
          } else {
            parts.push('pop');
          }
        }
        out.push(parts.join(', '));
      } else if (mode === 'queue') {
        const len = 3 + Math.floor(rand() * 8);
        const parts = [];
        let ch = 0;
        for (let k = 0; k < len; k += 1) {
          if (k === 0 || rand() < 0.6) {
            parts.push(`enq ${alpha[ch++ % alpha.length]}`);
          } else {
            parts.push('deq');
          }
        }
        out.push(parts.join(', '));
      } else {
        if (i % 3 === 0) out.push('init A B D, ins C B');
        else if (i % 3 === 1) out.push('init A B C D, del C');
        else out.push('init A B D, insWrong C B');
      }
    }
    return out;
  },

  validate(raw, mode = 'stack') {
    const parsed = parseOps(raw, mode);
    if (!parsed.ok) return parsed;
    return { ok: true, value: parsed.value };
  },

  getCode(mode = 'stack') {
    return CODE[mode] || CODE.stack;
  },

  generate(input, mode = 'stack') {
    const parsed = parseOps(input, mode);
    if (!parsed.ok) throw new Error(parsed.error);
    const ops = parsed.ops;
    const steps = [];

    if (mode === 'stack') {
      const slots = [];
      const out = [];
      let opCount = 0;
      let popCount = 0;

      steps.push({
        state: { kind: 'stack', slots: [], top: 0, cap: CAP, out: [] },
        marks: {},
        line: 0,
        vars: { top: 0, x: '—' },
        say: '空のスタックから始めます。後から入れたものが先に出ます。',
        counters: { size: 0, ops: 0 },
        kind: 'init',
      });

      for (let oi = 0; oi < ops.length; oi += 1) {
        const cmd = ops[oi];
        if (cmd.op === 'push') {
          if (slots.length >= CAP) {
            steps.push({
              state: { kind: 'stack', slots: slots.slice(), top: slots.length, cap: CAP, out: out.slice() },
              marks: { overflow: true },
              line: 1,
              vars: { top: slots.length, x: cmd.val },
              say: `スタックが満杯（${CAP}件）なので push(${cmd.val}) は飛ばします。`,
              counters: { size: slots.length, ops: opCount },
              kind: 'warn',
              tone: 'warn',
            });
            continue;
          }
          const nextTop = slots.length + 1;
          const thinkPush =
            cmd.val === 7 && oi > 0 && ops[oi - 1].op === 'pop'
              ? '次の pop で出るのは 3 と 7 のどちら？'
              : undefined;
          steps.push({
            state: { kind: 'stack', slots: slots.slice(), top: slots.length, cap: CAP, out: out.slice() },
            marks: {},
            line: 2,
            vars: { top: nextTop, x: cmd.val },
            say: `push(${cmd.val})：top を ${nextTop} に増やします。`,
            think: thinkPush,
            counters: { size: slots.length, ops: opCount },
            kind: 'step',
          });
          slots.push(cmd.val);
          opCount += 1;
          steps.push({
            state: { kind: 'stack', slots: slots.slice(), top: slots.length, cap: CAP, out: out.slice() },
            marks: { pushing: true },
            line: 3,
            vars: { top: slots.length, x: cmd.val },
            say: `stack[${slots.length}] に ${cmd.val} を積みます。`,
            counters: { size: slots.length, ops: opCount },
            kind: 'swap',
            tone: 'change',
          });
        } else {
          if (slots.length === 0) {
            steps.push({
              state: { kind: 'stack', slots: [], top: 0, cap: CAP, out: out.slice() },
              marks: { underflow: true },
              line: 4,
              vars: { top: 0, x: '—' },
              say: 'スタックが空なので pop できません（この操作は飛ばします）。',
              counters: { size: 0, ops: opCount },
              kind: 'warn',
              tone: 'warn',
            });
            continue;
          }
          const topIdx = slots.length;
          const val = slots[topIdx - 1];
          steps.push({
            state: { kind: 'stack', slots: slots.slice(), top: topIdx, cap: CAP, out: out.slice() },
            marks: {},
            line: 5,
            vars: { top: topIdx, x: val },
            say: `pop()：いちばん上の stack[${topIdx}]=${val} を取り出します。`,
            counters: { size: slots.length, ops: opCount },
            kind: 'compare',
          });
          slots.pop();
          opCount += 1;
          steps.push({
            state: { kind: 'stack', slots: slots.slice(), top: slots.length, cap: CAP, out: out.slice() },
            marks: { popping: true, poppedVal: val },
            line: 6,
            vars: { top: slots.length, x: val },
            say: `top を ${slots.length} に減らします。`,
            counters: { size: slots.length, ops: opCount },
            kind: 'swap',
            tone: 'change',
          });
          out.push(val);
          popCount += 1;
          const isSecondPop = popCount === 2;
          steps.push({
            state: { kind: 'stack', slots: slots.slice(), top: slots.length, cap: CAP, out: out.slice() },
            marks: {},
            line: 7,
            vars: { top: slots.length, x: val },
            say: isSecondPop
              ? `${popCount}回目の pop で取り出されるのは ${val} です。`
              : `後から入れた ${val} が先に出ました（後入れ先出し）。`,
            counters: { size: slots.length, ops: opCount },
            kind: 'done',
            tone: 'done',
            tag: isSecondPop ? 'answer' : undefined,
          });
        }
      }

      steps.push({
        state: { kind: 'stack', slots: slots.slice(), top: slots.length, cap: CAP, out: out.slice() },
        marks: {},
        line: 0,
        vars: { top: slots.length },
        say: `操作完了。取り出した順は [${out.join(', ')}] です。`,
        counters: { size: slots.length, ops: opCount },
        kind: 'done',
        tone: 'done',
        resultOut: out.slice(),
      });
      return steps;
    }

    if (mode === 'queue') {
      const slots = Array(CAP).fill(null);
      let head = 1;
      let tail = 1;
      let count = 0;
      let opCount = 0;
      const out = [];
      let deqCount = 0;

      steps.push({
        state: { kind: 'queue', slots: slots.slice(), head, tail, count, cap: CAP, out: [] },
        marks: {},
        line: 0,
        vars: { head, tail, count },
        say: '環状キューを始めます。最初に入れたものが最初に出ます。',
        counters: { count: 0, ops: 0 },
        kind: 'init',
      });

      for (const cmd of ops) {
        if (cmd.op === 'enq') {
          if (count >= CAP) {
            steps.push({
              state: { kind: 'queue', slots: slots.slice(), head, tail, count, cap: CAP, out: out.slice() },
              marks: { overflow: true },
              line: 1,
              vars: { head, tail, count },
              say: `キューが満杯（${CAP}件）なので enq(${cmd.val}) は飛ばします。`,
              counters: { count, ops: opCount },
              kind: 'warn',
              tone: 'warn',
            });
            continue;
          }
          const writePos = tail;
          const thinkF = cmd.val === 'F' ? 'F はどの箱に入る？' : undefined;
          slots[writePos - 1] = cmd.val;
          steps.push({
            state: { kind: 'queue', slots: slots.slice(), head, tail, count, cap: CAP, out: out.slice() },
            marks: { enq: writePos },
            line: 2,
            vars: { head, tail, count, x: cmd.val },
            say: `enq(${cmd.val})：q[${writePos}] に ${cmd.val} を入れます。`,
            think: thinkF,
            counters: { count, ops: opCount },
            kind: 'swap',
            tone: 'change',
          });
          const prevTail = tail;
          tail = (tail % CAP) + 1;
          const wrapped = prevTail === CAP;
          steps.push({
            state: { kind: 'queue', slots: slots.slice(), head, tail, count, cap: CAP, out: out.slice() },
            marks: { enq: writePos, wrap: wrapped },
            line: 3,
            vars: { head, tail, count },
            say: wrapped
              ? 'tail ← 6 mod 6 + 1 = 1 で先頭の q[1] に戻ります。'
              : `tail を ${tail} に進めます。`,
            counters: { count, ops: opCount },
            kind: 'step',
          });
          count += 1;
          opCount += 1;
          steps.push({
            state: { kind: 'queue', slots: slots.slice(), head, tail, count, cap: CAP, out: out.slice() },
            marks: {},
            line: 4,
            vars: { head, tail, count },
            say: `要素数 count が ${count} になります。`,
            counters: { count, ops: opCount },
            kind: 'step',
          });
        } else {
          if (count === 0) {
            steps.push({
              state: { kind: 'queue', slots: slots.slice(), head, tail, count, cap: CAP, out: out.slice() },
              marks: { underflow: true },
              line: 5,
              vars: { head, tail, count },
              say: 'キューが空なので deq できません（この操作は飛ばします）。',
              counters: { count, ops: opCount },
              kind: 'warn',
              tone: 'warn',
            });
            continue;
          }
          const readPos = head;
          const val = slots[readPos - 1];
          steps.push({
            state: { kind: 'queue', slots: slots.slice(), head, tail, count, cap: CAP, out: out.slice() },
            marks: { deq: readPos },
            line: 6,
            vars: { head, tail, count, x: val },
            say: `deq()：先頭の q[${readPos}]=${val} を取り出します。`,
            counters: { count, ops: opCount },
            kind: 'compare',
          });
          slots[readPos - 1] = null;
          const prevHead = head;
          head = (head % CAP) + 1;
          const wrapped = prevHead === CAP;
          steps.push({
            state: { kind: 'queue', slots: slots.slice(), head, tail, count, cap: CAP, out: out.slice() },
            marks: { wrap: wrapped },
            line: 7,
            vars: { head, tail, count, x: val },
            say: wrapped
              ? 'head ← 6 mod 6 + 1 = 1 で先頭の q[1] に戻ります。'
              : `head を ${head} に進めます。`,
            counters: { count, ops: opCount },
            kind: 'swap',
            tone: 'change',
          });
          count -= 1;
          opCount += 1;
          out.push(val);
          deqCount += 1;
          steps.push({
            state: { kind: 'queue', slots: slots.slice(), head, tail, count, cap: CAP, out: out.slice() },
            marks: {},
            line: 8,
            vars: { head, tail, count, x: val },
            say: `要素数 count が ${count} になります。`,
            counters: { count, ops: opCount },
            kind: 'step',
          });
          steps.push({
            state: { kind: 'queue', slots: slots.slice(), head, tail, count, cap: CAP, out: out.slice() },
            marks: {},
            line: 9,
            vars: { head, tail, count, x: val },
            say: `取り出した値は ${val}（先入れ先出し）です。`,
            counters: { count, ops: opCount },
            kind: 'done',
            tone: 'done',
            tag: deqCount === 1 ? 'answer' : undefined,
          });
        }
      }

      steps.push({
        state: { kind: 'queue', slots: slots.slice(), head, tail, count, cap: CAP, out: out.slice() },
        marks: {},
        line: 0,
        vars: { head, tail, count },
        say: `操作完了。取り出した順は [${out.join(', ')}] です。`,
        counters: { count, ops: opCount },
        kind: 'done',
        tone: 'done',
        resultOut: out.slice(),
      });
      return steps;
    }

    // Linked list mode
    const initNames = ops[0].nodes;
    const nodes = {};
    for (let i = 0; i < initNames.length; i += 1) {
      nodes[initNames[i]] = { next: initNames[i + 1] || null };
    }
    let head = initNames[0];
    let relinks = 0;
    let lost = [];

    function cloneNodes() {
      const out = {};
      for (const [k, v] of Object.entries(nodes)) out[k] = { next: v.next };
      return out;
    }

    function traverse() {
      const res = [];
      const seen = new Set();
      let cur = head;
      while (cur && !seen.has(cur) && nodes[cur]) {
        seen.add(cur);
        res.push(cur);
        cur = nodes[cur].next;
      }
      return res;
    }

    const firstOp = ops[1];
    const initialFloating = firstOp && (firstOp.op === 'ins' || firstOp.op === 'insWrong') ? firstOp.node : null;
    steps.push({
      state: { kind: 'list', nodes: cloneNodes(), head, order: traverse(), floating: initialFloating, lost: [] },
      marks: {},
      line: 0,
      vars: { head, relinks: 0 },
      say:
        firstOp && (firstOp.op === 'ins' || firstOp.op === 'insWrong')
          ? `${traverse().join('→')} の ${firstOp.after} の後ろへ ${firstOp.node} を入れます。`
          : `${traverse().join('→')} の連結リストを操作します。`,
      counters: { relinks: 0, shifts: 0 },
      kind: 'init',
    });

    for (let oi = 1; oi < ops.length; oi += 1) {
      const cmd = ops[oi];
      if (cmd.op === 'ins') {
        const { node: c, after: p } = cmd;
        if (!nodes[p] || nodes[c]) continue;
        const pNext = nodes[p].next;
        nodes[c] = { next: null };
        steps.push({
          state: { kind: 'list', nodes: cloneNodes(), head, order: traverse(), floating: c, lost: lost.slice() },
          marks: { ptr: { p } },
          line: 1,
          vars: { p, c, 'p.next': pNext || '終' },
          say: `挿入する位置の手前の節点 ${p} を p とします。`,
          counters: { relinks, shifts: 0 },
          kind: 'step',
        });
        nodes[c].next = pNext;
        relinks += 1;
        steps.push({
          state: { kind: 'list', nodes: cloneNodes(), head, order: traverse(), floating: c, lost: lost.slice() },
          marks: { ptr: { p }, changing: pNext ? { from: c, to: pNext } : null },
          line: 2,
          vars: { p, c, 'c.next': pNext || '終' },
          say: `c.next ← p.next で、${c} から ${pNext || '末尾'} へつなぎます。`,
          counters: { relinks, shifts: 0 },
          kind: 'swap',
          tone: 'change',
        });
        nodes[p].next = c;
        relinks += 1;
        steps.push({
          state: { kind: 'list', nodes: cloneNodes(), head, order: traverse(), floating: null, lost: lost.slice() },
          marks: { ptr: { p }, changing: { from: p, to: c } },
          line: 3,
          vars: { p, c, 'p.next': c },
          say: `p.next ← c で、${p} の次を ${c} に付け替えます。`,
          counters: { relinks, shifts: 0 },
          kind: 'swap',
          tone: 'change',
        });
        steps.push({
          state: { kind: 'list', nodes: cloneNodes(), head, order: traverse(), floating: null, lost: lost.slice() },
          marks: {},
          line: 3,
          vars: { head, relinks },
          say: '要素をずらさず、矢印2本の付け替えだけで挿入できました。',
          counters: { relinks, shifts: 0 },
          kind: 'done',
          tone: 'done',
          tag: 'answer',
        });
      } else if (cmd.op === 'insWrong') {
        const { node: c, after: p } = cmd;
        if (!nodes[p] || nodes[c]) continue;
        const pNext = nodes[p].next;
        nodes[c] = { next: null };
        nodes[p].next = c;
        relinks += 1;
        // Collect unreachable nodes
        const reachable = new Set(traverse());
        lost = Object.keys(nodes).filter((k) => !reachable.has(k));
        const displayOrder = [...traverse(), ...lost];
        steps.push({
          state: { kind: 'list', nodes: cloneNodes(), head, order: displayOrder, floating: null, lost: lost.slice() },
          marks: { ptr: { p }, changing: { from: p, to: c } },
          line: 3,
          vars: { p, c, 'p.next': c },
          say: `先に ${p}.next を ${c} に変えると ${pNext || '後ろ'} への道が消えます。`,
          counters: { relinks, shifts: 0 },
          kind: 'warn',
          tone: 'warn',
        });
        steps.push({
          state: { kind: 'list', nodes: cloneNodes(), head, order: displayOrder, floating: null, lost: lost.slice() },
          marks: { ptr: { p } },
          line: 2,
          vars: { p, c, lost: lost.join(',') },
          say: `後から c.next をつなごうとしても ${pNext || '後ろ'} がたどれません。`,
          counters: { relinks, shifts: 0 },
          kind: 'warn',
          tone: 'warn',
        });
      } else if (cmd.op === 'del') {
        const target = cmd.node;
        const orderBefore = traverse();
        const idx = orderBefore.indexOf(target);
        if (idx <= 0) continue;
        const p = orderBefore[idx - 1];
        const nextAfter = nodes[target]?.next || null;
        steps.push({
          state: { kind: 'list', nodes: cloneNodes(), head, order: orderBefore, floating: null, lost: lost.slice() },
          marks: { ptr: { p } },
          line: 4,
          vars: { p, target },
          say: `${target} の手前の節点 ${p} を p とします。`,
          counters: { relinks, shifts: 0 },
          kind: 'step',
        });
        nodes[p].next = nextAfter;
        delete nodes[target];
        relinks += 1;
        steps.push({
          state: { kind: 'list', nodes: cloneNodes(), head, order: traverse(), floating: null, lost: lost.slice() },
          marks: { ptr: { p }, changing: nextAfter ? { from: p, to: nextAfter } : null },
          line: 5,
          vars: { p, 'p.next': nextAfter || '終' },
          say: `p.next ← p.next.next で ${p} の次を ${nextAfter || '末尾'} にして ${target} を外します。`,
          counters: { relinks, shifts: 0 },
          kind: 'swap',
          tone: 'change',
          tag: 'answer',
        });
      }
    }

    const finalOrder = traverse();
    steps.push({
      state: {
        kind: 'list',
        nodes: cloneNodes(),
        head,
        order: lost.length > 0 ? [...finalOrder, ...lost] : finalOrder,
        floating: null,
        lost: lost.slice(),
      },
      marks: {},
      line: 0,
      vars: { head, order: finalOrder.join('→') },
      say:
        lost.length > 0
          ? `誤った順で ${lost.join(',')} がたどれなくなりました。`
          : `完了：${finalOrder.join('→')}（配列なら後ろをずらす必要あり）。`,
      counters: { relinks, shifts: 0 },
      kind: 'done',
      tone: lost.length > 0 ? 'warn' : 'done',
      resultOrder: finalOrder,
      resultLost: lost.slice(),
    });
    return steps;
  },

  check(steps, input, mode = 'stack') {
    const errors = [];
    const parsed = parseOps(input, mode);
    if (!parsed.ok) return [parsed.error];
    const ops = parsed.ops;
    const last = steps[steps.length - 1];

    if (mode === 'stack') {
      const sim = [];
      const expOut = [];
      for (const c of ops) {
        if (c.op === 'push') {
          if (sim.length < CAP) sim.push(c.val);
        } else if (sim.length > 0) {
          expOut.push(sim.pop());
        }
      }
      if (JSON.stringify(last.resultOut) !== JSON.stringify(expOut)) {
        errors.push(`stack output mismatch: got ${JSON.stringify(last.resultOut)} expected ${JSON.stringify(expOut)}`);
      }
      for (const s of steps) {
        if (s.state.top < 0 || s.state.top > CAP) errors.push(`top out of bounds: ${s.state.top}`);
      }
    } else if (mode === 'queue') {
      const sim = [];
      const expOut = [];
      for (const c of ops) {
        if (c.op === 'enq') {
          if (sim.length < CAP) sim.push(c.val);
        } else if (sim.length > 0) {
          expOut.push(sim.shift());
        }
      }
      if (JSON.stringify(last.resultOut) !== JSON.stringify(expOut)) {
        errors.push(`queue output mismatch: got ${JSON.stringify(last.resultOut)} expected ${JSON.stringify(expOut)}`);
      }
      for (const s of steps) {
        const st = s.state;
        if (st.count < 0 || st.count > CAP) errors.push(`count out of bounds: ${st.count}`);
        if (st.head < 1 || st.head > CAP || st.tail < 1 || st.tail > CAP) errors.push('head/tail out of bounds');
      }
    } else {
      const hasWrong = ops.some((o) => o.op === 'insWrong');
      if (!hasWrong) {
        const arr = ops[0].nodes.slice();
        for (const c of ops.slice(1)) {
          if (c.op === 'ins') {
            const idx = arr.indexOf(c.after);
            if (idx >= 0 && !arr.includes(c.node)) arr.splice(idx + 1, 0, c.node);
          } else if (c.op === 'del') {
            const idx = arr.indexOf(c.node);
            if (idx > 0) arr.splice(idx, 1);
          }
        }
        if (JSON.stringify(last.resultOrder) !== JSON.stringify(arr)) {
          errors.push(`list order mismatch: got ${JSON.stringify(last.resultOrder)} expected ${JSON.stringify(arr)}`);
        }
        if (last.resultLost.length !== 0) {
          errors.push(`unexpected lost nodes: ${last.resultLost.join(',')}`);
        }
      }
      if (last.counters.shifts !== 0) errors.push(`list shifts must be 0, got ${last.counters.shifts}`);
    }
    return errors;
  },
};
