/**
 * W1 シーン6：配列とリストの挿入・削除／逆ポーランド記法とスタック
 * 対象：fe-a-0201、クイズ：q16
 * 新規レンダラは作らず、compare は cells（dual）、rpn は containers（rpn）を再利用します。
 */

const CODE_COMPARE = [
  '// 配列（挿入）：後ろから右へ1つずつずらす',
  'i を n から pos まで 1 ずつ減らす',
  '  a[i + 1] ← a[i]',
  'a[pos] ← "X"',
  '// リスト：矢印を付け替えるだけ（ずらし0回）',
];

const CODE_RPN = [
  '式の語を左から1つずつ読む',
  '  数なら スタックに push する',
  '  演算子なら 右 ← pop、左 ← pop',
  '    左 演算子 右 を計算して push する',
  '最後に残った1つが答え',
];

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

function normalizeOp(tok) {
  if (tok === '+') return '+';
  if (tok === '-' || tok === '−') return '−';
  if (tok === '*' || tok === '×' || tok === 'x' || tok === 'X') return '×';
  if (tok === '/' || tok === '÷') return '÷';
  return null;
}

function evalRpnRecursive(tokens) {
  // Independent recursive evaluator (consumes from right, no explicit stack)
  let idx = tokens.length - 1;
  function parse() {
    if (idx < 0) throw new Error('underflow');
    const tok = tokens[idx--];
    const op = normalizeOp(tok);
    if (!op) return Number(tok);
    const right = parse();
    const left = parse();
    if (op === '+') return left + right;
    if (op === '−') return left - right;
    if (op === '×') return left * right;
    if (right === 0 || left % right !== 0) throw new Error('indivisible');
    return left / right;
  }
  const ans = parse();
  if (idx !== -1) throw new Error('extra');
  return ans;
}

function validateRpnTokens(raw) {
  const str = typeof raw === 'string' ? raw.trim() : '';
  const tokens = str.split(/\s+/).filter(Boolean);
  if (tokens.length < 3 || tokens.length > 15) {
    return { ok: false, error: '語の数は3〜15個にしてください（例: 3 4 + 5 ×）' };
  }
  const normalized = [];
  const stack = [];
  for (const t of tokens) {
    const op = normalizeOp(t);
    if (op) {
      if (stack.length < 2) {
        return { ok: false, error: '演算子の前に数が2つそろっていません' };
      }
      const right = stack.pop();
      const left = stack.pop();
      let res;
      if (op === '+') res = left + right;
      else if (op === '−') res = left - right;
      else if (op === '×') res = left * right;
      else {
        if (right === 0 || left % right !== 0) {
          return { ok: false, error: '割り切れない割り算は扱いません' };
        }
        res = left / right;
      }
      stack.push(res);
      normalized.push(op);
    } else if (/^\d{1,2}$/.test(t)) {
      stack.push(Number(t));
      normalized.push(t);
    } else {
      return { ok: false, error: `使えない語があります：${t}（数は0〜99、演算子は + − × ÷）` };
    }
  }
  if (stack.length !== 1) {
    return { ok: false, error: '最後にスタックに2つ以上残ります' };
  }
  return { ok: true, value: normalized.join(' '), tokens: normalized };
}

function parseCompare(raw) {
  if (typeof raw === 'string') {
    const m = /^(insert|delete)\s+(\d+)(?:\s+(\d+))?$/i.exec(raw.trim());
    if (!m) return { ok: false, error: 'insert 2 または delete 2 のように入力してください' };
    const op = m[1].toLowerCase();
    const pos = Number(m[2]);
    const n = m[3] ? Number(m[3]) : 5;
    if (!Number.isInteger(n) || n < 3 || n > 6) return { ok: false, error: 'n は 3〜6 にしてください' };
    if (!Number.isInteger(pos) || pos < 1 || pos > n) return { ok: false, error: `位置は 1〜${n} にしてください` };
    return { ok: true, value: { n, op, pos } };
  }
  if (raw && typeof raw === 'object') {
    const n = Number(raw.n ?? 5);
    const op = raw.op;
    const pos = Number(raw.pos);
    if ((op !== 'insert' && op !== 'delete') || !Number.isInteger(n) || n < 3 || n > 6 || !Number.isInteger(pos) || pos < 1 || pos > n) {
      return { ok: false, error: 'compare 入力が範囲外です' };
    }
    return { ok: true, value: { n, op, pos } };
  }
  return { ok: false, error: 'insert 2 または delete 2 のように入力してください' };
}

export const dsBasicsScene = {
  slug: 'ds-basics',
  title: '配列とリストの挿入・削除／逆ポーランド記法とスタック',
  summary: '配列はずらす、リストは付け替える。スタックで逆ポーランド記法の式を計算します。',
  unitIds: ['fe-a-0201'],
  refKeys: ['r-rpn'],
  renderer: (mode) => (mode === 'rpn' ? 'containers' : 'cells'),
  modes: [
    { id: 'compare', label: '挿入・削除の比較' },
    { id: 'rpn', label: '逆ポーランド記法' },
  ],
  presets: [
    { id: 'ins2', label: '2番目に挿入', input: { n: 5, op: 'insert', pos: 2 }, modes: ['compare'] },
    { id: 'ins1', label: '先頭に挿入', input: { n: 5, op: 'insert', pos: 1 }, modes: ['compare'] },
    { id: 'del2', label: '2番目を削除', input: { n: 5, op: 'delete', pos: 2 }, modes: ['compare'] },
    { id: 'q16', label: '問16', input: '3 4 + 5 ×', modes: ['rpn'] },
    { id: 'rpn-sub', label: '引き算', input: '8 3 − 2 −', modes: ['rpn'] },
    { id: 'rpn-long', label: '長い式', input: '5 1 2 + 4 × + 3 −', modes: ['rpn'] },
  ],
  cases: {
    q16: { mode: 'rpn', input: '3 4 + 5 ×', focus: 'answer' },
  },

  legend(mode) {
    if (mode === 'rpn') {
      return [
        { swatch: 'changed', label: 'いま読む語・計算結果' },
        { swatch: 'range', label: 'スタックの中身' },
        { swatch: 'found', glyph: '◎', label: '最終の答え' },
      ];
    }
    return [
      { swatch: 'changed', label: '配列：ずらす・書込み' },
      { swatch: 'range', label: 'リスト：付け替え' },
      { swatch: 'ghost', label: '配列の空き' },
    ];
  },

  counters(mode) {
    if (mode === 'rpn') {
      return [
        { key: 'depth', label: 'スタック深さ' },
        { key: 'tokens', label: '読んだ語数' },
      ];
    }
    return [
      { key: 'shifts', label: '配列のずらし' },
      { key: 'relinks', label: 'リスト付け替え' },
    ];
  },

  formatInput(input, mode) {
    if (mode === 'rpn') return typeof input === 'string' ? input : '';
    if (input && typeof input === 'object') return `${input.op} ${input.pos}`;
    return String(input || '');
  },

  inputPlaceholder(mode) {
    return mode === 'rpn' ? '例: 3 4 + 5 ×' : '例: insert 2 または delete 2';
  },

  randomInput(mode = 'compare') {
    if (mode === 'compare') {
      const op = Math.random() < 0.6 ? 'insert' : 'delete';
      const pos = 1 + Math.floor(Math.random() * 5);
      return { n: 5, op, pos };
    }
    const a = 1 + Math.floor(Math.random() * 9);
    const b = 1 + Math.floor(Math.random() * 9);
    const c = 1 + Math.floor(Math.random() * 5);
    return `${a} ${b} + ${c} ×`;
  },

  testInputs(rand, mode) {
    const out = [];
    if (mode === 'compare') {
      for (let i = 0; i < 100; i += 1) {
        const n = 3 + Math.floor(rand() * 4);
        const op = i % 2 === 0 ? 'insert' : 'delete';
        const pos = 1 + Math.floor(rand() * n);
        out.push({ n, op, pos });
      }
      return out;
    }
    const ops = ['+', '−', '×', '÷'];
    function genExpr(depth) {
      if (depth === 0 || rand() < 0.35) {
        const v = 1 + Math.floor(rand() * 9);
        return { toks: [String(v)], val: v };
      }
      const L = genExpr(depth - 1);
      const R = genExpr(depth - 1);
      let op = ops[Math.floor(rand() * ops.length)];
      if (op === '÷' && (R.val === 0 || L.val % R.val !== 0)) {
        op = '+';
      }
      const val =
        op === '+' ? L.val + R.val : op === '−' ? L.val - R.val : op === '×' ? L.val * R.val : L.val / R.val;
      return { toks: [...L.toks, ...R.toks, op], val };
    }
    for (let i = 0; i < 100; i += 1) {
      let expr = genExpr(2);
      if (expr.toks.length < 3 || expr.toks.length > 15) {
        expr = { toks: ['3', '4', '+', '5', '×'] };
      }
      out.push(expr.toks.join(' '));
    }
    return out;
  },

  validate(raw, mode = 'compare') {
    if (mode === 'rpn') {
      const res = validateRpnTokens(raw);
      return res.ok ? { ok: true, value: res.value } : res;
    }
    return parseCompare(raw);
  },

  getCode(mode = 'compare') {
    return mode === 'rpn' ? CODE_RPN : CODE_COMPARE;
  },

  generate(input, mode = 'compare') {
    const valid = this.validate(input, mode);
    if (!valid.ok) throw new Error(valid.error);
    const steps = [];

    if (mode === 'compare') {
      const { n, op, pos } = valid.value;
      const base = LETTERS.slice(0, n);

      if (op === 'insert') {
        const arr = [...base, ''];
        const list = base.slice();
        let shifts = 0;
        let relinks = 0;

        steps.push({
          state: { kind: 'dual', array: arr.slice(), list: list.slice(), floating: 'X' },
          marks: {},
          line: 0,
          vars: { n, pos, shifts: 0, relinks: 0 },
          say: `配列とリストの両方で、${pos}番目に X を入れます。`,
          think: '5個の配列の先頭に入れると、何回ずらす？',
          counters: { shifts: 0, relinks: 0 },
          kind: 'init',
        });

        for (let i = n; i >= pos; i -= 1) {
          const val = arr[i - 1];
          arr[i] = val;
          arr[i - 1] = '';
          shifts += 1;
          steps.push({
            state: { kind: 'dual', array: arr.slice(), list: list.slice(), floating: 'X' },
            marks: { moved: [i - 1, i], activeArr: i },
            line: 3,
            vars: { i, shifts, relinks },
            say: `a[${i}]=${val} を a[${i + 1}] にずらします。`,
            counters: { shifts, relinks },
            kind: 'swap',
            tone: 'change',
          });
        }

        arr[pos - 1] = 'X';
        steps.push({
          state: { kind: 'dual', array: arr.slice(), list: list.slice(), floating: 'X' },
          marks: { activeArr: pos - 1 },
          line: 4,
          vars: { pos, shifts, relinks },
          say: `空いた a[${pos}] に X を入れます。ずらしたのは${shifts}回です。`,
          counters: { shifts, relinks },
          kind: 'swap',
          tone: 'change',
        });

        const nextNode = list[pos - 1];
        relinks += 1;
        steps.push({
          state: { kind: 'dual', array: arr.slice(), list: list.slice(), floating: 'X' },
          marks: {},
          line: 5,
          vars: { shifts, relinks },
          say: `リスト：X の次を ${nextNode} につなぎます。`,
          counters: { shifts, relinks },
          kind: 'step',
        });

        list.splice(pos - 1, 0, 'X');
        relinks += 1;
        steps.push({
          state: { kind: 'dual', array: arr.slice(), list: list.slice(), floating: null },
          marks: { relinkIdx: Math.max(0, pos - 2) },
          line: 5,
          vars: { shifts, relinks },
          say:
            pos === 1
              ? 'リスト：先頭 head を X に付け替えます。'
              : `リスト：${list[pos - 2]} の次を X に付け替えます。`,
          counters: { shifts, relinks },
          kind: 'swap',
          tone: 'change',
        });

        steps.push({
          state: { kind: 'dual', array: arr.slice(), list: list.slice(), floating: null },
          marks: {},
          line: 5,
          vars: { shifts, relinks },
          say: `配列は n−pos+1=${shifts}回ずらし、リストは2本付け替えました。`,
          counters: { shifts, relinks },
          kind: 'done',
          tone: 'done',
          resultArray: arr.slice(),
          resultList: list.slice(),
        });
        return steps;
      }

      // delete
      const arr = base.slice();
      const list = base.slice();
      const targetVal = arr[pos - 1];
      let shifts = 0;
      let relinks = 0;

      steps.push({
        state: { kind: 'dual', array: arr.slice(), list: list.slice() },
        marks: { activeArr: pos - 1 },
        line: 0,
        vars: { n, pos, target: targetVal },
        say: `配列とリストの両方で、${pos}番目の ${targetVal} を削除します。`,
        counters: { shifts: 0, relinks: 0 },
        kind: 'init',
      });

      arr[pos - 1] = '';
      for (let i = pos; i < n; i += 1) {
        const val = arr[i];
        arr[i - 1] = val;
        arr[i] = '';
        shifts += 1;
        steps.push({
          state: { kind: 'dual', array: arr.slice(), list: list.slice() },
          marks: { moved: [i, i - 1], activeArr: i - 1 },
          line: 3,
          vars: { i: i + 1, shifts, relinks },
          say: `a[${i + 1}]=${val} を左の a[${i}] へ詰めます。`,
          counters: { shifts, relinks },
          kind: 'swap',
          tone: 'change',
        });
      }

      list.splice(pos - 1, 1);
      relinks = 1;
      steps.push({
        state: { kind: 'dual', array: arr.slice(), list: list.slice() },
        marks: { relinkIdx: Math.max(0, pos - 2), removedListVal: targetVal },
        line: 5,
        vars: { shifts, relinks },
        say: `リスト：矢印を1本付け替えるだけで ${targetVal} を外せます。`,
        counters: { shifts, relinks },
        kind: 'swap',
        tone: 'change',
      });

      steps.push({
        state: { kind: 'dual', array: arr.slice(), list: list.slice() },
        marks: { removedListVal: targetVal },
        line: 5,
        vars: { shifts, relinks },
        say: `配列は n−pos=${shifts}回ずらし、リストは1本付け替えました。`,
        counters: { shifts, relinks },
        kind: 'done',
        tone: 'done',
        resultArray: arr.filter(Boolean),
        resultList: list.slice(),
      });
      return steps;
    }

    // RPN mode
    const parsed = validateRpnTokens(valid.value);
    const tokens = parsed.tokens;
    const stack = [];
    let minusSeen = 0;

    steps.push({
      state: { kind: 'rpn', tokens, cur: -1, stack: [], calc: null },
      marks: {},
      line: 0,
      vars: { 語: '—', 深さ: 0 },
      say: '左から読み、数は積み、演算子で2つ取り出して計算します。',
      counters: { depth: 0, tokens: 0 },
      kind: 'init',
    });

    for (let ti = 0; ti < tokens.length; ti += 1) {
      const tok = tokens[ti];
      const op = normalizeOp(tok);
      if (!op) {
        const num = Number(tok);
        stack.push(num);
        steps.push({
          state: { kind: 'rpn', tokens, cur: ti, stack: stack.slice(), calc: null },
          marks: {},
          line: 2,
          vars: { 語: tok, 深さ: stack.length },
          say: `${num} は数なのでスタックに積みます。`,
          counters: { depth: stack.length, tokens: ti + 1 },
          kind: 'swap',
          tone: 'change',
        });
      } else {
        const right = stack.pop();
        let thinkSub;
        if (op === '−' && minusSeen === 0) {
          minusSeen += 1;
          const peekLeft = stack[stack.length - 1];
          thinkSub = `${peekLeft} − ${right} と ${right} − ${peekLeft} のどちらを計算する？`;
        }
        steps.push({
          state: { kind: 'rpn', tokens, cur: ti, stack: stack.slice(), calc: { op, right, left: null, res: null } },
          marks: {},
          line: 3,
          vars: { 語: op, 右: right, 深さ: stack.length },
          say: `${op} が来たので、上の ${right} を取り出して右側にします。`,
          think: thinkSub,
          counters: { depth: stack.length, tokens: ti + 1 },
          kind: 'compare',
        });

        const left = stack.pop();
        steps.push({
          state: { kind: 'rpn', tokens, cur: ti, stack: stack.slice(), calc: { op, right, left, res: null } },
          marks: {},
          line: 3,
          vars: { 語: op, 左: left, 右: right, 深さ: stack.length },
          say: `次の ${left} を取り出して左側にします。`,
          counters: { depth: stack.length, tokens: ti + 1 },
          kind: 'compare',
        });

        const res =
          op === '+' ? left + right : op === '−' ? left - right : op === '×' ? left * right : left / right;
        stack.push(res);
        steps.push({
          state: { kind: 'rpn', tokens, cur: ti, stack: stack.slice(), calc: { op, right, left, res } },
          marks: {},
          line: 4,
          vars: { 語: op, 結果: res, 深さ: stack.length },
          say: `${left} ${op} ${right} = ${res} を計算して積みます。`,
          counters: { depth: stack.length, tokens: ti + 1 },
          kind: 'swap',
          tone: 'change',
        });
      }
    }

    steps.push({
      state: { kind: 'rpn', tokens, cur: tokens.length, stack: stack.slice(), calc: null, done: true },
      marks: {},
      line: 5,
      vars: { 答え: stack[0], 深さ: stack.length },
      say: `読み終わりました。残った ${stack[0]} が答えです。`,
      counters: { depth: stack.length, tokens: tokens.length },
      kind: 'done',
      tone: 'done',
      tag: 'answer',
      result: stack[0],
    });
    return steps;
  },

  check(steps, input, mode = 'compare') {
    const errors = [];
    const valid = this.validate(input, mode);
    if (!valid.ok) return [valid.error];
    const last = steps[steps.length - 1];

    if (mode === 'compare') {
      const { n, op, pos } = valid.value;
      if (JSON.stringify(last.resultArray) !== JSON.stringify(last.resultList)) {
        errors.push(`array and list final order differ`);
      }
      const expShifts = op === 'insert' ? n - pos + 1 : n - pos;
      const expRelinks = op === 'insert' ? 2 : 1;
      if (last.counters.shifts !== expShifts) errors.push(`shifts expected ${expShifts}, got ${last.counters.shifts}`);
      if (last.counters.relinks !== expRelinks) errors.push(`relinks expected ${expRelinks}, got ${last.counters.relinks}`);
    } else {
      const tokens = valid.value.split(/\s+/);
      const expected = evalRpnRecursive(tokens);
      if (last.result !== expected) {
        errors.push(`RPN answer mismatch: got ${last.result} expected ${expected}`);
      }
      if (last.counters.depth !== 1) errors.push(`RPN final stack depth expected 1, got ${last.counters.depth}`);
      for (const s of steps) {
        if (s.counters.depth < 0) errors.push('negative stack depth');
      }
    }
    return errors;
  },
};
