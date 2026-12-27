// FE学習サイト：アニメーション解説対応表（UNIT_MAP fe-* / REF_MAP r-* / BANK qID と連動）
// status: "published" | "draft"
// tier: "free" | "kit"
const ANIM_MAP = {
  "bubble-sort": {
    slug: "bubble-sort",
    title: "バブルソート（隣同士の比較と交換）",
    href: "anim/bubble-sort.html",
    scenePath: "anim/scenes/bubble-sort.js",
    units: ["fe-a-0202", "fe-b-0105"],
    refs: ["r-complexity", "r-subb-search-sort"],
    tier: "free",
    status: "published",
    cases: {
      q15: { input: [5, 3, 8, 1, 4], mode: "basic" },
      q108: { input: [5, 2, 4], mode: "basic" }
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
