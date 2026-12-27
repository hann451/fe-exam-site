/**
 * W1 シーン7：再帰と木の走査（先行順・中間順・後行順・再帰 f(n)・深さと節点数）
 * 対象：fe-b-0104、クイズ：q97, q105
 */

const TREES = {
  full7: {
    id: 'full7',
    root: 'A',
    nodes: {
      A: { label: 'A', left: 'B', right: 'C' },
      B: { label: 'B', left: 'D', right: 'E' },
      C: { label: 'C', left: 'F', right: 'G' },
      D: { label: 'D', left: null, right: null },
      E: { label: 'E', left: null, right: null },
      F: { label: 'F', left: null, right: null },
      G: { label: 'G', left: null, right: null },
    },
  },
  expr: {
    id: 'expr',
    root: 'mul',
    nodes: {
      mul: { label: '×', left: 'add', right: 'c' },
      add: { label: '+', left: 'a', right: 'b' },
      a: { label: 'a', left: null, right: null },
      b: { label: 'b', left: null, right: null },
      c: { label: 'c', left: null, right: null },
    },
  },
  skew: {
    id: 'skew',
    root: 'A',
    nodes: {
      A: { label: 'A', left: 'B', right: null },
      B: { label: 'B', left: 'C', right: null },
      C: { label: 'C', left: 'D', right: null },
      D: { label: 'D', left: null, right: null },
    },
  },
};

function buildBstTree(values) {
  const nodes = {};
  let root = null;
  for (const v of values) {
    const id = `n${v}`;
    nodes[id] = { label: String(v), left: null, right: null, val: v };
    if (!root) {
      root = id;
      continue;
    }
    let cur = root;
    while (true) {
      if (v < nodes[cur].val) {
        if (!nodes[cur].left) {
          nodes[cur].left = id;
          break;
        }
        cur = nodes[cur].left;
      } else {
        if (!nodes[cur].right) {
          nodes[cur].right = id;
          break;
        }
        cur = nodes[cur].right;
      }
    }
  }
  return { id: 'bst', isBst: true, root, nodes };
}

function buildCompleteTree(depth) {
  const nodes = {};
  let seq = 1;
  function make(d) {
    const id = `k${seq}`;
    const label = String(seq);
    seq += 1;
    nodes[id] = { label, left: null, right: null };
    if (d < depth) {
      nodes[id].left = make(d + 1);
      nodes[id].right = make(d + 1);
    }
    return id;
  }
  const root = make(1);
  return { id: `lv${depth}`, root, nodes };
}

function refTraverse(tree, mode) {
  const out = [];
  function dfs(id) {
    if (!id || !tree.nodes[id]) return;
    const node = tree.nodes[id];
    if (mode === 'pre') out.push(node.label);
    dfs(node.left);
    if (mode === 'in') out.push(node.label);
    dfs(node.right);
    if (mode === 'post') out.push(node.label);
  }
  dfs(tree.root);
  return out;
}

function isOrderMode(mode) {
  return mode === 'pre' || mode === 'in' || mode === 'post';
}

export const recursionTreeScene = {
  slug: 'recursion-tree',
  title: '再帰と木の走査（先行順・中間順・後行順）',
  summary: '節点を訪れる順番と、そのとき積まれている呼び出しを並べて見ます。',
  unitIds: ['fe-b-0104'],
  refKeys: ['r-subb-recursion', 'r-subb-tree'],
  renderer: 'tree',
  modes: [
    { id: 'pre', label: '先行順' },
    { id: 'in', label: '中間順' },
    { id: 'post', label: '後行順' },
    { id: 'factorial', label: '再帰 f(n)' },
    { id: 'levels', label: '深さと節点数' },
  ],
  presets: [
    { id: 'full7', label: '完全2分木', input: { treeId: 'full7' }, modes: ['pre', 'in', 'post'] },
    { id: 'expr', label: '式の木', input: { treeId: 'expr' }, modes: ['pre', 'in', 'post'] },
    { id: 'skew', label: '片寄った木', input: { treeId: 'skew' }, modes: ['pre', 'in', 'post'] },
    { id: 'q97', label: '問97 f(4)', input: { n: 4 }, modes: ['factorial'] },
    { id: 'q105', label: '問105 深さ3', input: { depth: 3 }, modes: ['levels'] },
    { id: 'lv4', label: '深さ4', input: { depth: 4 }, modes: ['levels'] },
  ],
  cases: {
    q97: { mode: 'factorial', input: { n: 4 }, focus: 'answer' },
    q105: { mode: 'levels', input: { depth: 3 }, focus: 'answer' },
  },

  allowCustom(mode) {
    return mode === 'factorial' || mode === 'levels';
  },

  legend(mode) {
    if (mode === 'levels') {
      return [
        { swatch: 'changed', label: 'いま数える深さ' },
        { swatch: 'range', label: '数え終えた段' },
      ];
    }
    return [
      { swatch: 'changed', glyph: '▶', label: '実行中の節点' },
      { swatch: 'ghost', label: 'スタックに積まれ中' },
      { swatch: 'sorted', glyph: '①', label: '出力・確定済み' },
    ];
  },

  counters(mode) {
    if (mode === 'factorial') {
      return [
        { key: 'depth', label: '今の段数' },
        { key: 'maxDepth', label: '最大段数' },
      ];
    }
    if (mode === 'levels') {
      return [
        { key: 'level', label: '深さ d' },
        { key: 'levelCount', label: 'その段の個数' },
        { key: 'total', label: '合計節点数' },
      ];
    }
    return [
      { key: 'depth', label: '呼び出し段数' },
      { key: 'outputs', label: '出力した数' },
    ];
  },

  formatInput(input, mode) {
    if (mode === 'factorial') return `n=${input?.n ?? 4}`;
    if (mode === 'levels') return `depth=${input?.depth ?? 3}`;
    return input?.treeId || 'full7';
  },

  inputPlaceholder(mode) {
    return mode === 'factorial' ? '例: n=4（1〜6）' : '例: depth=3（1〜4）';
  },

  randomInput(mode = 'pre') {
    if (mode === 'factorial') return { n: 2 + Math.floor(Math.random() * 5) };
    if (mode === 'levels') return { depth: 1 + Math.floor(Math.random() * 4) };
    const pool = Array.from({ length: 20 }, (_, i) => i + 1);
    for (let i = pool.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    const count = 5 + Math.floor(Math.random() * 3);
    return { bstValues: pool.slice(0, count) };
  },

  testInputs(rand, mode) {
    const out = [];
    for (let i = 0; i < 100; i += 1) {
      if (mode === 'factorial') {
        out.push({ n: 1 + Math.floor(rand() * 6) });
      } else if (mode === 'levels') {
        out.push({ depth: 1 + Math.floor(rand() * 4) });
      } else {
        const pool = Array.from({ length: 20 }, (_, k) => k + 1);
        for (let k = pool.length - 1; k > 0; k -= 1) {
          const j = Math.floor(rand() * (k + 1));
          [pool[k], pool[j]] = [pool[j], pool[k]];
        }
        const count = 5 + Math.floor(rand() * 3);
        out.push({ bstValues: pool.slice(0, count) });
      }
    }
    return out;
  },

  validate(raw, mode = 'pre') {
    if (mode === 'factorial') {
      let n;
      if (typeof raw === 'string') {
        const m = /(?:n\s*=\s*)?(\d+)/.exec(raw.trim());
        n = m ? Number(m[1]) : NaN;
      } else if (raw && typeof raw === 'object') {
        n = Number(raw.n);
      }
      if (!Number.isInteger(n) || n < 1 || n > 6) {
        return { ok: false, error: 'n は 1〜6 の整数にしてください' };
      }
      return { ok: true, value: { n } };
    }
    if (mode === 'levels') {
      let depth;
      if (typeof raw === 'string') {
        const m = /(?:depth\s*=\s*)?(\d+)/.exec(raw.trim());
        depth = m ? Number(m[1]) : NaN;
      } else if (raw && typeof raw === 'object') {
        depth = Number(raw.depth);
      }
      if (!Number.isInteger(depth) || depth < 1 || depth > 4) {
        return { ok: false, error: 'depth は 1〜4 の整数にしてください' };
      }
      return { ok: true, value: { depth } };
    }
    if (raw && typeof raw === 'object') {
      if (raw.treeId && TREES[raw.treeId]) return { ok: true, value: { treeId: raw.treeId } };
      if (Array.isArray(raw.bstValues) && raw.bstValues.length >= 3 && raw.bstValues.length <= 7) {
        return { ok: true, value: { bstValues: raw.bstValues.slice() } };
      }
    }
    return { ok: false, error: 'プリセットを選んでください' };
  },

  getCode(mode = 'pre') {
    if (mode === 'factorial') {
      return [
        '○整数型: f(整数型: n)',
        '  もし n ≤ 1 なら',
        '    return 1',
        '  もし終わり',
        '  return n × f(n − 1)',
      ];
    }
    if (mode === 'levels') {
      return [
        '深さ d の最大の節点数 = 2 の (d − 1) 乗',
        '深さ 1〜D の合計 = 2 の D 乗 − 1',
      ];
    }
    if (mode === 'in') {
      return [
        '○訪問(節点: p)',
        '  もし p.左 ≠ 未定義 なら 訪問(p.左)',
        '  p を出力する',
        '  もし p.右 ≠ 未定義 なら 訪問(p.右)',
        '  （呼び出し元へ戻る）',
      ];
    }
    if (mode === 'post') {
      return [
        '○訪問(節点: p)',
        '  もし p.左 ≠ 未定義 なら 訪問(p.左)',
        '  もし p.右 ≠ 未定義 なら 訪問(p.右)',
        '  p を出力する',
        '  （呼び出し元へ戻る）',
      ];
    }
    return [
      '○訪問(節点: p)',
      '  p を出力する',
      '  もし p.左 ≠ 未定義 なら 訪問(p.左)',
      '  もし p.右 ≠ 未定義 なら 訪問(p.右)',
      '  （呼び出し元へ戻る）',
    ];
  },

  generate(input, mode = 'pre') {
    const valid = this.validate(input, mode);
    if (!valid.ok) throw new Error(valid.error);
    const val = valid.value;
    const steps = [];

    if (isOrderMode(mode)) {
      const tree = val.bstValues ? buildBstTree(val.bstValues) : TREES[val.treeId];
      const visited = {};
      const callStack = [];
      const onStack = [];
      const output = [];
      const modeName = mode === 'pre' ? '先行順' : mode === 'in' ? '中間順' : '後行順';
      const outLine = mode === 'pre' ? 2 : mode === 'in' ? 3 : 4;

      steps.push({
        state: { nodes: tree.nodes, root: tree.root, callStack: [], output: [] },
        marks: { visited: {}, onStack: [] },
        line: 0,
        vars: { p: '—', 出力数: 0 },
        say: `${modeName}で根 ${tree.nodes[tree.root].label} から木をたどります。`,
        think: mode === 'in' ? '中間順で最初に出力されるのは？' : undefined,
        counters: { depth: 0, outputs: 0 },
        kind: 'init',
      });

      function dfs(id, parentLabel) {
        if (!id || !tree.nodes[id]) return;
        const node = tree.nodes[id];
        callStack.push(`訪問(${node.label})`);
        onStack.push(id);

        const isPreThink = mode === 'pre' && callStack.length === 2 && output.length === 1;
        steps.push({
          state: { nodes: tree.nodes, root: tree.root, callStack: callStack.slice(), output: output.slice() },
          marks: { current: id, visited: { ...visited }, onStack: onStack.slice() },
          line: 1,
          vars: { p: node.label, 段数: callStack.length },
          say: `訪問(${node.label}) を呼びます。呼び出しが${callStack.length}段になりました。`,
          think: isPreThink ? '次に出力されるのはどれ？' : undefined,
          counters: { depth: callStack.length, outputs: output.length },
          kind: 'step',
        });

        function emitSelf() {
          output.push(node.label);
          visited[id] = output.length;
          steps.push({
            state: { nodes: tree.nodes, root: tree.root, callStack: callStack.slice(), output: output.slice() },
            marks: { current: id, visited: { ...visited }, onStack: onStack.slice() },
            line: outLine,
            vars: { p: node.label, 出力: node.label },
            say: `${node.label} を出力します（${output.length}番目）。`,
            counters: { depth: callStack.length, outputs: output.length },
            kind: 'swap',
            tone: 'change',
          });
        }

        if (mode === 'pre') emitSelf();
        if (node.left) dfs(node.left, node.label);
        if (mode === 'in') emitSelf();
        if (node.right) dfs(node.right, node.label);
        if (mode === 'post') emitSelf();

        callStack.pop();
        onStack.pop();
        steps.push({
          state: { nodes: tree.nodes, root: tree.root, callStack: callStack.slice(), output: output.slice() },
          marks: { visited: { ...visited }, onStack: onStack.slice() },
          line: 5,
          vars: { 完了: node.label, 段数: callStack.length },
          say: parentLabel
            ? `${node.label} の左右が終わったので訪問(${parentLabel}) へ戻ります。`
            : `${node.label} の左右が終わり、すべての訪問を完了しました。`,
          counters: { depth: callStack.length, outputs: output.length },
          kind: 'step',
        });
      }

      dfs(tree.root, null);

      const isExprPost = tree.id === 'expr' && mode === 'post';
      const roleDesc =
        mode === 'pre'
          ? '親を先に出すのが先行順です。'
          : mode === 'in'
            ? '左→親→右の順が中間順です。'
            : '子を先に出すのが後行順です。';
      steps.push({
        state: { nodes: tree.nodes, root: tree.root, callStack: [], output: output.slice() },
        marks: { visited: { ...visited }, onStack: [] },
        line: 5,
        vars: { 出力: output.join(' ') },
        say: isExprPost
          ? `${output.join(' ')} は後行順で、逆ポーランド記法と同じです。`
          : `出力は ${output.join(' ')}。${roleDesc}`,
        counters: { depth: 0, outputs: output.length },
        kind: 'done',
        tone: 'done',
        tag: 'done',
        exitLink: isExprPost ? { href: 'ds-basics.html?mode=rpn', label: '逆ポーランド記法の計算を見る →' } : undefined,
        resultOutput: output.slice(),
      });
      return steps;
    }

    if (mode === 'factorial') {
      const N = val.n;
      const chain = [];
      const callStack = [];
      let maxDepth = 0;

      steps.push({
        state: { chain: [], callStack: [], output: [] },
        marks: {},
        line: 0,
        vars: { n: N },
        say: `再帰関数 f(${N}) を呼び、底まで降りて戻りながら掛けます。`,
        counters: { depth: 0, maxDepth: 0 },
        kind: 'init',
      });

      // Downward calls
      for (let k = N; k >= 1; k -= 1) {
        const id = `f${k}`;
        chain.push({ id, label: `f(${k})`, onStack: true, retVal: null });
        callStack.push(`f(${k})`);
        if (callStack.length > maxDepth) maxDepth = callStack.length;

        steps.push({
          state: {
            chain: chain.map((c) => ({ ...c })),
            callStack: callStack.slice(),
            output: [],
          },
          marks: { current: id },
          line: 1,
          vars: { n: k, 段数: callStack.length },
          say: `f(${k}) を呼びます（呼び出し ${callStack.length}段目）。`,
          counters: { depth: callStack.length, maxDepth },
          kind: 'step',
        });

        if (k > 1) {
          steps.push({
            state: {
              chain: chain.map((c) => ({ ...c })),
              callStack: callStack.slice(),
              output: [],
            },
            marks: { current: id },
            line: 5,
            vars: { n: k },
            say: `${k} ≤ 1 は偽なので、${k} × f(${k - 1}) のため f(${k - 1}) を呼びます。`,
            counters: { depth: callStack.length, maxDepth },
            kind: 'compare',
          });
        } else {
          chain[chain.length - 1].retVal = 1;
          steps.push({
            state: {
              chain: chain.map((c) => ({ ...c })),
              callStack: callStack.slice(),
              output: [],
            },
            marks: { current: id },
            line: 3,
            vars: { n: 1, 戻り値: 1 },
            say: 'f(1) では 1 ≤ 1 が真なので、1 を返します。',
            think: N >= 3 ? 'f(3) は何を返す？' : undefined,
            counters: { depth: callStack.length, maxDepth },
            kind: 'swap',
            tone: 'change',
          });
          chain[chain.length - 1].onStack = false;
          callStack.pop();
        }
      }

      // Unwinding
      let acc = 1;
      for (let k = 2; k <= N; k += 1) {
        const prev = acc;
        acc = k * prev;
        const entry = chain.find((c) => c.id === `f${k}`);
        if (entry) {
          entry.retVal = acc;
          entry.onStack = false;
        }
        const depthNow = callStack.length;
        const isFinal = k === N;
        steps.push({
          state: {
            chain: chain.map((c) => ({ ...c })),
            callStack: callStack.slice(),
            output: isFinal ? [String(acc)] : [],
          },
          marks: { current: `f${k}` },
          line: 5,
          vars: { n: k, 戻り値: acc },
          say: `f(${k}) は ${k} × ${prev} = ${acc} を返します。`,
          counters: { depth: depthNow, maxDepth },
          kind: isFinal ? 'done' : 'swap',
          tone: isFinal ? 'done' : 'change',
          tag: isFinal ? 'answer' : undefined,
        });
        callStack.pop();
      }

      steps.push({
        state: {
          chain: chain.map((c) => ({ ...c })),
          callStack: [],
          output: [String(acc)],
        },
        marks: {},
        line: 5,
        vars: { [`f(${N})`]: acc, 最大段数: maxDepth },
        say: `完了：f(${N}) = ${acc}（最大段数 ${maxDepth}）。`,
        counters: { depth: 0, maxDepth },
        kind: 'done',
        tone: 'done',
        tag: N === 1 ? 'answer' : undefined,
        result: acc,
      });
      return steps;
    }

    // levels mode
    const D = val.depth;
    const tree = buildCompleteTree(D);
    steps.push({
      state: { nodes: tree.nodes, root: tree.root, hideCallStack: true },
      marks: { level: 0 },
      line: 0,
      vars: { D, 深さ: '—', 合計: 0 },
      say: '根の深さを1として、各深さの最大節点数を数えます。',
      counters: { level: 0, levelCount: 0, total: 0 },
      kind: 'init',
    });

    let total = 0;
    const parts = [];
    for (let lv = 1; lv <= D; lv += 1) {
      const cnt = 1 << (lv - 1);
      total += cnt;
      parts.push(String(cnt));
      steps.push({
        state: { nodes: tree.nodes, root: tree.root, hideCallStack: true },
        marks: { level: lv },
        line: 1,
        vars: { d: lv, 段の個数: cnt, 合計: total },
        say: `深さ${lv}：${cnt}個（ここまでの合計 ${total}個）。`,
        think: lv === 2 && D >= 3 ? '深さ3では何個増える？' : undefined,
        counters: { level: lv, levelCount: cnt, total },
        kind: 'swap',
        tone: 'change',
        tag: lv === D ? 'answer' : undefined,
      });
    }

    steps.push({
      state: { nodes: tree.nodes, root: tree.root, hideCallStack: true },
      marks: { level: D },
      line: 2,
      vars: { D, 合計: total },
      say: `深さ${D}までの最大数は ${parts.join('+')} = ${total} = 2の${D}乗−1 です。`,
      counters: { level: D, levelCount: 1 << (D - 1), total },
      kind: 'done',
      tone: 'done',
      result: total,
    });
    return steps;
  },

  check(steps, input, mode = 'pre') {
    const errors = [];
    const valid = this.validate(input, mode);
    if (!valid.ok) return [valid.error];
    const val = valid.value;
    const last = steps[steps.length - 1];

    if (isOrderMode(mode)) {
      const tree = val.bstValues ? buildBstTree(val.bstValues) : TREES[val.treeId];
      const expected = refTraverse(tree, mode);
      if (JSON.stringify(last.resultOutput) !== JSON.stringify(expected)) {
        errors.push(`${mode} output mismatch: got ${JSON.stringify(last.resultOutput)} expected ${JSON.stringify(expected)}`);
      }
      if (tree.isBst && mode === 'in') {
        const nums = last.resultOutput.map(Number);
        for (let i = 1; i < nums.length; i += 1) {
          if (nums[i - 1] >= nums[i]) errors.push('BST in-order not strictly ascending');
        }
      }
      if (last.counters.depth !== 0) errors.push(`final depth expected 0, got ${last.counters.depth}`);
      for (let i = 1; i < steps.length; i += 1) {
        const diff = Math.abs(steps[i].counters.depth - steps[i - 1].counters.depth);
        if (diff > 1) errors.push(`depth jumped by ${diff} at step ${i}`);
      }
    } else if (mode === 'factorial') {
      let exp = 1;
      for (let k = 2; k <= val.n; k += 1) exp *= k;
      if (last.result !== exp) errors.push(`factorial(${val.n}) mismatch: got ${last.result} expected ${exp}`);
      if (last.counters.maxDepth !== val.n) errors.push(`maxDepth expected ${val.n}, got ${last.counters.maxDepth}`);
    } else if (mode === 'levels') {
      const exp = (1 << val.depth) - 1;
      if (last.result !== exp) errors.push(`levels(${val.depth}) expected ${exp}, got ${last.result}`);
    }
    return errors;
  },
};
