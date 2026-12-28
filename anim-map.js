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
  },
  "info-code": {
    slug: "info-code",
    kind: "story",
    title: "情報量と誤り検出",
    href: "anim/info-code.html",
    scenePath: "anim/stories/info-code.js",
    units: ["fe-a-0104"],
    refs: ["r-info-amount","r-parity"],
    tier: "free",
    status: "published",
    cases: {
      q111: { chapter: "bits" },
      q112: { chapter: "parity" }
    }
  },
  "os-memory": {
    slug: "os-memory",
    kind: "story",
    title: "ページの追い出し方",
    href: "anim/os-memory.html",
    scenePath: "anim/stories/os-memory.js",
    units: ["fe-a-0402"],
    refs: ["r-virtual-mem"],
    tier: "free",
    status: "published",
    cases: {}
  },
  "crypto": {
    slug: "crypto",
    kind: "story",
    title: "暗号と署名の鍵",
    href: "anim/crypto.html",
    scenePath: "anim/stories/crypto.js",
    units: ["fe-a-0701"],
    refs: ["r-crypto","r-pki-sign"],
    tier: "free",
    status: "published",
    cases: {
      q62: { chapter: "common" },
      q63: { chapter: "public" },
      q64: { chapter: "sign" }
    }
  },
  "normalize": {
    slug: "normalize",
    kind: "story",
    title: "表を分ける（正規化）",
    href: "anim/normalize.html",
    scenePath: "anim/stories/normalize.js",
    units: ["fe-a-0501"],
    refs: ["r-norm"],
    tier: "free",
    status: "published",
    cases: {
      q50: { chapter: "nf1" },
      q51: { chapter: "nf2" },
      q52: { chapter: "nf3" }
    }
  },
  "transaction": {
    slug: "transaction",
    kind: "story",
    title: "同時に使う・壊れたら戻す",
    href: "anim/transaction.html",
    scenePath: "anim/stories/transaction.js",
    units: ["fe-a-2006"],
    refs: ["r-acid","r-lock","r-recovery"],
    tier: "free",
    status: "published",
    cases: {
      q58: { chapter: "rollback" },
      q59: { chapter: "deadlock" },
      q60: { chapter: "rollback" }
    }
  },
  "tcpip": {
    slug: "tcpip",
    kind: "story",
    title: "荷札を重ねて送る（TCP/IP）",
    href: "anim/tcpip.html",
    scenePath: "anim/stories/tcpip.js",
    units: ["fe-a-0601"],
    refs: ["r-tcp-udp","r-net-device"],
    tier: "free",
    status: "published",
    cases: {
      q38: { chapter: "handshake" },
      q45: { chapter: "capsule" },
      q46: { chapter: "capsule" }
    }
  },
  "automaton": {
    slug: "automaton",
    kind: "story",
    title: "状態遷移と正規表現",
    href: "anim/automaton.html",
    scenePath: "anim/stories/automaton.js",
    units: ["fe-a-2007"],
    refs: ["r-automaton","r-regex"],
    tier: "free",
    status: "published",
    cases: {
      q119: { chapter: "automaton" },
      q120: { chapter: "regex" }
    }
  },
  "object": {
    slug: "object",
    kind: "story",
    title: "クラスと参照",
    href: "anim/object.html",
    scenePath: "anim/stories/object.js",
    units: ["fe-b-0106"],
    refs: ["r-subb-object"],
    tier: "free",
    status: "published",
    cases: {
      q131: { chapter: "reference" },
      q132: { chapter: "inherit" }
    }
  },
  "logic-set": {
    slug: "logic-set",
    kind: "story",
    title: "AND・OR・XOR と書きかえ",
    href: "anim/logic-set.html",
    scenePath: "anim/stories/logic-set.js",
    units: ["fe-a-0102"],
    refs: ["r-logic","r-logic-basic","r-demorgan"],
    tier: "free",
    status: "published",
    cases: {
      q6: { chapter: "and" },
      q7: { chapter: "demorgan" }
    }
  },
  "probability": {
    slug: "probability",
    kind: "story",
    title: "場合の数と確率",
    href: "anim/probability.html",
    scenePath: "anim/stories/probability.js",
    units: ["fe-a-0103"],
    refs: ["r-prob","r-stats"],
    tier: "free",
    status: "published",
    cases: {
      q10: { chapter: "dice36" },
      q11: { chapter: "stddev" }
    }
  },
  "logic-gate": {
    slug: "logic-gate",
    kind: "story",
    title: "論理回路と半加算器",
    href: "anim/logic-gate.html",
    scenePath: "anim/stories/logic-gate.js",
    units: ["fe-a-2001"],
    refs: ["r-logic-circuit"],
    tier: "free",
    status: "published",
    cases: {
      q113: { chapter: "combo" }
    }
  },
  "sql": {
    slug: "sql",
    kind: "story",
    title: "SQL で表から取り出す",
    href: "anim/sql.html",
    scenePath: "anim/stories/sql.js",
    units: ["fe-a-0502"],
    refs: ["r-sql-basic"],
    tier: "free",
    status: "published",
    cases: {
      q53: { chapter: "where" },
      q54: { chapter: "having" }
    }
  },
  "media-size": {
    slug: "media-size",
    kind: "story",
    title: "画像と音のデータ量",
    href: "anim/media-size.html",
    scenePath: "anim/stories/media-size.js",
    units: ["fe-a-2008"],
    refs: ["r-image-size"],
    tier: "free",
    status: "published",
    cases: {
      q121: { chapter: "image" }
    }
  },
  "bit-ops": {
    slug: "bit-ops",
    kind: "story",
    title: "ビット操作（マスクとシフト）",
    href: "anim/bit-ops.html",
    scenePath: "anim/stories/bit-ops.js",
    units: ["fe-b-2002"],
    refs: ["r-subb-bitop"],
    tier: "free",
    status: "published",
    cases: {
      q123: { chapter: "and-mask" }
    }
  },
  "test-design": {
    slug: "test-design",
    kind: "story",
    title: "テストデータの選び方",
    href: "anim/test-design.html",
    scenePath: "anim/stories/test-design.js",
    units: ["fe-a-2009"],
    refs: ["r-test-design"],
    tier: "free",
    status: "published",
    cases: {
      q127: { chapter: "boundary" }
    }
  },
  "evm": {
    slug: "evm",
    kind: "story",
    title: "出来高で進み具合を見る（EVM）",
    href: "anim/evm.html",
    scenePath: "anim/stories/evm.js",
    units: ["fe-a-0903"],
    refs: ["r-fp","r-evm"],
    tier: "free",
    status: "published",
    cases: {
      q83: { chapter: "fp" },
      q161: { chapter: "sv-cv" }
    }
  },
  "ppm-swot": {
    slug: "ppm-swot",
    kind: "story",
    title: "PPM と SWOT 分析",
    href: "anim/ppm-swot.html",
    scenePath: "anim/stories/ppm-swot.js",
    units: ["fe-a-1201"],
    refs: ["r-swot","r-ppm"],
    tier: "free",
    status: "published",
    cases: {
      q87: { chapter: "swot" },
      q88: { chapter: "ppm" }
    }
  },
  "decision": {
    slug: "decision",
    kind: "story",
    title: "ABC分析と期待値で決める",
    href: "anim/decision.html",
    scenePath: "anim/stories/decision.js",
    units: ["fe-a-2013"],
    refs: ["r-decision","r-qc-tools"],
    tier: "free",
    status: "published",
    cases: {
      q137: { chapter: "tree" },
      q138: { chapter: "abc" }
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
