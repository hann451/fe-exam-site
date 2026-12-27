/**
 * シーン定義 1本目：バブルソート（基本版 / 交換0回で打ち切り版）
 * 科目A「探索・整列と計算量」(fe-a-0202) ／ 科目B「探索・整列の手順追跡」(fe-b-0105)
 *
 * 添字は基本情報 科目B 擬似言語に合わせ 1 始まり（a[1]〜a[n]）で表記します。
 */

export const CODE_BASIC = [
  'n ← a の要素数',
  'i を 1 から n - 1 まで 1 ずつ増やす',
  '  j を 1 から n - i まで 1 ずつ増やす',
  '    もし a[j] > a[j + 1] なら',
  '      a[j] と a[j + 1] を交換する',
  '  // 右端 a[n - i + 1] が確定',
  '完了（昇順に整列済み）',
];

export const CODE_EARLY = [
  'n ← a の要素数',
  'i を 1 から n - 1 まで 1 ずつ増やす',
  '  swapped ← 偽',
  '  j を 1 から n - i まで 1 ずつ増やす',
  '    もし a[j] > a[j + 1] なら',
  '      a[j] と a[j + 1] を交換し swapped ← 真',
  '  もし swapped = 偽 なら 打ち切り',
  '完了（昇順に整列済み）',
];

export const bubbleSortScene = {
  slug: 'bubble-sort',
  title: 'バブルソート（隣同士の比較と交換）',
  summary: '隣り合う2つを比べて左が大きければ交換。1パスごとに最大値が右端へ確定します。',
  unitIds: ['fe-a-0202', 'fe-b-0105'],
  refKeys: ['r-complexity', 'r-subb-search-sort'],
  renderer: 'bars',
  modes: [
    { id: 'basic', label: '基本版' },
    { id: 'earlyExit', label: '交換0回で打ち切り' },
  ],
  presets: [
    { id: 'default', label: '例題', input: [5, 3, 8, 1, 4] },
    { id: 'q108', label: '問108（1パス）', input: [5, 2, 4] },
    { id: 'worst', label: '最悪の並び', input: [8, 6, 4, 2, 1] },
    { id: 'sorted', label: '整列済み', input: [1, 2, 4, 6, 8] },
  ],
  cases: {
    q15: { input: [5, 3, 8, 1, 4], mode: 'basic' },
    q108: { input: [5, 2, 4], mode: 'basic' },
  },

  randomInput(length = 5) {
    const pool = [1, 2, 3, 4, 5, 6, 7, 8, 9];
    for (let i = pool.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    return pool.slice(0, length);
  },

  validate(raw) {
    let arr = raw;
    if (typeof raw === 'string') {
      const tokens = raw
        .trim()
        .split(/[\s,、]+/)
        .filter(Boolean);
      if (tokens.length === 0) return { ok: false, error: '数値を2〜8個入力してください（例: 5, 3, 8, 1, 4）' };
      arr = tokens.map((s) => Number(s));
    }
    if (!Array.isArray(arr) || arr.length < 2 || arr.length > 8) {
      return { ok: false, error: '要素数は2〜8個にしてください' };
    }
    for (const v of arr) {
      if (!Number.isInteger(v) || v < 1 || v > 99) {
        return { ok: false, error: '1〜99の整数だけを入力してください' };
      }
    }
    return { ok: true, value: arr.slice() };
  },

  getCode(mode = 'basic') {
    return mode === 'earlyExit' ? CODE_EARLY : CODE_BASIC;
  },

  generate(input, mode = 'basic') {
    const valid = this.validate(input);
    if (!valid.ok) throw new Error(valid.error);
    const a = valid.value.slice();
    const n = a.length;
    const early = mode === 'earlyExit';
    const steps = [];
    const sortedIndices = [];
    let comparisons = 0;
    let swaps = 0;

    steps.push({
      state: a.slice(),
      marks: { comparing: [], swapping: [], sorted: [] },
      pointers: {},
      line: 1,
      vars: { n, i: '—', j: '—', ...(early ? { swapped: '—' } : {}) },
      say: `初期配列 [${a.join(', ')}] から始めます。隣同士を比べて昇順に整列します。`,
      counters: { pass: 0, comparisons: 0, swaps: 0 },
      kind: 'init',
    });

    for (let i = 1; i <= n - 1; i += 1) {
      let swappedInPass = false;
      for (let j = 1; j <= n - i; j += 1) {
        const leftIdx = j - 1;
        const rightIdx = j;
        comparisons += 1;
        const needSwap = a[leftIdx] > a[rightIdx];

        steps.push({
          state: a.slice(),
          marks: {
            comparing: [leftIdx, rightIdx],
            swapping: [],
            sorted: sortedIndices.slice(),
          },
          pointers: { j: leftIdx, 'j+1': rightIdx },
          line: early ? 5 : 4,
          vars: {
            n,
            i,
            j,
            'a[j]': a[leftIdx],
            'a[j+1]': a[rightIdx],
            ...(early ? { swapped: swappedInPass ? '真' : '偽' } : {}),
          },
          say: needSwap
            ? `a[${j}]=${a[leftIdx]} と a[${j + 1}]=${a[rightIdx]} を比較：左が大きいので交換します。`
            : `a[${j}]=${a[leftIdx]} と a[${j + 1}]=${a[rightIdx]} を比較：そのままにします。`,
          counters: { pass: i, comparisons, swaps },
          kind: 'compare',
        });

        if (needSwap) {
          [a[leftIdx], a[rightIdx]] = [a[rightIdx], a[leftIdx]];
          swaps += 1;
          swappedInPass = true;
          steps.push({
            state: a.slice(),
            marks: {
              comparing: [],
              swapping: [leftIdx, rightIdx],
              sorted: sortedIndices.slice(),
            },
            pointers: { j: leftIdx, 'j+1': rightIdx },
            line: early ? 6 : 5,
            vars: {
              n,
              i,
              j,
              'a[j]': a[leftIdx],
              'a[j+1]': a[rightIdx],
              ...(early ? { swapped: '真' } : {}),
            },
            say: `交換しました → [${a.join(', ')}]`,
            counters: { pass: i, comparisons, swaps },
            kind: 'swap',
          });
        }
      }

      const fixedIdx = n - i;
      sortedIndices.push(fixedIdx);

      if (early && !swappedInPass) {
        const allSorted = Array.from({ length: n }, (_, idx) => idx);
        steps.push({
          state: a.slice(),
          marks: { comparing: [], swapping: [], sorted: allSorted },
          pointers: {},
          line: 7,
          vars: { n, i, j: '—', swapped: '偽' },
          say: `パス${i}で交換が0回でした。すでに整列済みなので打ち切ります。`,
          counters: { pass: i, comparisons, swaps },
          kind: 'done',
          passCompleted: i,
        });
        return steps;
      }

      steps.push({
        state: a.slice(),
        marks: { comparing: [], swapping: [], sorted: sortedIndices.slice() },
        pointers: {},
        line: early ? 7 : 6,
        vars: { n, i, j: '—', ...(early ? { swapped: swappedInPass ? '真' : '偽' } : {}) },
        say: `パス${i}終了：右端 a[${fixedIdx + 1}]=${a[fixedIdx]} が確定しました（配列 [${a.join(', ')}]）。`,
        counters: { pass: i, comparisons, swaps },
        kind: 'pass-end',
        passCompleted: i,
      });
    }

    const allSorted = Array.from({ length: n }, (_, idx) => idx);
    steps.push({
      state: a.slice(),
      marks: { comparing: [], swapping: [], sorted: allSorted },
      pointers: {},
      line: early ? 8 : 7,
      vars: { n, i: '完了', j: '—', ...(early ? { swapped: '—' } : {}) },
      say: `整列完了：[${a.join(', ')}]（比較 ${comparisons}回・交換 ${swaps}回）`,
      counters: { pass: n - 1, comparisons, swaps },
      kind: 'done',
    });

    return steps;
  },

  check(steps, input, mode = 'basic') {
    const errors = [];
    const n = input.length;
    if (!Array.isArray(steps) || steps.length < 2) {
      return ['steps must have at least 2 entries'];
    }
    const first = steps[0].state;
    const last = steps[steps.length - 1].state;
    if (JSON.stringify(first) !== JSON.stringify(input)) {
      errors.push(`initial state mismatch: got ${JSON.stringify(first)} expected ${JSON.stringify(input)}`);
    }
    const expectedSorted = input.slice().sort((x, y) => x - y);
    if (JSON.stringify(last) !== JSON.stringify(expectedSorted)) {
      errors.push(`final state not sorted: got ${JSON.stringify(last)} expected ${JSON.stringify(expectedSorted)}`);
    }
    let prevCmp = -1;
    let prevSwp = -1;
    for (let idx = 0; idx < steps.length; idx += 1) {
      const s = steps[idx];
      if (!s.say || typeof s.say !== 'string') errors.push(`step ${idx} missing say`);
      if (s.counters.comparisons < prevCmp) errors.push(`step ${idx} comparisons decreased`);
      if (s.counters.swaps < prevSwp) errors.push(`step ${idx} swaps decreased`);
      prevCmp = s.counters.comparisons;
      prevSwp = s.counters.swaps;
    }
    const finalCounters = steps[steps.length - 1].counters;
    if (mode === 'basic') {
      const expectedCmp = (n * (n - 1)) / 2;
      if (finalCounters.comparisons !== expectedCmp) {
        errors.push(`basic mode comparisons mismatch: got ${finalCounters.comparisons} expected ${expectedCmp}`);
      }
    }
    if (mode === 'earlyExit' && JSON.stringify(input) === JSON.stringify(expectedSorted)) {
      if (finalCounters.comparisons !== n - 1 || finalCounters.swaps !== 0) {
        errors.push(
          `earlyExit on sorted input should do ${n - 1} comparisons and 0 swaps, got ${finalCounters.comparisons}/${finalCounters.swaps}`
        );
      }
    }
    // Verify quiz Q108 exact 1-pass result: [5, 2, 4] -> [2, 4, 5]
    if (JSON.stringify(input) === JSON.stringify([5, 2, 4])) {
      const pass1 = steps.find((s) => s.passCompleted === 1);
      if (!pass1 || JSON.stringify(pass1.state) !== JSON.stringify([2, 4, 5])) {
        errors.push(`Q108 1-pass check failed: got ${JSON.stringify(pass1?.state)}`);
      }
    }
    return errors;
  },
};
