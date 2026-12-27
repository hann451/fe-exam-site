/**
 * W1 シーン4：関数の呼び出しと戻り値（呼び出しスタック）
 * 対象：fe-b-2001（クイズ110問に該当なし、think 3問で自己確認）
 */

const RECURSION_EXIT = {
  href: 'recursion-tree.html?mode=factorial',
  label: '再帰で同じ関数が積まれる様子は［再帰と木の走査］へ →',
};

export const callStackScene = {
  slug: 'call-stack',
  title: '関数の呼び出しと戻り値（呼び出しスタック）',
  summary: '関数を呼ぶたびに箱（フレーム）が積まれ、return で値を持って戻る様子を追います。',
  unitIds: ['fe-b-2001'],
  refKeys: ['r-subb-recursion'],
  renderer: 'trace',
  layout: 'trace',
  baseIntervalMs: 1300,
  modes: [
    { id: 'return', label: '戻り値' },
    { id: 'scope', label: '別々の変数' },
    { id: 'nested', label: '入れ子の呼び出し' },
  ],
  presets: [
    { id: 'ret-3', label: 'v=3', input: { v: 3 }, modes: ['return'] },
    { id: 'ret-5', label: 'v=5', input: { v: 5 }, modes: ['return'] },
    { id: 'scope-5', label: 'v=5', input: { v: 5 }, modes: ['scope'] },
    { id: 'nest-1-2', label: 'p=1, q=2', input: { p: 1, q: 2 }, modes: ['nested'] },
  ],
  cases: {},

  legend: [
    { swatch: 'active', label: '実行中のフレーム' },
    { swatch: 'ghost', label: '待機中フレーム' },
    { swatch: 'changed', glyph: '●', label: '値が変わった箱' },
    { swatch: 'range', label: '戻り値・出力' },
  ],
  counters: [
    { key: 'depth', label: '今の段数' },
    { key: 'maxDepth', label: '最大段数' },
    { key: 'calls', label: '呼び出し回数' },
  ],

  formatInput(input, mode) {
    if (!input) return '';
    if (mode === 'nested') return `p=${input.p}, q=${input.q}`;
    return `v=${input.v}`;
  },

  inputPlaceholder(mode) {
    return mode === 'nested' ? '例: p=1, q=2' : '例: v=3';
  },

  randomInput(mode = 'return') {
    if (mode === 'nested') {
      return { p: 1 + Math.floor(Math.random() * 10), q: 1 + Math.floor(Math.random() * 10) };
    }
    if (mode === 'scope') {
      return { v: 1 + Math.floor(Math.random() * 20) };
    }
    return { v: 1 + Math.floor(Math.random() * 10) };
  },

  testInputs(rand, mode) {
    const out = [];
    for (let i = 0; i < 100; i += 1) {
      if (mode === 'nested') {
        out.push({ p: Math.floor(rand() * 21), q: Math.floor(rand() * 21) });
      } else if (mode === 'scope') {
        out.push({ v: Math.floor(rand() * 51) });
      } else {
        out.push({ v: Math.floor(rand() * 21) });
      }
    }
    return out;
  },

  validate(raw, mode = 'return') {
    if (mode === 'nested') {
      let p;
      let q;
      if (typeof raw === 'string') {
        const parts = raw.split(/[,、\s]+/).filter(Boolean);
        for (const part of parts) {
          const kv = part.split('=');
          if (kv.length === 2) {
            if (kv[0].trim() === 'p') p = Number(kv[1]);
            if (kv[0].trim() === 'q') q = Number(kv[1]);
          }
        }
        if (p === undefined && parts.length === 2) {
          p = Number(parts[0]);
          q = Number(parts[1]);
        }
      } else if (raw && typeof raw === 'object') {
        p = Number(raw.p);
        q = Number(raw.q);
      }
      if (!Number.isInteger(p) || p < 0 || p > 20 || !Number.isInteger(q) || q < 0 || q > 20) {
        return { ok: false, error: 'p と q は 0〜20 の整数にしてください（例: p=1, q=2）' };
      }
      return { ok: true, value: { p, q } };
    }

    let v;
    if (typeof raw === 'string') {
      const m = /(?:v\s*=\s*)?(-?\d+)/.exec(raw.trim());
      v = m ? Number(m[1]) : NaN;
    } else if (raw && typeof raw === 'object') {
      v = Number(raw.v);
    }
    const maxV = mode === 'scope' ? 50 : 20;
    if (!Number.isInteger(v) || v < 0 || v > maxV) {
      return { ok: false, error: `v は 0〜${maxV} の整数にしてください` };
    }
    return { ok: true, value: { v } };
  },

  getCode(mode = 'return', input = null) {
    if (mode === 'scope') {
      const v = input?.v ?? 5;
      return [
        '○整数型: f(整数型: x)',
        '  x ← x × 2',
        '  return x',
        '// ここから main',
        `整数型: x ← ${v}`,
        '整数型: y ← f(x)',
        'x と y を出力する',
      ];
    }
    if (mode === 'nested') {
      const p = input?.p ?? 1;
      const q = input?.q ?? 2;
      return [
        '○整数型: add(整数型: a, 整数型: b)',
        '  return a + b',
        '○整数型: twice(整数型: n)',
        '  return add(n, n)',
        '// ここから main',
        `整数型: r ← twice(add(${p}, ${q}))`,
        'r を出力する',
      ];
    }
    const v = input?.v ?? 3;
    return [
      '○整数型: square(整数型: x)',
      '  return x × x',
      '// ここから main',
      `整数型: y ← square(${v}) + 1`,
      'y を出力する',
    ];
  },

  generate(input, mode = 'return') {
    const valid = this.validate(input, mode);
    if (!valid.ok) throw new Error(valid.error);
    const val = valid.value;
    const steps = [];
    let maxDepth = 1;
    let calls = 0;

    function snap(frames, { line, say, ret = null, output = [], kind = 'step', tone = 'info', think, exitLink, result }) {
      const depth = frames.length;
      if (depth > maxDepth) maxDepth = depth;
      steps.push({
        state: {
          frames: frames.map((f) => ({
            ...f,
            vars: { ...f.vars },
            prevVars: f.prevVars ? { ...f.prevVars } : undefined,
            changed: f.changed ? f.changed.slice() : [],
            highlight: f.highlight ? f.highlight.slice() : [],
          })),
          cond: null,
          output: output.slice(),
          ret,
        },
        line,
        vars: frames[frames.length - 1]?.vars ? { ...frames[frames.length - 1].vars } : {},
        say,
        counters: { depth, maxDepth, calls },
        kind,
        tone,
        think,
        exitLink,
        result,
      });
    }

    if (mode === 'return') {
      const v = val.v;
      const sq = v * v;
      const y = sq + 1;
      snap([{ name: 'main', vars: { y: '—' }, active: true }], {
        line: 0,
        say: 'main から実行します。関数は呼ばれたときだけ動きます。',
        kind: 'init',
      });
      calls += 1;
      snap(
        [
          { name: 'main', vars: { y: '—' }, active: false },
          { name: 'square', vars: { x: v }, changed: ['x'], active: true },
        ],
        {
          line: 4,
          say: `square(${v}) を呼びます。引数の ${v} が x にコピーされます。`,
          kind: 'swap',
          tone: 'change',
        }
      );
      snap(
        [
          { name: 'main', vars: { y: '—' }, active: false },
          { name: 'square', vars: { x: v }, active: true },
        ],
        {
          line: 2,
          say: `x × x = ${sq} を計算し、${sq} を返します。`,
          ret: { value: sq, from: 'square' },
        }
      );
      snap([{ name: 'main', vars: { y: '—' }, active: true }], {
        line: 4,
        say: `main に戻ります。square(${v}) が ${sq} に置き換わります。`,
      });
      snap([{ name: 'main', vars: { y }, prevVars: { y: '—' }, changed: ['y'], active: true }], {
        line: 4,
        say: `y ← ${sq} + 1 で y=${y} になります。`,
        kind: 'swap',
        tone: 'change',
      });
      snap([{ name: 'main', vars: { y }, highlight: ['y'], active: true }], {
        line: 5,
        say: `y の値 ${y} を出力します。`,
        output: [String(y)],
      });
      snap([{ name: 'main', vars: { y }, highlight: ['y'], active: true }], {
        line: 5,
        say: '呼び出しは1回、積んだ箱は最大2段でした。',
        output: [String(y)],
        kind: 'done',
        tone: 'done',
        exitLink: RECURSION_EXIT,
        result: { y },
      });
      return steps;
    }

    if (mode === 'scope') {
      const v = val.v;
      const doubled = v * 2;
      snap([{ name: 'main', vars: { x: '—', y: '—' }, active: true }], {
        line: 0,
        say: 'main と f で同じ名前 x を使っても、箱は別々です。',
        kind: 'init',
      });
      snap([{ name: 'main', vars: { x: v, y: '—' }, changed: ['x'], active: true }], {
        line: 5,
        say: `main の x に ${v} を入れます。`,
        kind: 'swap',
        tone: 'change',
      });
      calls += 1;
      snap(
        [
          { name: 'main', vars: { x: v, y: '—' }, active: false },
          { name: 'f', vars: { x: v }, changed: ['x'], active: true },
        ],
        {
          line: 6,
          say: `f(${v}) を呼びます。main の x の値が f の x にコピーされます。`,
          kind: 'swap',
          tone: 'change',
        }
      );
      snap(
        [
          { name: 'main', vars: { x: v, y: '—' }, active: false },
          { name: 'f', vars: { x: doubled }, prevVars: { x: v }, changed: ['x'], active: true },
        ],
        {
          line: 2,
          say: `f の x を ${doubled} にします。main の x とは別の箱です。`,
          think: 'main の x は今いくつ？',
          kind: 'swap',
          tone: 'change',
        }
      );
      snap(
        [
          { name: 'main', vars: { x: v, y: '—' }, active: false },
          { name: 'f', vars: { x: doubled }, active: true },
        ],
        {
          line: 3,
          say: `f は ${doubled} を返して箱を外します。`,
          ret: { value: doubled, from: 'f' },
        }
      );
      snap(
        [{ name: 'main', vars: { x: v, y: doubled }, prevVars: { y: '—' }, changed: ['y'], active: true }],
        {
          line: 6,
          say: `main に戻り、y ← ${doubled} になります。main の x は ${v} のままです。`,
          kind: 'swap',
          tone: 'change',
        }
      );
      snap([{ name: 'main', vars: { x: v, y: doubled }, highlight: ['x', 'y'], active: true }], {
        line: 7,
        say: `x=${v}、y=${doubled} です。関数内の代入は main を変えません。`,
        output: [`x=${v}`, `y=${doubled}`],
        kind: 'done',
        tone: 'done',
        exitLink: RECURSION_EXIT,
        result: { x: v, y: doubled },
      });
      return steps;
    }

    // nested
    const { p, q } = val;
    const s = p + q;
    const r = s * 2;
    snap([{ name: 'main', vars: { r: '—' }, active: true }], {
      line: 0,
      say: '入れ子の関数呼び出しを、内側から順に追います。',
      kind: 'init',
    });
    calls += 1;
    snap(
      [
        { name: 'main', vars: { r: '—' }, active: false },
        { name: 'add', vars: { a: p, b: q }, changed: ['a', 'b'], active: true },
      ],
      {
        line: 6,
        say: `外側の twice より先に、引数の add(${p}, ${q}) を計算します。`,
        kind: 'swap',
        tone: 'change',
      }
    );
    snap(
      [
        { name: 'main', vars: { r: '—' }, active: false },
        { name: 'add', vars: { a: p, b: q }, active: true },
      ],
      {
        line: 2,
        say: `add(${p}, ${q}) は ${s} を返します。`,
        ret: { value: s, from: 'add' },
      }
    );
    calls += 1;
    snap(
      [
        { name: 'main', vars: { r: '—' }, active: false },
        { name: 'twice', vars: { n: s }, changed: ['n'], active: true },
      ],
      {
        line: 6,
        say: `受け取った ${s} を渡して twice(${s}) を呼びます。`,
        kind: 'swap',
        tone: 'change',
      }
    );
    calls += 1;
    snap(
      [
        { name: 'main', vars: { r: '—' }, active: false },
        { name: 'twice', vars: { n: s }, active: false },
        { name: 'add', vars: { a: s, b: s }, changed: ['a', 'b'], active: true },
      ],
      {
        line: 4,
        say: `twice の中から add(${s}, ${s}) を呼び、箱が3段になります。`,
        think: 'この時点で箱は何段積まれている？',
        kind: 'swap',
        tone: 'change',
      }
    );
    snap(
      [
        { name: 'main', vars: { r: '—' }, active: false },
        { name: 'twice', vars: { n: s }, active: false },
        { name: 'add', vars: { a: s, b: s }, active: true },
      ],
      {
        line: 2,
        say: `add(${s}, ${s}) は ${r} を twice へ返します。`,
        ret: { value: r, from: 'add' },
      }
    );
    snap(
      [
        { name: 'main', vars: { r: '—' }, active: false },
        { name: 'twice', vars: { n: s }, active: true },
      ],
      {
        line: 4,
        say: `twice(${s}) も ${r} を main へ返します。`,
        ret: { value: r, from: 'twice' },
      }
    );
    snap([{ name: 'main', vars: { r }, prevVars: { r: '—' }, changed: ['r'], active: true }], {
      line: 6,
      say: `main に戻り、r ← ${r} になります。`,
      kind: 'swap',
      tone: 'change',
    });
    snap([{ name: 'main', vars: { r }, highlight: ['r'], active: true }], {
      line: 7,
      say: `r=${r} を出力します。呼び出し3回、最大3段でした。`,
      output: [String(r)],
      kind: 'done',
      tone: 'done',
      exitLink: RECURSION_EXIT,
      result: { r },
    });
    return steps;
  },

  check(steps, input, mode = 'return') {
    const errors = [];
    const valid = this.validate(input, mode);
    if (!valid.ok) return [valid.error];
    const val = valid.value;
    const last = steps[steps.length - 1];

    if (mode === 'return') {
      if (last.result?.y !== val.v * val.v + 1) errors.push('return result mismatch');
      if (last.counters.maxDepth !== 2) errors.push(`return maxDepth expected 2, got ${last.counters.maxDepth}`);
    } else if (mode === 'scope') {
      if (last.result?.x !== val.v || last.result?.y !== val.v * 2) errors.push('scope result mismatch');
      if (last.counters.maxDepth !== 2) errors.push(`scope maxDepth expected 2, got ${last.counters.maxDepth}`);
      for (let i = 1; i < steps.length; i += 1) {
        const mainFrame = steps[i].state.frames.find((f) => f.name === 'main');
        if (mainFrame && mainFrame.vars.x !== val.v) {
          errors.push(`scope step ${i}: main.x changed to ${mainFrame.vars.x}`);
        }
      }
    } else if (mode === 'nested') {
      if (last.result?.r !== 2 * (val.p + val.q)) errors.push('nested result mismatch');
      if (last.counters.maxDepth !== 3) errors.push(`nested maxDepth expected 3, got ${last.counters.maxDepth}`);
    }

    if (last.counters.depth !== 1) errors.push(`final depth expected 1, got ${last.counters.depth}`);
    for (let i = 1; i < steps.length; i += 1) {
      const diff = Math.abs(steps[i].counters.depth - steps[i - 1].counters.depth);
      if (diff > 1) errors.push(`depth jumped by ${diff} at step ${i}`);
    }
    return errors;
  },
};
