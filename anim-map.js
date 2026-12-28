// FE学習サイト：アニメーション解説対応表（UNIT_MAP fe-* / REF_MAP r-* / BANK qID と連動）
// status: "published" | "draft"
// tier: "free" | "kit"
const ANIM_MAP = {
  "bubble-sort": {
    slug: "bubble-sort",
    title: "バブルソート（隣同士の比較と交換）",
    href: "anim/bubble-sort.html",
    scenePath: "anim/scenes/bubble-sort.js",
    units: ["fe-a-0202"],
    refs: ["r-complexity"],
    tier: "free",
    status: "published",
    cases: {
      q15: { input: [5, 3, 8, 1, 4], mode: "basic" },
      q108: { input: [5, 2, 4], mode: "basic" }
    }
  },
  "search-sort": {
    slug: "search-sort",
    title: "探索と整列の手順（線形・番兵・2分探索・選択・挿入）",
    href: "anim/search-sort.html",
    scenePath: "anim/scenes/search-sort.js",
    units: ["fe-b-0105", "fe-a-0202"],
    refs: ["r-subb-search-sort", "r-linear-search"],
    tier: "free",
    status: "published",
    cases: {
      q106: { input: { arr: [7, 3, 9, 4, 6], x: 4 }, mode: "linear", focus: "found" },
      q107: { input: { arr: "range:1-1000", x: 1000 }, mode: "binary", focus: "q107" },
      q14: { input: { arr: [1, 3, 4, 6, 8, 9, 11], x: 11 }, mode: "binary", focus: "found" }
    }
  },
  "array-scan": {
    slug: "array-scan",
    title: "配列と文字列の走査（添字 i の動き）",
    href: "anim/array-scan.html",
    scenePath: "anim/scenes/array-scan.js",
    units: ["fe-b-0102"],
    refs: ["r-subb-array"],
    tier: "free",
    status: "published",
    cases: {
      q98: { input: { arr: [4, 7, 2, 9, 5] }, mode: "sum", focus: "done" },
      q99: { input: { arr: [3, 9, 6, 12, 8] }, mode: "max", focus: "done" },
      q100: { input: { arr: [4, 7, 2, 9, 5] }, mode: "sum", focus: "last" },
      q101: { input: { grid: [[1, 2], [3, 4]] }, mode: "diag", focus: "done" }
    }
  },
  "pseudo-trace": {
    slug: "pseudo-trace",
    title: "擬似言語を1行ずつ実行する（変数の値の追跡）",
    href: "anim/pseudo-trace.html",
    scenePath: "anim/scenes/pseudo-trace.js",
    units: ["fe-b-0101"],
    refs: ["r-subb-trace"],
    tier: "free",
    status: "published",
    cases: {
      q93: { input: { program: "q93", params: { x: 3 } }, mode: "trace", focus: "done" },
      q94: { input: { program: "q94", params: { x: 5, y: 8 } }, mode: "trace", focus: "done" },
      q95: { input: { program: "q95", params: { n: 17 } }, mode: "trace", focus: "done" },
      q96: { input: { program: "q96", params: { limit: 100 } }, mode: "trace", focus: "done" }
    }
  },
  "recursion-tree": {
    slug: "recursion-tree",
    title: "再帰と木の走査（先行順・中間順・後行順）",
    href: "anim/recursion-tree.html",
    scenePath: "anim/scenes/recursion-tree.js",
    units: ["fe-b-0104"],
    refs: ["r-subb-recursion", "r-subb-tree"],
    tier: "free",
    status: "published",
    cases: {
      q97: { input: { n: 4 }, mode: "factorial", focus: "answer" },
      q105: { input: { depth: 3 }, mode: "levels", focus: "answer" }
    }
  },
  "call-stack": {
    slug: "call-stack",
    title: "関数の呼び出しと戻り値（呼び出しスタック）",
    href: "anim/call-stack.html",
    scenePath: "anim/scenes/call-stack.js",
    units: ["fe-b-2001"],
    refs: ["r-subb-recursion"],
    tier: "free",
    status: "published",
    cases: {}
  },
  "stack-queue-list": {
    slug: "stack-queue-list",
    title: "スタック・キュー・連結リストの操作",
    href: "anim/stack-queue-list.html",
    scenePath: "anim/scenes/stack-queue-list.js",
    units: ["fe-b-0103"],
    refs: ["r-subb-ds"],
    tier: "free",
    status: "published",
    cases: {
      q102: { input: "push 3, push 5, pop, push 7, pop", mode: "stack", focus: "answer" },
      q103: { input: "enq A, enq B, enq C, deq", mode: "queue", focus: "answer" },
      q104: { input: "init A B D, ins C B", mode: "list", focus: "answer" }
    }
  },
  "ds-basics": {
    slug: "ds-basics",
    title: "配列とリストの挿入・削除／逆ポーランド記法とスタック",
    href: "anim/ds-basics.html",
    scenePath: "anim/scenes/ds-basics.js",
    units: ["fe-a-0201"],
    refs: ["r-rpn"],
    tier: "free",
    status: "published",
    cases: {
      q16: { input: "3 4 + 5 ×", mode: "rpn", focus: "answer" }
    }
  },
  "radix": {
    slug: "radix",
    kind: "story",
    title: "2進数と2の補数",
    href: "anim/radix.html",
    scenePath: "anim/stories/radix.js",
    units: ["fe-a-0101"],
    refs: ["r-radix", "r-twos-range"],
    tier: "free",
    status: "published",
    cases: {
      q1: { chapter: "bin2dec" },
      q2: { chapter: "hex" },
      q3: { chapter: "range" }
    }
  },
  "pipeline": {
    slug: "pipeline",
    kind: "story",
    title: "パイプラインとCPUの速さ",
    href: "anim/pipeline.html",
    scenePath: "anim/stories/pipeline.js",
    units: ["fe-a-0301"],
    refs: ["r-pipeline", "r-cpu-perf", "r-interrupt"],
    tier: "free",
    status: "published",
    cases: {
      q17: { chapter: "mips" },
      q18: { chapter: "pipe" },
      q20: { chapter: "interrupt" }
    }
  },
  "cache": {
    slug: "cache",
    kind: "story",
    title: "キャッシュと実効アクセス時間",
    href: "anim/cache.html",
    scenePath: "anim/stories/cache.js",
    units: ["fe-a-0302"],
    refs: ["r-mem-hierarchy", "r-cache-eat", "r-cache-write"],
    tier: "free",
    status: "published",
    cases: {
      q21: { chapter: "eat" },
      q22: { chapter: "writeback" },
      q23: { chapter: "hitmiss" }
    }
  },
  "availability": {
    slug: "availability",
    kind: "story",
    title: "稼働率（直列と並列）",
    href: "anim/availability.html",
    scenePath: "anim/stories/availability.js",
    units: ["fe-a-0401"],
    refs: ["r-availability", "r-mtbf-mttr", "r-queue-model"],
    tier: "free",
    status: "published",
    cases: {
      q12: { chapter: "mm1" },
      q13: { chapter: "rho" },
      q28: { chapter: "mtbf" },
      q29: { chapter: "series" },
      q30: { chapter: "parallel" }
    }
  },
  "subnet": {
    slug: "subnet",
    kind: "story",
    title: "サブネット（区切り方）",
    href: "anim/subnet.html",
    scenePath: "anim/stories/subnet.js",
    units: ["fe-a-0602"],
    refs: ["r-subnet"],
    tier: "free",
    status: "published",
    cases: {
      q33: { chapter: "hosts" },
      q34: { chapter: "mask" },
      q35: { chapter: "network" },
      q37: { chapter: "broadcast" }
    }
  },
  "critical-path": {
    slug: "critical-path",
    kind: "story",
    title: "クリティカルパス",
    href: "anim/critical-path.html",
    scenePath: "anim/stories/critical-path.js",
    units: ["fe-a-0902"],
    refs: ["r-arrow"],
    tier: "free",
    status: "published",
    cases: {
      q79: { chapter: "paths" },
      q80: { chapter: "wait" }
    }
  },
  "breakeven": {
    slug: "breakeven",
    kind: "story",
    title: "損益分岐点",
    href: "anim/breakeven.html",
    scenePath: "anim/stories/breakeven.js",
    units: ["fe-a-1101"],
    refs: ["r-bep"],
    tier: "free",
    status: "published",
    cases: {
      q139: { chapter: "formula" }
    }
  }
};

// 読み込み時に単元ID・r-*キー・問題IDからの逆引き表を自動生成
const ANIM_BY_UNIT = {};
const ANIM_BY_REF = {};
const ANIM_BY_Q = {};

(function buildAnimIndexes() {
  for (const [slug, entry] of Object.entries(ANIM_MAP)) {
    if (!entry || entry.status !== "published") continue;
    for (const uid of entry.units || []) {
      if (!ANIM_BY_UNIT[uid]) ANIM_BY_UNIT[uid] = [];
      ANIM_BY_UNIT[uid].push(slug);
    }
    for (const rk of entry.refs || []) {
      if (!ANIM_BY_REF[rk]) ANIM_BY_REF[rk] = [];
      ANIM_BY_REF[rk].push(slug);
    }
    for (const caseKey of Object.keys(entry.cases || {})) {
      const m = /^q(\d+)$/.exec(caseKey);
      if (m) {
        ANIM_BY_Q[Number(m[1])] = { slug, caseKey };
      }
    }
  }
})();
