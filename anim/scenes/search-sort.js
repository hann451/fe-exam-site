/**
 * W1 シーン1：探索と整列の手順（線形・番兵・2分探索・選択・挿入）
 * 対象：fe-b-0105 / fe-a-0202、クイズ：q106, q107, q14
 */

const CODE = {
  linear: [
    'i ← 1',
    'i ≤ n かつ a[i] ≠ x の間繰り返す',
    '  i ← i + 1',
    '繰り返し終わり',
    'もし i ≤ n なら a[i] が見つかった',
    'そうでないなら 見つからない',
  ],
  sentinel: [
    'a[n + 1] ← x　（番兵を置く）',
    'i ← 1',
    'a[i] ≠ x の間繰り返す',
    '  i ← i + 1',
    '繰り返し終わり',
    'もし i ≤ n なら 見つかった',
    'そうでないなら 見つからない',
  ],
  binary: [
    'lo ← 1、hi ← n',
    'lo ≤ hi の間繰り返す',
    '  mid ← (lo + hi) ÷ 2 の商',
    '  もし a[mid] = x なら 見つかった',
    '  そうでなく もし a[mid] < x なら',
    '    lo ← mid + 1',
    '  そうでないなら hi ← mid − 1',
    '繰り返し終わり（見つからない）',
  ],
  selection: [
    'i を 1 から n − 1 まで 1 ずつ増やす',
    '  min ← i',
    '  j を i + 1 から n まで 1 ずつ増やす',
    '    もし a[j] < a[min] なら min ← j',
    '  a[i] と a[min] を交換する',
    '完了（昇順に整列済み）',
  ],
  insertion: [
    'i を 2 から n まで 1 ずつ増やす',
    '  x ← a[i]　（手に持つ）',
    '  j ← i − 1',
    '  j ≥ 1 かつ a[j] > x の間繰り返す',
    '    a[j + 1] ← a[j]、j ← j − 1',
    '  a[j + 1] ← x　（差し込む）',
    '完了（昇順に整列済み）',
  ],
};

function expandArr(arr) {
  if (arr === 'range:1-1000') {
    return Array.from({ length: 1000 }, (_, i) => i + 1);
  }
  return Array.isArray(arr) ? arr.slice() : null;
}

function isSearchMode(mode) {
  return mode === 'linear' || mode === 'sentinel' || mode === 'binary';
}

export const searchSortScene = {
  slug: 'search-sort',
  title: '探索と整列の手順（線形・番兵・2分探索・選択・挿入）',
  summary: '探す・並べ替えるときに、どこを比べてどう動かすかを1手ずつ追います。',
  unitIds: ['fe-b-0105', 'fe-a-0202'],
  refKeys: ['r-subb-search-sort', 'r-linear-search', 'r-complexity'],
  renderer: 'bars',
  noteLink: { href: 'bubble-sort.html', label: 'バブルソートは別ページ →' },
  modes: [
    { id: 'linear', label: '線形探索' },
    { id: 'sentinel', label: '番兵付き' },
    { id: 'binary', label: '2分探索' },
    { id: 'selection', label: '選択ソート' },
    { id: 'insertion', label: '挿入ソート' },
  ],
  presets: [
    { id: 'lin-found', label: '例題（見つかる）', input: { arr: [7, 3, 9, 4, 6], x: 4 }, modes: ['linear', 'sentinel'] },
    { id: 'lin-miss', label: '見つからない', input: { arr: [7, 3, 9, 4, 6], x: 5 }, modes: ['linear', 'sentinel'] },
    { id: 'bin-found', label: '例題（見つかる）', input: { arr: [1, 3, 4, 6, 8, 9, 11], x: 11 }, modes: ['binary'] },
    { id: 'bin-miss', label: '見つからない', input: { arr: [1, 3, 4, 6, 8, 9, 11], x: 5 }, modes: ['binary'] },
    { id: 'bin-1000', label: '問107（1,000件）', input: { arr: 'range:1-1000', x: 1000 }, modes: ['binary'] },
    { id: 'sort-ex', label: '例題', input: { arr: [5, 3, 8, 1, 4] }, modes: ['selection', 'insertion'] },
    { id: 'sort-worst', label: '逆順', input: { arr: [8, 6, 4, 2, 1] }, modes: ['selection', 'insertion'] },
    { id: 'sort-sorted', label: '整列済み', input: { arr: [1, 2, 4, 6, 8] }, modes: ['selection', 'insertion'] },
  ],
  cases: {
    q106: { mode: 'linear', input: { arr: [7, 3, 9, 4, 6], x: 4 }, focus: 'found' },
    q107: { mode: 'binary', input: { arr: 'range:1-1000', x: 1000 }, focus: 'q107' },
    q14: { mode: 'binary', input: { arr: [1, 3, 4, 6, 8, 9, 11], x: 11 }, focus: 'found' },
  },

  legend(mode) {
    if (mode === 'linear') {
      return [
        { swatch: 'compare', glyph: '比', label: '比較中' },
        { swatch: 'discard', glyph: '×', label: '不一致' },
        { swatch: 'found', glyph: '◎', label: '見つかった' },
      ];
    }
    if (mode === 'sentinel') {
      return [
        { swatch: 'compare', glyph: '比', label: '比較中' },
        { swatch: 'ghost', glyph: '番', label: '番兵' },
        { swatch: 'found', glyph: '◎', label: '見つかった' },
      ];
    }
    if (mode === 'binary') {
      return [
        { swatch: 'range', label: '探索範囲' },
        { swatch: 'compare', glyph: '比', label: '中央と比較' },
        { swatch: 'discard', glyph: '×', label: '除外' },
        { swatch: 'found', glyph: '◎', label: '見つかった' },
      ];
    }
    if (mode === 'selection') {
      return [
        { swatch: 'min', glyph: '★', label: '最小候補' },
        { swatch: 'compare', glyph: '比', label: '比較中' },
        { swatch: 'swap', glyph: '⇄', label: '交換' },
        { swatch: 'sorted', glyph: '✓', label: '確定' },
      ];
    }
    return [
      { swatch: 'changed', label: '手に持つ x' },
      { swatch: 'compare', glyph: '比', label: '比較中' },
      { swatch: 'swap', glyph: '→', label: '右へずらす' },
      { swatch: 'sorted', glyph: '✓', label: '整列済み' },
    ];
  },

  counters(mode) {
    if (mode === 'linear' || mode === 'sentinel') {
      return [
        { key: 'comparisons', label: '値の比較' },
        { key: 'rangeChecks', label: '範囲の確認' },
      ];
    }
    if (mode === 'binary') {
      return [
        { key: 'comparisons', label: '比較回数' },
        { key: 'remaining', label: '残りの件数' },
      ];
    }
    if (mode === 'selection') {
      return [
        { key: 'pass', label: 'パス' },
        { key: 'comparisons', label: '比較回数' },
        { key: 'swaps', label: '交換回数' },
      ];
    }
    return [
      { key: 'comparisons', label: '比較回数' },
      { key: 'moves', label: 'ずらした回数' },
    ];
  },

  formatInput(input, mode) {
    if (!input) return '';
    if (input.arr === 'range:1-1000') return `range:1-1000 / ${input.x}`;
    const arrStr = Array.isArray(input.arr) ? input.arr.join(', ') : '';
    return isSearchMode(mode) ? `${arrStr} / ${input.x}` : arrStr;
  },

  inputPlaceholder(mode) {
    return isSearchMode(mode) ? '例: 7, 3, 9, 4, 6 / 4' : '例: 5, 3, 8, 1, 4';
  },

  randomInput(mode = 'linear') {
    const len = mode === 'binary' ? 7 : 5;
    const pool = Array.from({ length: 18 }, (_, i) => i + 1);
    for (let i = pool.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    const arr = pool.slice(0, len);
    if (mode === 'binary') arr.sort((a, b) => a - b);
    if (isSearchMode(mode)) {
      const hit = Math.random() < 0.7;
      const x = hit ? arr[Math.floor(Math.random() * arr.length)] : 19;
      return { arr, x };
    }
    return { arr };
  },

  testInputs(rand, mode) {
    const out = [];
    for (let r = 0; r < 100; r += 1) {
      const len = 2 + Math.floor(rand() * 7);
      const arr = Array.from({ length: len }, () => 1 + Math.floor(rand() * 30));
      if (mode === 'binary' && r % 5 !== 0) arr.sort((a, b) => a - b);
      if (isSearchMode(mode)) {
        const x = r % 3 === 0 ? 99 : arr[Math.floor(rand() * len)];
        out.push({ arr, x });
      } else {
        out.push({ arr });
      }
    }
    return out;
  },

  validate(raw, mode = 'linear') {
    let arrRaw;
    let xVal;

    if (typeof raw === 'string') {
      const trimmed = raw.trim();
      if (!trimmed) {
        return { ok: false, error: '入力が空です。' + this.inputPlaceholder(mode) };
      }
      if (isSearchMode(mode)) {
        const parts = trimmed.split('/');
        if (parts.length !== 2) {
          return { ok: false, error: '配列と探す値を「/」で区切ってください（例: 7, 3, 9, 4, 6 / 4）' };
        }
        const left = parts[0].trim();
        arrRaw = left === 'range:1-1000'
          ? 'range:1-1000'
          : left.split(/[\s,、]+/).filter(Boolean).map(Number);
        xVal = Number(parts[1].trim());
      } else {
        const left = trimmed.split('/')[0].trim();
        arrRaw = left.split(/[\s,、]+/).filter(Boolean).map(Number);
      }
    } else if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
      arrRaw = raw.arr;
      xVal = raw.x;
    } else {
      return { ok: false, error: '入力形式が正しくありません' };
    }

    if (arrRaw === 'range:1-1000') {
      if (mode !== 'binary') {
        return { ok: false, error: '1,000件は2分探索モードでのみ使えます' };
      }
      if (!Number.isInteger(xVal) || xVal < 1 || xVal > 1000) {
        return { ok: false, error: '探す値は1〜1000の整数にしてください' };
      }
      return { ok: true, value: { arr: 'range:1-1000', x: xVal } };
    }

    const arr = expandArr(arrRaw);
    if (!arr || arr.length < 2 || arr.length > 8) {
      return { ok: false, error: '要素数は2〜8個にしてください' };
    }
    for (const v of arr) {
      if (!Number.isInteger(v) || v < 1 || v > 99) {
        return { ok: false, error: '配列の値は1〜99の整数にしてください' };
      }
    }
    if (isSearchMode(mode)) {
      if (!Number.isInteger(xVal) || xVal < 1 || xVal > 99) {
        return { ok: false, error: '探す値 x は1〜99の整数にしてください' };
      }
      return { ok: true, value: { arr, x: xVal } };
    }
    return { ok: true, value: { arr } };
  },

  getCode(mode = 'linear') {
    return CODE[mode] || CODE.linear;
  },

  generate(input, mode = 'linear') {
    const valid = this.validate(input, mode);
    if (!valid.ok) throw new Error(valid.error);
    const { arr: rawArr, x } = valid.value;
    const arr = expandArr(rawArr);
    const n = arr.length;
    const steps = [];

    if (mode === 'linear') {
      let comparisons = 0;
      let rangeChecks = 0;
      const discarded = [];
      const arrText = arr.length <= 6 ? `[${arr.join(', ')}]` : `${n}件の配列`;
      steps.push({
        state: arr.slice(),
        target: x,
        marks: {},
        pointers: {},
        line: 0,
        vars: { n, x, i: '—' },
        say: `配列 ${arrText} から ${x} を先頭から順に探します。`,
        counters: { comparisons: 0, rangeChecks: 0 },
        kind: 'init',
      });
      steps.push({
        state: arr.slice(),
        target: x,
        marks: {},
        pointers: { i: 0 },
        line: 1,
        vars: { n, x, i: 1 },
        say: 'i ← 1 で、先頭の a[1] から調べます。',
        counters: { comparisons: 0, rangeChecks: 0 },
        kind: 'step',
      });
      let i = 1;
      let foundPos = -1;
      while (true) {
        rangeChecks += 1;
        if (i > n) break;
        comparisons += 1;
        if (arr[i - 1] === x) {
          foundPos = i;
          steps.push({
            state: arr.slice(),
            target: x,
            marks: { found: i - 1, discarded: discarded.slice() },
            pointers: { i: i - 1 },
            line: 5,
            vars: { n, x, i, 'a[i]': arr[i - 1] },
            say: `a[${i}]=${x} が一致しました。i=${i} で見つかりました。`,
            counters: { comparisons, rangeChecks },
            kind: 'done',
            tone: 'done',
            tag: 'found',
          });
          break;
        }
        const st = {
          state: arr.slice(),
          target: x,
          marks: { comparing: [i - 1], discarded: discarded.slice() },
          pointers: { i: i - 1 },
          line: 2,
          vars: { n, x, i, 'a[i]': arr[i - 1] },
          say: `a[${i}]=${arr[i - 1]} は ${x} ではないので i を ${i + 1} へ進めます。`,
          counters: { comparisons, rangeChecks },
          kind: 'compare',
        };
        if (steps.length === 2) {
          st.think = '平均すると何回比べることになる？';
        }
        steps.push(st);
        discarded.push(i - 1);
        i += 1;
      }
      if (foundPos > 0) {
        const avg = ((n + 1) / 2).toString();
        steps.push({
          state: arr.slice(),
          target: x,
          marks: { found: foundPos - 1, discarded: discarded.slice() },
          pointers: { i: foundPos - 1 },
          line: 5,
          vars: { n, x, i: foundPos, 'a[i]': x },
          say: `比較${comparisons}回で発見（平均の目安は (n+1)/2=${avg} 回）。`,
          counters: { comparisons, rangeChecks },
          kind: 'done',
          tone: 'done',
          resultPos: foundPos,
        });
      } else {
        steps.push({
          state: arr.slice(),
          target: x,
          marks: { discarded: discarded.slice() },
          pointers: {},
          line: 6,
          vars: { n, x, i },
          say: `a[1]〜a[${n}] に ${x} はありません。比較は n=${n} 回でした。`,
          counters: { comparisons, rangeChecks },
          kind: 'done',
          tone: 'warn',
          resultPos: -1,
        });
      }
      return steps;
    }

    if (mode === 'sentinel') {
      let comparisons = 0;
      let rangeChecks = 0;
      const discarded = [];
      const withSent = [...arr, x];
      steps.push({
        state: arr.slice(),
        target: x,
        marks: {},
        pointers: {},
        line: 0,
        vars: { n, x, i: '—' },
        say: `末尾に番兵 ${x} を置いて、範囲確認を減らして探します。`,
        counters: { comparisons: 0, rangeChecks: 0 },
        kind: 'init',
      });
      steps.push({
        state: withSent.slice(),
        target: x,
        marks: { sentinel: n },
        pointers: {},
        line: 1,
        vars: { n, x, [`a[${n + 1}]`]: x, i: '—' },
        say: `a[${n + 1}] に探す値 ${x} を番兵として置きます。`,
        think: '番兵を置くと、どの確認を省けるか？',
        counters: { comparisons: 0, rangeChecks: 0 },
        kind: 'swap',
        tone: 'change',
      });
      let i = 1;
      while (true) {
        comparisons += 1;
        if (withSent[i - 1] === x) {
          rangeChecks = 1;
          const found = i <= n;
          steps.push({
            state: withSent.slice(),
            target: x,
            marks: found
              ? { found: i - 1, sentinel: n, discarded: discarded.slice() }
              : { sentinel: n, comparing: [n], discarded: discarded.slice() },
            pointers: { i: i - 1 },
            line: found ? 6 : 7,
            vars: { n, x, i, 'a[i]': withSent[i - 1] },
            say: found
              ? `a[${i}]=${x} が一致し i≤${n} なので見つかりました。`
              : `i=${i} は n=${n} を超えたので、見つからないと分かります。`,
            counters: { comparisons, rangeChecks },
            kind: 'done',
            tone: found ? 'done' : 'warn',
            tag: found ? 'found' : 'miss',
            resultPos: found ? i : -1,
          });
          steps.push({
            state: withSent.slice(),
            target: x,
            marks: found
              ? { found: i - 1, sentinel: n, discarded: discarded.slice() }
              : { sentinel: n, discarded: discarded.slice() },
            pointers: { i: i - 1 },
            line: found ? 6 : 7,
            vars: { n, x, i },
            say: '範囲の確認は1回で済みました（番兵なしでは毎回必要です）。',
            counters: { comparisons, rangeChecks },
            kind: 'done',
            tone: 'done',
            resultPos: found ? i : -1,
          });
          break;
        }
        steps.push({
          state: withSent.slice(),
          target: x,
          marks: { comparing: [i - 1], sentinel: n, discarded: discarded.slice() },
          pointers: { i: i - 1 },
          line: 3,
          vars: { n, x, i, 'a[i]': withSent[i - 1] },
          say: `a[${i}]=${withSent[i - 1]} ≠ ${x} なので i を ${i + 1} へ進めます。`,
          counters: { comparisons, rangeChecks },
          kind: 'compare',
        });
        discarded.push(i - 1);
        i += 1;
      }
      return steps;
    }

    if (mode === 'binary') {
      const wasSorted = arr.every((v, idx) => idx === 0 || arr[idx - 1] <= v);
      const a = wasSorted ? arr.slice() : arr.slice().sort((u, v) => u - v);
      let lo = 1;
      let hi = n;
      let comparisons = 0;
      const discarded = new Set();

      steps.push({
        state: a,
        target: x,
        marks: { range: [0, n - 1] },
        pointers: {},
        line: 0,
        vars: { n, x, lo: '—', mid: '—', hi: '—' },
        say: wasSorted
          ? `整列済みの${n}件から ${x} を探します。毎回まん中と比べます。`
          : '2分探索は整列済みが前提なので、昇順に並べてから始めます。',
        counters: { comparisons: 0, remaining: n },
        kind: 'init',
      });
      steps.push({
        state: a,
        target: x,
        marks: { range: [0, n - 1] },
        pointers: { lo: 0, hi: n - 1 },
        line: 1,
        vars: { n, x, lo, mid: '—', hi },
        say: `lo ← 1、hi ← ${n} です。探索範囲は${n}件です。`,
        counters: { comparisons: 0, remaining: n },
        kind: 'step',
      });

      let foundPos = -1;
      let iter = 0;
      while (lo <= hi) {
        iter += 1;
        const mid = Math.floor((lo + hi) / 2);
        const rem = hi - lo + 1;
        const midStep = {
          state: a,
          target: x,
          marks: {
            range: [lo - 1, hi - 1],
            discarded: n <= 16 ? Array.from(discarded) : [],
          },
          pointers: { lo: lo - 1, mid: mid - 1, hi: hi - 1 },
          line: 3,
          vars: { lo, mid, hi, 'a[mid]': a[mid - 1] },
          say: `mid ← (${lo} + ${hi}) ÷ 2 の商 = ${mid} です。`,
          counters: { comparisons, remaining: rem },
          kind: 'step',
        };
        if (iter === 1) {
          midStep.think = `${x} はまん中より右と左のどちら側？`;
        }
        steps.push(midStep);

        comparisons += 1;
        if (a[mid - 1] === x) {
          foundPos = mid;
          const is1000 = rawArr === 'range:1-1000' && x === 1000;
          if (steps.length > 2) {
            steps[steps.length - 1].think =
              steps[steps.length - 1].think || '件数が2倍になると比較は何回増える？';
          }
          steps.push({
            state: a,
            target: x,
            marks: {
              range: [lo - 1, hi - 1],
              found: mid - 1,
              discarded: n <= 16 ? Array.from(discarded) : [],
            },
            pointers: { mid: mid - 1 },
            line: 4,
            vars: { lo, mid, hi, 'a[mid]': a[mid - 1] },
            say: is1000
              ? '1,000件でも10回で発見。2の10乗=1024 で最大約10回です。'
              : `mid=${mid} で a[${mid}]=${x} が一致しました。比較は${comparisons}回です。`,
            counters: { comparisons, remaining: 1 },
            kind: 'done',
            tone: 'done',
            tag: is1000 ? 'q107' : 'found',
            resultPos: mid,
          });
          break;
        }
        if (a[mid - 1] < x) {
          if (n <= 16) {
            for (let k = lo - 1; k <= mid - 1; k += 1) discarded.add(k);
          }
          const nextLo = mid + 1;
          const nextRem = Math.max(0, hi - nextLo + 1);
          steps.push({
            state: a,
            target: x,
            marks: {
              range: [nextLo - 1, hi - 1],
              comparing: [mid - 1],
              discarded: n <= 16 ? Array.from(discarded) : [],
            },
            pointers: { mid: mid - 1 },
            line: 5,
            vars: { lo: nextLo, mid, hi, 'a[mid]': a[mid - 1] },
            say: `a[${mid}]=${a[mid - 1]} < ${x} なので左を捨て lo ← ${nextLo}。`,
            counters: { comparisons, remaining: nextRem },
            kind: 'compare',
          });
          lo = nextLo;
        } else {
          if (n <= 16) {
            for (let k = mid - 1; k <= hi - 1; k += 1) discarded.add(k);
          }
          const nextHi = mid - 1;
          const nextRem = Math.max(0, nextHi - lo + 1);
          steps.push({
            state: a,
            target: x,
            marks: {
              range: [lo - 1, nextHi - 1],
              comparing: [mid - 1],
              discarded: n <= 16 ? Array.from(discarded) : [],
            },
            pointers: { mid: mid - 1 },
            line: 7,
            vars: { lo, mid, hi: nextHi, 'a[mid]': a[mid - 1] },
            say: `a[${mid}]=${a[mid - 1]} > ${x} なので右を捨て hi ← ${nextHi}。`,
            counters: { comparisons, remaining: nextRem },
            kind: 'compare',
          });
          hi = nextHi;
        }
      }

      if (foundPos < 0) {
        steps.push({
          state: a,
          target: x,
          marks: {
            range: [lo - 1, hi - 1],
            discarded: n <= 16 ? Array.from({ length: n }, (_, k) => k) : [],
          },
          pointers: {},
          line: 8,
          vars: { lo, mid: '—', hi },
          say: `lo=${lo} > hi=${hi} となり、${x} は見つかりません（比較${comparisons}回）。`,
          counters: { comparisons, remaining: 0 },
          kind: 'done',
          tone: 'warn',
          resultPos: -1,
        });
      }
      return steps;
    }

    if (mode === 'selection') {
      const a = arr.slice();
      const sorted = [];
      let comparisons = 0;
      let swaps = 0;
      steps.push({
        state: a.slice(),
        marks: {},
        pointers: {},
        line: 0,
        vars: { n, i: '—', min: '—', j: '—' },
        say: `未確定から最小値を選び左端へ置く選択ソートを始めます。`,
        counters: { pass: 0, comparisons: 0, swaps: 0 },
        kind: 'init',
      });
      for (let i = 1; i <= n - 1; i += 1) {
        let minPos = i;
        steps.push({
          state: a.slice(),
          marks: { min: minPos - 1, sorted: sorted.slice() },
          pointers: { i: i - 1 },
          line: 2,
          vars: { i, min: minPos, j: '—', 'a[min]': a[minPos - 1] },
          say: `パス${i}：仮の最小を a[${i}]=${a[i - 1]} とします。`,
          counters: { pass: i, comparisons, swaps },
          kind: 'step',
        });
        for (let j = i + 1; j <= n; j += 1) {
          comparisons += 1;
          const smaller = a[j - 1] < a[minPos - 1];
          const prevMinVal = a[minPos - 1];
          if (smaller) minPos = j;
          steps.push({
            state: a.slice(),
            marks: { comparing: [j - 1], min: minPos - 1, sorted: sorted.slice() },
            pointers: { i: i - 1, j: j - 1 },
            line: 4,
            vars: { i, min: minPos, j, 'a[j]': a[j - 1], 'a[min]': a[minPos - 1] },
            say: smaller
              ? `a[${j}]=${a[j - 1]} < ${prevMinVal} なので min を ${j} に移します。`
              : `a[${j}]=${a[j - 1]} ≥ ${prevMinVal} なので min=${minPos} のままです。`,
            counters: { pass: i, comparisons, swaps },
            kind: 'compare',
          });
        }
        if (minPos !== i) {
          [a[i - 1], a[minPos - 1]] = [a[minPos - 1], a[i - 1]];
          swaps += 1;
          sorted.push(i - 1);
          const swStep = {
            state: a.slice(),
            marks: { swapping: [i - 1, minPos - 1], sorted: sorted.slice() },
            pointers: { i: i - 1 },
            line: 5,
            vars: { i, min: minPos, 'a[i]': a[i - 1] },
            say: `a[${i}] と a[${minPos}] を交換し、最小値 ${a[i - 1]} が確定します。`,
            counters: { pass: i, comparisons, swaps },
            kind: 'swap',
            tone: 'change',
          };
          if (i === 1 && n >= 3) swStep.think = '2パス目は何個と比べる？';
          steps.push(swStep);
        } else {
          sorted.push(i - 1);
          const noSwStep = {
            state: a.slice(),
            marks: { sorted: sorted.slice() },
            pointers: { i: i - 1 },
            line: 5,
            vars: { i, min: minPos, 'a[i]': a[i - 1] },
            say: `a[${i}]=${a[i - 1]} がすでに最小なので交換は不要です。`,
            counters: { pass: i, comparisons, swaps },
            kind: 'step',
          };
          if (i === 1 && n >= 3) noSwStep.think = '2パス目は何個と比べる？';
          steps.push(noSwStep);
        }
      }
      steps.push({
        state: a.slice(),
        marks: { sorted: Array.from({ length: n }, (_, k) => k) },
        pointers: {},
        line: 6,
        vars: { n, i: '完了' },
        say: `整列完了（比較 ${comparisons}回・交換 ${swaps}回）。`,
        counters: { pass: n - 1, comparisons, swaps },
        kind: 'done',
        tone: 'done',
      });
      return steps;
    }

    // insertion sort
    const a = arr.slice();
    const alreadySorted = a.every((v, idx) => idx === 0 || a[idx - 1] <= v);
    let comparisons = 0;
    let moves = 0;
    steps.push({
      state: a.slice(),
      marks: { sorted: [0] },
      pointers: {},
      line: 0,
      vars: { n, i: '—', x: '—', j: '—' },
      say: '左の整列済みの列へ、1つずつ正しい位置に差し込みます。',
      think: alreadySorted ? '整列済みなら、比較は何回で済む？' : undefined,
      counters: { comparisons: 0, moves: 0 },
      kind: 'init',
    });

    for (let i = 2; i <= n; i += 1) {
      const val = a[i - 1];
      let j = i - 1;
      const sortedPrefix = Array.from({ length: i - 1 }, (_, k) => k);
      steps.push({
        state: a.slice(),
        marks: { sorted: sortedPrefix, held: { value: val, from: i - 1 }, hole: i - 1 },
        pointers: { i: i - 1 },
        line: 2,
        vars: { i, x: val, j },
        say: `x=${val} を手に持ち、左の整列済みに差し込む位置を探します。`,
        counters: { comparisons, moves },
        kind: 'step',
      });

      while (j >= 1) {
        comparisons += 1;
        if (a[j - 1] > val) {
          const movedVal = a[j - 1];
          a[j] = movedVal;
          moves += 1;
          steps.push({
            state: a.slice(),
            marks: {
              sorted: Array.from({ length: i }, (_, k) => k).filter((k) => k !== j - 1),
              held: { value: val, from: i - 1 },
              hole: j - 1,
              moved: [j - 1, j],
            },
            pointers: { j: j - 1 },
            line: 5,
            vars: { i, x: val, j, 'a[j]': movedVal },
            say: `a[${j}]=${movedVal} > ${val} なので a[${j + 1}] へずらします。`,
            counters: { comparisons, moves },
            kind: 'swap',
            tone: 'change',
          });
          j -= 1;
        } else {
          steps.push({
            state: a.slice(),
            marks: {
              sorted: Array.from({ length: i }, (_, k) => k).filter((k) => k !== j),
              comparing: [j - 1],
              held: { value: val, from: i - 1 },
              hole: j,
            },
            pointers: { j: j - 1 },
            line: 4,
            vars: { i, x: val, j, 'a[j]': a[j - 1] },
            say: `a[${j}]=${a[j - 1]} ≤ ${val} なので、ここで止まります。`,
            counters: { comparisons, moves },
            kind: 'compare',
          });
          break;
        }
      }

      a[j] = val;
      steps.push({
        state: a.slice(),
        marks: { sorted: Array.from({ length: i }, (_, k) => k), found: j },
        pointers: {},
        line: 6,
        vars: { i, x: val, j },
        say: `a[${j + 1}] に ${val} を差し込みました。`,
        counters: { comparisons, moves },
        kind: 'swap',
        tone: 'change',
      });
    }

    steps.push({
      state: a.slice(),
      marks: { sorted: Array.from({ length: n }, (_, k) => k) },
      pointers: {},
      line: 7,
      vars: { n, i: '完了' },
      say: `整列完了（比較 ${comparisons}回・ずらし ${moves}回）。`,
      counters: { comparisons, moves },
      kind: 'done',
      tone: 'done',
    });
    return steps;
  },

  check(steps, input, mode = 'linear') {
    const errors = [];
    const valid = this.validate(input, mode);
    if (!valid.ok) return [valid.error];
    const { arr: rawArr, x } = valid.value;
    const arr = expandArr(rawArr);
    const n = arr.length;
    if (!Array.isArray(steps) || steps.length < 2) return ['steps too short'];

    const last = steps[steps.length - 1];

    if (mode === 'linear' || mode === 'sentinel') {
      const idx = arr.indexOf(x);
      const expectedPos = idx >= 0 ? idx + 1 : -1;
      if (last.resultPos !== expectedPos) {
        errors.push(`search pos mismatch: got ${last.resultPos} expected ${expectedPos}`);
      }
      if (mode === 'linear') {
        const expectedCmp = idx >= 0 ? idx + 1 : n;
        if (last.counters.comparisons !== expectedCmp) {
          errors.push(`linear comparisons mismatch: got ${last.counters.comparisons} expected ${expectedCmp}`);
        }
      } else if (last.counters.rangeChecks !== 1) {
        errors.push(`sentinel rangeChecks should be 1, got ${last.counters.rangeChecks}`);
      }
    } else if (mode === 'binary') {
      const sortedArr = arr.slice().sort((u, v) => u - v);
      const expectedFound = sortedArr.includes(x);
      const gotFound = last.resultPos > 0;
      if (expectedFound !== gotFound) {
        errors.push(`binary found mismatch: got ${gotFound} expected ${expectedFound}`);
      }
      if (gotFound && sortedArr[last.resultPos - 1] !== x) {
        errors.push(`binary resultPos points to wrong value`);
      }
      const maxCmp = Math.floor(Math.log2(n)) + 1;
      if (last.counters.comparisons > maxCmp) {
        errors.push(`binary comparisons ${last.counters.comparisons} > ${maxCmp}`);
      }
      if (rawArr === 'range:1-1000' && x === 1000 && last.counters.comparisons !== 10) {
        errors.push(`bin-1000 comparisons expected 10, got ${last.counters.comparisons}`);
      }
      for (const s of steps) {
        if (typeof s.vars?.lo === 'number' && typeof s.vars?.hi === 'number') {
          if (s.vars.lo > s.vars.hi + 1) errors.push(`invalid lo=${s.vars.lo} hi=${s.vars.hi}`);
        }
      }
    } else {
      const expected = arr.slice().sort((u, v) => u - v);
      if (JSON.stringify(last.state) !== JSON.stringify(expected)) {
        errors.push(`final sort state mismatch: got ${JSON.stringify(last.state)} expected ${JSON.stringify(expected)}`);
      }
      if (mode === 'selection') {
        const expCmp = (n * (n - 1)) / 2;
        if (last.counters.comparisons !== expCmp) {
          errors.push(`selection comparisons mismatch: got ${last.counters.comparisons} expected ${expCmp}`);
        }
      }
      let prevC = -1;
      for (const s of steps) {
        if (s.counters.comparisons < prevC) errors.push('comparisons decreased');
        prevC = s.counters.comparisons;
      }
    }
    return errors;
  },
};
