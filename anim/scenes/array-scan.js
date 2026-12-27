/**
 * W1 シーン2：配列と文字列の走査（添字 i の動き）
 * 対象：fe-b-0102、クイズ：q98, q99, q100, q101
 */

export const arrayScanScene = {
  slug: 'array-scan',
  title: '配列と文字列の走査（添字 i の動き）',
  summary: '添字 i を1から順に動かし、合計・最大値・文字の数え上げを1要素ずつ追います。',
  unitIds: ['fe-b-0102'],
  refKeys: ['r-subb-array'],
  renderer: 'cells',
  modes: [
    { id: 'sum', label: '合計' },
    { id: 'max', label: '最大値' },
    { id: 'count', label: '文字を数える' },
    { id: 'diag', label: '2次元の対角' },
  ],
  presets: [
    { id: 'q98', label: '問98', input: { arr: [4, 7, 2, 9, 5] }, modes: ['sum'] },
    { id: 'q99', label: '問99', input: { arr: [3, 9, 6, 12, 8] }, modes: ['max'] },
    { id: 'banana', label: '例題', input: { s: 'banana', c: 'a' }, modes: ['count'] },
    { id: 'q101', label: '問101', input: { grid: [[1, 2], [3, 4]] }, modes: ['diag'] },
    { id: 'd3', label: '3×3', input: { grid: [[2, 0, 1], [4, 5, 3], [7, 8, 6]] }, modes: ['diag'] },
  ],
  cases: {
    q98: { mode: 'sum', input: { arr: [4, 7, 2, 9, 5] }, focus: 'done' },
    q99: { mode: 'max', input: { arr: [3, 9, 6, 12, 8] }, focus: 'done' },
    q100: { mode: 'sum', input: { arr: [4, 7, 2, 9, 5] }, focus: 'last' },
    q101: { mode: 'diag', input: { grid: [[1, 2], [3, 4]] }, focus: 'done' },
  },

  legend(mode) {
    if (mode === 'sum') {
      return [
        { swatch: 'active', label: 'いま見ている a[i]' },
        { swatch: 'sorted', glyph: '✓', label: '加算済み' },
        { swatch: 'ghost', label: 'a[0] は無い' },
      ];
    }
    if (mode === 'max') {
      return [
        { swatch: 'active', label: '比較中' },
        { swatch: 'min', glyph: '★', label: '現在の最大' },
        { swatch: 'sorted', glyph: '✓', label: '確認済み' },
      ];
    }
    if (mode === 'count') {
      return [
        { swatch: 'active', label: '確認中' },
        { swatch: 'changed', glyph: '●', label: '一致した文字' },
        { swatch: 'sorted', glyph: '✓', label: '確認済み' },
      ];
    }
    return [
      { swatch: 'active', label: '対角の要素' },
      { swatch: 'sorted', glyph: '✓', label: '加算済み' },
    ];
  },

  counters(mode) {
    if (mode === 'max') {
      return [
        { key: 'comparisons', label: '比較回数' },
        { key: 'updates', label: '更新回数' },
      ];
    }
    return [
      { key: 'i', label: '添字 i' },
      { key: 'visits', label: '見た要素数' },
    ];
  },

  formatInput(input, mode) {
    if (!input) return '';
    if (mode === 'count') return `${input.s || ''} / ${input.c || ''}`;
    if (mode === 'diag') return (input.grid || []).map((row) => row.join(', ')).join(' / ');
    return Array.isArray(input.arr) ? input.arr.join(', ') : '';
  },

  inputPlaceholder(mode) {
    if (mode === 'count') return '例: banana / a';
    if (mode === 'diag') return '例: 1, 2 / 3, 4';
    return '例: 4, 7, 2, 9, 5';
  },

  randomInput(mode = 'sum') {
    if (mode === 'count') {
      const words = ['banana', 'apple', 'program', 'stack', 'queue', 'binary'];
      const s = words[Math.floor(Math.random() * words.length)];
      const c = s[Math.floor(Math.random() * s.length)];
      return { s, c };
    }
    if (mode === 'diag') {
      const dim = Math.random() < 0.5 ? 2 : 3;
      const grid = Array.from({ length: dim }, () =>
        Array.from({ length: dim }, () => Math.floor(Math.random() * 10))
      );
      return { grid };
    }
    const len = 4 + Math.floor(Math.random() * 3);
    const arr = Array.from({ length: len }, () => 1 + Math.floor(Math.random() * 20));
    return { arr };
  },

  testInputs(rand, mode) {
    const out = [];
    const letters = 'abcdef';
    for (let r = 0; r < 100; r += 1) {
      if (mode === 'count') {
        const len = 2 + Math.floor(rand() * 7);
        let s = '';
        for (let k = 0; k < len; k += 1) s += letters[Math.floor(rand() * letters.length)];
        const c = letters[Math.floor(rand() * letters.length)];
        out.push({ s, c });
      } else if (mode === 'diag') {
        const dim = r % 2 === 0 ? 2 : 3;
        const grid = Array.from({ length: dim }, () =>
          Array.from({ length: dim }, () => Math.floor(rand() * 20))
        );
        out.push({ grid });
      } else {
        const len = 2 + Math.floor(rand() * 7);
        const arr = Array.from({ length: len }, () => Math.floor(rand() * 50));
        out.push({ arr });
      }
    }
    return out;
  },

  validate(raw, mode = 'sum') {
    if (mode === 'count') {
      let s;
      let c;
      if (typeof raw === 'string') {
        const parts = raw.split('/');
        if (parts.length !== 2) return { ok: false, error: '文字列と探す1文字を「/」で区切ってください（例: banana / a）' };
        s = parts[0].trim();
        c = parts[1].trim();
      } else if (raw && typeof raw === 'object') {
        s = String(raw.s ?? '').trim();
        c = String(raw.c ?? '').trim();
      } else {
        return { ok: false, error: '文字列を入力してください' };
      }
      if (s.length < 2 || s.length > 10) return { ok: false, error: '文字列は2〜10文字にしてください' };
      if (c.length !== 1) return { ok: false, error: '数える文字は1文字にしてください' };
      return { ok: true, value: { s, c } };
    }

    if (mode === 'diag') {
      let grid;
      if (typeof raw === 'string') {
        const rows = raw.split('/').map((r) =>
          r.trim().split(/[\s,、]+/).filter(Boolean).map(Number)
        );
        grid = rows;
      } else if (raw && Array.isArray(raw.grid)) {
        grid = raw.grid.map((r) => r.slice());
      } else {
        return { ok: false, error: '2×2か3×3の行列を入力してください（例: 1, 2 / 3, 4）' };
      }
      const dim = grid.length;
      if (dim !== 2 && dim !== 3) return { ok: false, error: '2×2または3×3にしてください' };
      for (const row of grid) {
        if (!Array.isArray(row) || row.length !== dim) return { ok: false, error: '各行の個数を揃えてください' };
        for (const v of row) {
          if (!Number.isInteger(v) || v < 0 || v > 99) return { ok: false, error: '0〜99の整数にしてください' };
        }
      }
      return { ok: true, value: { grid } };
    }

    let arr;
    if (typeof raw === 'string') {
      arr = raw.trim().split(/[\s,、]+/).filter(Boolean).map(Number);
    } else if (raw && Array.isArray(raw.arr)) {
      arr = raw.arr.slice();
    } else {
      return { ok: false, error: '配列を入力してください（例: 4, 7, 2, 9, 5）' };
    }
    if (arr.length < 2 || arr.length > 8) return { ok: false, error: '要素数は2〜8個にしてください' };
    for (const v of arr) {
      if (!Number.isInteger(v) || v < 0 || v > 99) return { ok: false, error: '0〜99の整数にしてください' };
    }
    return { ok: true, value: { arr } };
  },

  getCode(mode = 'sum', input = null) {
    if (mode === 'sum') {
      const n = input?.arr?.length || 5;
      return [
        'sum ← 0',
        `i を 1 から ${n} まで 1 ずつ増やしながら繰り返す`,
        '  sum ← sum + a[i]',
        '繰り返し終わり',
      ];
    }
    if (mode === 'max') {
      const n = input?.arr?.length || 5;
      return [
        'max ← a[1]',
        `i を 2 から ${n} まで 1 ずつ増やしながら繰り返す`,
        '  もし a[i] > max なら',
        '    max ← a[i]',
        '  もし終わり',
        '繰り返し終わり',
      ];
    }
    if (mode === 'count') {
      const n = input?.s?.length || 6;
      const ch = input?.c || 'a';
      return [
        'count ← 0',
        `i を 1 から ${n} まで 1 ずつ増やしながら繰り返す`,
        `  もし s[i] = "${ch}" なら`,
        '    count ← count + 1',
        '  もし終わり',
        '繰り返し終わり',
      ];
    }
    const dim = input?.grid?.length || 2;
    return [
      'sum ← 0',
      `i を 1 から ${dim} まで 1 ずつ増やしながら繰り返す`,
      '  sum ← sum + a[i][i]',
      '繰り返し終わり',
    ];
  },

  generate(input, mode = 'sum') {
    const valid = this.validate(input, mode);
    if (!valid.ok) throw new Error(valid.error);
    const val = valid.value;
    const steps = [];

    if (mode === 'sum') {
      const a = val.arr;
      const n = a.length;
      const visited = [];
      let sum = 0;

      steps.push({
        state: { kind: '1d', cells: a, name: 'a' },
        marks: { ghost: true, visited: [] },
        agg: { label: 'sum', value: '—' },
        line: 0,
        vars: { n, i: '—', sum: '—' },
        say: `配列 a の添字は1から始まります。a[1]〜a[${n}] を足します。`,
        counters: { i: 0, visits: 0 },
        kind: 'init',
      });
      steps.push({
        state: { kind: '1d', cells: a, name: 'a' },
        marks: { ghost: true, visited: [] },
        agg: { label: 'sum', value: 0, prev: '—' },
        line: 1,
        vars: { n, i: '—', sum: 0 },
        say: 'sum ← 0 で、合計を入れる箱を空にします。',
        counters: { i: 0, visits: 0 },
        kind: 'step',
      });

      for (let i = 1; i <= n; i += 1) {
        const stLook = {
          state: { kind: '1d', cells: a, name: 'a' },
          marks: { ghost: true, active: i - 1, visited: visited.slice() },
          agg: { label: 'sum', value: sum },
          line: 2,
          vars: { n, i, 'a[i]': a[i - 1], sum },
          say: `i=${i} です。a[${i}]=${a[i - 1]} を見ます。`,
          counters: { i, visits: i },
          kind: 'compare',
        };
        if (i === 1) stLook.think = '最後に見る要素の添字は？';
        if (i === 4) stLook.think = 'この時点の sum は？';
        if (i === n) stLook.tag = 'last';
        steps.push(stLook);

        const prev = sum;
        sum += a[i - 1];
        visited.push(i - 1);
        steps.push({
          state: { kind: '1d', cells: a, name: 'a' },
          marks: { ghost: true, active: i - 1, visited: visited.slice() },
          agg: { label: 'sum', value: sum, prev },
          line: 3,
          vars: { n, i, 'a[i]': a[i - 1], sum },
          say: `sum ← ${prev} + ${a[i - 1]} で sum=${sum} になります。`,
          counters: { i, visits: i },
          kind: 'swap',
          tone: 'change',
        });
      }

      steps.push({
        state: { kind: '1d', cells: a, name: 'a' },
        marks: { ghost: true, visited: visited.slice() },
        agg: { label: 'sum', value: sum },
        line: 4,
        vars: { n, sum },
        say: `繰り返しが終わりました。sum=${sum}、最後は a[${n}] です。`,
        counters: { i: n, visits: n },
        kind: 'done',
        tone: 'done',
        tag: 'done',
        result: sum,
      });
      return steps;
    }

    if (mode === 'max') {
      const a = val.arr;
      const n = a.length;
      const visited = [0];
      let best = a[0];
      let bestIdx = 0;
      let comparisons = 0;
      let updates = 0;

      steps.push({
        state: { kind: '1d', cells: a, name: 'a' },
        marks: { visited: [] },
        agg: { label: 'max', value: '—' },
        line: 0,
        vars: { n, i: '—', max: '—' },
        say: `a[1]〜a[${n}] から最大値を探します。`,
        counters: { comparisons: 0, updates: 0 },
        kind: 'init',
      });
      steps.push({
        state: { kind: '1d', cells: a, name: 'a' },
        marks: { best: 0, visited: [0] },
        agg: { label: 'max', value: best, prev: '—' },
        line: 1,
        vars: { n, i: '—', max: best },
        say: `max ← a[1]=${best} を仮の最大値にします。`,
        think: 'なぜ i は 2 から始まるのか？',
        counters: { comparisons: 0, updates: 0 },
        kind: 'swap',
        tone: 'change',
      });

      for (let i = 2; i <= n; i += 1) {
        comparisons += 1;
        const isGreater = a[i - 1] > best;
        visited.push(i - 1);
        steps.push({
          state: { kind: '1d', cells: a, name: 'a' },
          marks: { active: i - 1, best: bestIdx, visited: visited.slice() },
          agg: { label: 'max', value: best },
          line: 3,
          vars: { i, 'a[i]': a[i - 1], max: best },
          say: isGreater
            ? `a[${i}]=${a[i - 1]} > max=${best} なので真です。`
            : `a[${i}]=${a[i - 1]} > max=${best} は偽なので何もしません。`,
          counters: { comparisons, updates },
          kind: 'compare',
        });
        if (isGreater) {
          const prev = best;
          best = a[i - 1];
          bestIdx = i - 1;
          updates += 1;
          steps.push({
            state: { kind: '1d', cells: a, name: 'a' },
            marks: { active: i - 1, best: bestIdx, visited: visited.slice() },
            agg: { label: 'max', value: best, prev },
            line: 4,
            vars: { i, 'a[i]': a[i - 1], max: best },
            say: `max ← ${best} にして、★を a[${i}] に移します。`,
            counters: { comparisons, updates },
            kind: 'swap',
            tone: 'change',
          });
        }
      }

      steps.push({
        state: { kind: '1d', cells: a, name: 'a' },
        marks: { best: bestIdx, visited: visited.slice() },
        agg: { label: 'max', value: best },
        line: 6,
        vars: { n, max: best },
        say: `繰り返しが終わりました。max=${best} です。`,
        counters: { comparisons, updates },
        kind: 'done',
        tone: 'done',
        tag: 'done',
        result: best,
      });
      return steps;
    }

    if (mode === 'count') {
      const chars = Array.from(val.s);
      const target = val.c;
      const n = chars.length;
      const visited = [];
      const hits = [];
      let count = 0;

      steps.push({
        state: { kind: '1d', cells: chars, name: 's' },
        marks: { visited: [], hit: [] },
        agg: { label: 'count', value: 0 },
        line: 1,
        vars: { n, c: `"${target}"`, i: '—', count: 0 },
        say: `文字列も1文字目を s[1] と数えます。"${target}" を数えます。`,
        counters: { i: 0, visits: 0 },
        kind: 'init',
      });

      for (let i = 1; i <= n; i += 1) {
        const ch = chars[i - 1];
        const eq = ch === target;
        visited.push(i - 1);
        steps.push({
          state: { kind: '1d', cells: chars, name: 's' },
          marks: { active: i - 1, visited: visited.slice(), hit: hits.slice() },
          agg: { label: 'count', value: count },
          line: 3,
          vars: { i, 's[i]': `"${ch}"`, count },
          say: eq
            ? `s[${i}]="${ch}" は "${target}" と一致します。`
            : `s[${i}]="${ch}" は "${target}" と一致しません。`,
          counters: { i, visits: i },
          kind: 'compare',
        });
        if (eq) {
          const prev = count;
          count += 1;
          hits.push(i - 1);
          steps.push({
            state: { kind: '1d', cells: chars, name: 's' },
            marks: { active: i - 1, visited: visited.slice(), hit: hits.slice() },
            agg: { label: 'count', value: count, prev },
            line: 4,
            vars: { i, 's[i]': `"${ch}"`, count },
            say: `count ← ${prev} + 1 で count=${count} になります。`,
            counters: { i, visits: i },
            kind: 'swap',
            tone: 'change',
          });
        }
      }

      steps.push({
        state: { kind: '1d', cells: chars, name: 's' },
        marks: { visited: visited.slice(), hit: hits.slice() },
        agg: { label: 'count', value: count },
        line: 6,
        vars: { n, count },
        say: `繰り返しが終わりました。count=${count} です。`,
        counters: { i: n, visits: n },
        kind: 'done',
        tone: 'done',
        tag: 'done',
        result: count,
      });
      return steps;
    }

    // diag
    const grid = val.grid;
    const dim = grid.length;
    const visited = [];
    let sum = 0;

    steps.push({
      state: { kind: '2d', grid, name: 'a' },
      marks: { diag: true, visited: [] },
      agg: { label: 'sum', value: 0 },
      line: 1,
      vars: { i: '—', sum: 0 },
      say: `対角の要素 a[1][1]〜a[${dim}][${dim}] を足します。`,
      counters: { i: 0, visits: 0 },
      kind: 'init',
    });

    for (let i = 1; i <= dim; i += 1) {
      const v = grid[i - 1][i - 1];
      const prev = sum;
      sum += v;
      visited.push([i - 1, i - 1]);
      steps.push({
        state: { kind: '2d', grid, name: 'a' },
        marks: { diag: true, active: [i - 1, i - 1], visited: visited.slice() },
        agg: { label: 'sum', value: sum, prev },
        line: 3,
        vars: { i, 'a[i][i]': v, sum },
        say: `i=${i} なので a[${i}][${i}]=${v} を足し、sum=${sum} になります。`,
        counters: { i, visits: i },
        kind: 'swap',
        tone: 'change',
      });
    }

    steps.push({
      state: { kind: '2d', grid, name: 'a' },
      marks: { diag: true, visited: visited.slice() },
      agg: { label: 'sum', value: sum },
      line: 4,
      vars: { sum },
      say: `繰り返しが終わりました。対角の合計 sum=${sum} です。`,
      counters: { i: dim, visits: dim },
      kind: 'done',
      tone: 'done',
      tag: 'done',
      result: sum,
    });
    return steps;
  },

  check(steps, input, mode = 'sum') {
    const errors = [];
    const valid = this.validate(input, mode);
    if (!valid.ok) return [valid.error];
    const val = valid.value;
    const last = steps[steps.length - 1];

    if (mode === 'sum') {
      const exp = val.arr.reduce((acc, v) => acc + v, 0);
      if (last.result !== exp) errors.push(`sum mismatch: got ${last.result} expected ${exp}`);
    } else if (mode === 'max') {
      const exp = Math.max(...val.arr);
      if (last.result !== exp) errors.push(`max mismatch: got ${last.result} expected ${exp}`);
    } else if (mode === 'count') {
      const exp = Array.from(val.s).filter((ch) => ch === val.c).length;
      if (last.result !== exp) errors.push(`count mismatch: got ${last.result} expected ${exp}`);
    } else if (mode === 'diag') {
      let exp = 0;
      for (let k = 0; k < val.grid.length; k += 1) exp += val.grid[k][k];
      if (last.result !== exp) errors.push(`diag mismatch: got ${last.result} expected ${exp}`);
    }

    // Check sequential i and no [0] in non-ghost captions
    let prevI = mode === 'max' ? 1 : 0;
    for (const s of steps) {
      if (typeof s.vars?.i === 'number') {
        if (s.vars.i < prevI || s.vars.i > prevI + 1) {
          errors.push(`i jumped from ${prevI} to ${s.vars.i}`);
        }
        prevI = s.vars.i;
      }
      if (/\[0\]/.test(s.say)) {
        errors.push(`say contains [0]: ${s.say}`);
      }
    }
    return errors;
  },
};
