/**
 * W1 シーン3：擬似言語を1行ずつ実行する（変数の値の追跡）
 * 対象：fe-b-0101、クイズ：q93, q94, q95, q96
 */

function createTracer(initVars) {
  const vars = { ...initVars };
  const steps = [];
  let executed = 0;
  let loops = 0;

  function pushStep({
    line,
    say,
    changed = [],
    prevVars = null,
    highlight = [],
    cond = null,
    output = [],
    kind = 'step',
    tone = 'info',
    think = undefined,
    tag = undefined,
  }) {
    steps.push({
      state: {
        frames: [
          {
            name: 'main',
            vars: { ...vars },
            prevVars: prevVars ? { ...prevVars } : undefined,
            changed: changed.slice(),
            highlight: highlight.slice(),
            active: true,
          },
        ],
        cond,
        output: output.slice(),
        ret: null,
      },
      line,
      vars: { ...vars },
      say,
      counters: { executed, loops },
      kind,
      tone,
      think,
      tag,
    });
  }

  return {
    vars,
    steps,
    init(say) {
      pushStep({ line: 0, say, kind: 'init' });
    },
    exec(line, changes, say, extra = {}) {
      const prev = { ...vars };
      const changedKeys = [];
      for (const [k, v] of Object.entries(changes)) {
        vars[k] = v;
        changedKeys.push(k);
      }
      executed += 1;
      if (extra.incLoop) loops += 1;
      pushStep({
        line,
        say,
        changed: changedKeys,
        prevVars: prev,
        cond: extra.cond || null,
        kind: 'swap',
        tone: 'change',
        think: extra.think,
        tag: extra.tag,
      });
    },
    cond(line, text, result, say, extra = {}) {
      executed += 1;
      pushStep({
        line,
        say,
        cond: { text, result },
        kind: 'compare',
        tone: 'info',
        think: extra.think,
        tag: extra.tag,
      });
    },
    done(line, highlight, say, extra = {}) {
      pushStep({
        line,
        say,
        highlight,
        kind: 'done',
        tone: 'done',
        tag: extra.tag || 'done',
      });
    },
  };
}

const PROGRAMS = {
  q93: {
    id: 'q93',
    label: '問93 for文',
    params: { x: { min: 1, max: 6, def: 3 } },
    getCode(p) {
      return [
        `x ← ${p.x}`,
        'y ← 0',
        'i を 1 から x まで 1 ずつ増やしながら繰り返す',
        '  y ← y + i × 2',
        '繰り返し終わり',
      ];
    },
    run(p) {
      const T = createTracer({ x: '—', y: '—', i: '—' });
      T.init('上から1行ずつ実行し、変数の箱の値を追います。');
      T.exec(1, { x: p.x }, `x に ${p.x} を入れます。`);
      T.exec(2, { y: 0 }, 'y に 0 を入れます。');
      let y = 0;
      for (let i = 1; i <= p.x; i += 1) {
        const thinkFor = i === 2 ? '次の行で y はいくつになる？' : i === 3 ? 'この回の後の y は？' : undefined;
        T.exec(
          3,
          { i },
          i === 1
            ? `i=1 から始めます。1 ≤ x=${p.x} なので中に入ります。`
            : `i を ${i} に増やします。${i} ≤ ${p.x} なので続けます。`,
          { incLoop: true, cond: { text: `${i} ≤ ${p.x}`, result: true }, think: thinkFor }
        );
        const prevY = y;
        y = prevY + i * 2;
        T.exec(4, { y }, `y ← ${prevY} + ${i} × 2 で y=${y} になります。`);
      }
      // Do not show i = x + 1 after loop (undefined in IPA pseudo-language)
      T.vars.i = '—';
      T.cond(5, `x に達した`, false, `i=${p.x} の回で x に達したので、繰り返しを終えます。`);
      T.done(5, ['y'], `実行後の y は ${y} です。`);
      return T.steps;
    },
    expect(p) {
      return { y: p.x * (p.x + 1) };
    },
  },

  q94: {
    id: 'q94',
    label: '問94 入れ替え',
    params: { x: { min: 0, max: 99, def: 5 }, y: { min: 0, max: 99, def: 8 } },
    getCode(p) {
      return [
        `x ← ${p.x}`,
        `y ← ${p.y}`,
        't ← x',
        'x ← y',
        'y ← t',
      ];
    },
    run(p) {
      const T = createTracer({ x: '—', y: '—', t: '—' });
      T.init('仮の箱 t を使って、x と y の値を入れ替えます。');
      T.exec(1, { x: p.x }, `x に ${p.x} を入れます。`);
      T.exec(2, { y: p.y }, `y に ${p.y} を入れます。`);
      T.exec(3, { t: p.x }, `x の値 ${p.x} を t に退避します。上書き前の準備です。`);
      T.exec(4, { x: p.y }, `x に y の値 ${p.y} を入れます。`, { think: 'y ← t の後、y はいくつ？' });
      T.exec(5, { y: p.x }, `y に退避した t=${p.x} を入れます。`);
      T.done(5, ['x', 'y'], `x=${p.y}、y=${p.x} に入れ替わりました。`);
      return T.steps;
    },
    expect(p) {
      return { x: p.y, y: p.x };
    },
  },

  q95: {
    id: 'q95',
    label: '問95 if文',
    params: { n: { min: 0, max: 99, def: 17 } },
    getCode(p) {
      return [
        `n ← ${p.n}`,
        'もし n mod 3 = 0 なら',
        '  ans ← "A"',
        'そうでなく もし n mod 3 = 1 なら',
        '  ans ← "B"',
        'そうでないなら',
        '  ans ← "C"',
        'もし終わり',
      ];
    },
    run(p) {
      const rem = p.n % 3;
      const T = createTracer({ n: '—', ans: '—' });
      T.init('3で割った余りによって分岐する処理を追います。');
      T.exec(1, { n: p.n }, `n に ${p.n} を入れます。n mod 3 は3で割った余りです。`);
      T.cond(
        2,
        `${p.n} mod 3 = ${rem}、${rem} = 0`,
        rem === 0,
        rem === 0
          ? `${p.n} を 3 で割った余りは 0 です。最初の分岐に入ります。`
          : `${p.n} を 3 で割った余りは ${rem} です。0 でないので次へ進みます。`,
        { think: rem !== 0 ? `余りが ${rem} のとき、どの分岐に入る？` : undefined }
      );
      let ans;
      if (rem === 0) {
        ans = '"A"';
        T.exec(3, { ans }, '条件が真なので ans ← "A" を実行します。');
      } else {
        T.cond(
          4,
          `${rem} = 1`,
          rem === 1,
          rem === 1
            ? '余りが 1 なので、2つ目の分岐に入ります。'
            : `余りは ${rem} で 1 ではないので、そうでないならへ進みます。`
        );
        if (rem === 1) {
          ans = '"B"';
          T.exec(5, { ans }, '2つ目の条件が真なので ans ← "B" を実行します。');
        } else {
          ans = '"C"';
          T.exec(7, { ans }, 'どれにも当てはまらないので ans ← "C" を実行します。');
        }
      }
      T.done(8, ['ans'], `実行後の ans は ${ans} です。`);
      return T.steps;
    },
    expect(p) {
      const rem = p.n % 3;
      return { ans: rem === 0 ? '"A"' : rem === 1 ? '"B"' : '"C"' };
    },
  },

  q96: {
    id: 'q96',
    label: '問96 while文',
    params: { limit: { min: 2, max: 1000, def: 100 } },
    getCode(p) {
      return [
        'n ← 1',
        'count ← 0',
        `n < ${p.limit} の間繰り返す`,
        '  n ← n × 2',
        '  count ← count + 1',
        '繰り返し終わり',
      ];
    },
    run(p) {
      const T = createTracer({ n: '—', count: '—' });
      T.init(`n を2倍し続け、${p.limit} 以上になる回数を追います。`);
      T.exec(1, { n: 1 }, 'n に 1 を入れます。');
      T.exec(2, { count: 0 }, 'count に 0 を入れます。');
      let n = 1;
      let count = 0;
      const trail = [];
      while (n < p.limit) {
        const condThink = count === 3 ? 'あと何回で抜ける？' : undefined;
        T.cond(3, `${n} < ${p.limit}`, true, `n=${n} < ${p.limit} は真なので中を実行します。`, {
          think: condThink,
        });
        n *= 2;
        trail.push(n);
        T.exec(4, { n }, `n ← n × 2 で n=${n} になります。`, { incLoop: true });
        count += 1;
        T.exec(5, { count }, `count を 1 増やして count=${count} にします。`);
      }
      T.cond(3, `${n} < ${p.limit}`, false, `n=${n} は ${p.limit} 未満ではないので抜けます。`);
      T.done(
        6,
        ['count'],
        trail.length <= 7
          ? `count=${count} です（n は ${trail.join(', ')}）。`
          : `count=${count} です（最後の n は ${n}）。`
      );
      return T.steps;
    },
    expect(p) {
      let n = 1;
      let k = 0;
      while (n < p.limit) {
        n *= 2;
        k += 1;
      }
      return { count: k };
    },
  },
};

export const pseudoTraceScene = {
  slug: 'pseudo-trace',
  title: '擬似言語を1行ずつ実行する（変数の値の追跡）',
  summary: '実行中の行と変数の箱を並べて、どの行でどの値が変わるかを追います。',
  unitIds: ['fe-b-0101'],
  refKeys: ['r-subb-trace'],
  renderer: 'trace',
  layout: 'trace',
  baseIntervalMs: 1300,
  modes: [{ id: 'trace', label: '1行ずつ追跡' }],
  presets: [
    { id: 'q93', label: '問93 for文', input: { program: 'q93', params: { x: 3 } } },
    { id: 'q94', label: '問94 入れ替え', input: { program: 'q94', params: { x: 5, y: 8 } } },
    { id: 'q95', label: '問95 if文', input: { program: 'q95', params: { n: 17 } } },
    { id: 'q96', label: '問96 while文', input: { program: 'q96', params: { limit: 100 } } },
  ],
  cases: {
    q93: { mode: 'trace', input: { program: 'q93', params: { x: 3 } }, focus: 'done' },
    q94: { mode: 'trace', input: { program: 'q94', params: { x: 5, y: 8 } }, focus: 'done' },
    q95: { mode: 'trace', input: { program: 'q95', params: { n: 17 } }, focus: 'done' },
    q96: { mode: 'trace', input: { program: 'q96', params: { limit: 100 } }, focus: 'done' },
  },

  legend: [
    { swatch: 'changed', glyph: '●', label: '値が変わった箱' },
    { swatch: 'range', glyph: '○', label: '条件が真' },
    { swatch: 'min', glyph: '×', label: '条件が偽' },
    { swatch: 'ghost', label: '未設定' },
  ],
  counters: [
    { key: 'executed', label: '実行した行数' },
    { key: 'loops', label: '繰り返し回数' },
  ],

  formatInput(input) {
    if (!input || !input.params) return '';
    const pairs = Object.entries(input.params).map(([k, v]) => `${k}=${v}`);
    return `${input.program}: ${pairs.join(', ')}`;
  },

  inputPlaceholder() {
    return '例: q93: x=4  または  q94: x=5, y=8';
  },

  randomInput() {
    const keys = Object.keys(PROGRAMS);
    const id = keys[Math.floor(Math.random() * keys.length)];
    const spec = PROGRAMS[id];
    const params = {};
    for (const [k, r] of Object.entries(spec.params)) {
      params[k] = r.min + Math.floor(Math.random() * (r.max - r.min + 1));
    }
    return { program: id, params };
  },

  testInputs(rand) {
    const out = [];
    const keys = Object.keys(PROGRAMS);
    for (let i = 0; i < 100; i += 1) {
      const id = keys[i % keys.length];
      const spec = PROGRAMS[id];
      const params = {};
      for (const [k, r] of Object.entries(spec.params)) {
        params[k] = r.min + Math.floor(rand() * (r.max - r.min + 1));
      }
      out.push({ program: id, params });
    }
    return out;
  },

  validate(raw) {
    let program = 'q93';
    let params = {};

    if (typeof raw === 'string') {
      const text = raw.trim();
      if (!text) return { ok: false, error: '入力が空です（例: q93: x=4）' };
      const colonIdx = text.indexOf(':');
      let paramStr = text;
      if (colonIdx > 0) {
        program = text.slice(0, colonIdx).trim();
        paramStr = text.slice(colonIdx + 1).trim();
      } else if (/^q9[3-6]$/.test(text)) {
        program = text;
        paramStr = '';
      } else {
        // Infer program from parameter names
        if (/\blimit\s*=/.test(text)) program = 'q96';
        else if (/\bn\s*=/.test(text)) program = 'q95';
        else if (/\by\s*=/.test(text)) program = 'q94';
        else program = 'q93';
      }
      const spec = PROGRAMS[program];
      if (!spec) return { ok: false, error: '題材は q93 / q94 / q95 / q96 から選んでください' };
      for (const [k, r] of Object.entries(spec.params)) params[k] = r.def;
      if (paramStr) {
        for (const part of paramStr.split(/[,、\s]+/).filter(Boolean)) {
          const kv = part.split('=');
          if (kv.length !== 2) return { ok: false, error: '「変数=数値」の形式で入力してください（例: x=4）' };
          const key = kv[0].trim();
          const num = Number(kv[1].trim());
          if (!(key in spec.params)) return { ok: false, error: `変数 ${key} はこの題材にありません` };
          params[key] = num;
        }
      }
    } else if (raw && typeof raw === 'object') {
      program = raw.program || 'q93';
      params = { ...(raw.params || {}) };
    } else {
      return { ok: false, error: '入力形式が正しくありません' };
    }

    const spec = PROGRAMS[program];
    if (!spec) return { ok: false, error: `未知の題材: ${program}` };
    const cleanParams = {};
    for (const [k, r] of Object.entries(spec.params)) {
      const v = params[k] !== undefined ? Number(params[k]) : r.def;
      if (!Number.isInteger(v) || v < r.min || v > r.max) {
        return { ok: false, error: `${k} は ${r.min}〜${r.max} の整数にしてください` };
      }
      cleanParams[k] = v;
    }
    return { ok: true, value: { program, params: cleanParams } };
  },

  getCode(_mode, input) {
    const id = input?.program && PROGRAMS[input.program] ? input.program : 'q93';
    const spec = PROGRAMS[id];
    const params = {};
    for (const [k, r] of Object.entries(spec.params)) {
      params[k] = input?.params?.[k] ?? r.def;
    }
    return spec.getCode(params);
  },

  generate(input) {
    const valid = this.validate(input);
    if (!valid.ok) throw new Error(valid.error);
    const { program, params } = valid.value;
    return PROGRAMS[program].run(params);
  },

  check(steps, input) {
    const errors = [];
    const valid = this.validate(input);
    if (!valid.ok) return [valid.error];
    const { program, params } = valid.value;
    const spec = PROGRAMS[program];
    const expected = spec.expect(params);
    const codeLen = spec.getCode(params).length;
    const lastVars = steps[steps.length - 1]?.vars || {};

    for (const [k, v] of Object.entries(expected)) {
      if (lastVars[k] !== v) {
        errors.push(`${program}: expected ${k}=${v}, got ${lastVars[k]}`);
      }
    }

    for (let i = 0; i < steps.length; i += 1) {
      const s = steps[i];
      if (s.line < 0 || s.line > codeLen) {
        errors.push(`step ${i}: line ${s.line} out of range 0..${codeLen}`);
      }
      if (s.kind === 'swap') {
        const ch = s.state?.frames?.[0]?.changed || [];
        if (ch.length !== 1) {
          errors.push(`step ${i}: assignment should change exactly 1 var, got ${ch.length}`);
        }
      }
    }
    return errors;
  },
};
