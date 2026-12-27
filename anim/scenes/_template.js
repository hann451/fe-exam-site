/**
 * 量産テンプレート：アニメーション解説シーン定義（_template.js）
 *
 * 新しいテーマを追加する手順：
 * 1. このファイルを `anim/scenes/<slug>.js` にコピーする。
 * 2. `anim/_template.html` を `anim/<slug>.html` にコピーし、import 先を書き換える。
 * 3. `generate(input, mode)` で全ステップ配列を事前計算し、`check(steps, input, mode)` で不変条件を検証する。
 * 4. ルートの `anim-map.js` に登録し、`visual/manifest.json` の status と checks を更新する。
 * 5. `node scripts/check-anim-map.mjs` と `node scripts/check-visual-coverage.mjs` を実行して合格させる。
 *
 * 共通エンジン（E1〜E6）：
 * - E1 bars   : 配列・整列・探索（render-bars.js）
 * - E2 trace  : 擬似言語トレース（player.js 標準組み込み）
 * - E3 nodes  : スタック・キュー・木・状態遷移・ネットワーク（render-nodes.js 予定）
 * - E4 calc   : 計算ステップ展開（render-calc.js 予定）
 * - E5 svg    : 段階表示図解（render-svg-steps.js 予定）
 * - E6 table  : 比較表・分類カード（render-cards.js 予定）
 */

export const CODE_DEFAULT = [
  '1行目の擬似言語',
  '2行目の擬似言語',
  '完了',
];

export const templateScene = {
  slug: 'example-slug',
  title: 'テーマ名（1行タイトル）',
  summary: 'この図で分かることを1文（40字以内目安）で書く。',
  unitIds: ['fe-a-0202'], // unit-map.js / fe-sample.json の単元ID
  refKeys: ['r-complexity'], // ref-map.js の r-* キー
  renderer: 'bars', // 'bars' | 'nodes' | 'calc' | 'svg' | 'table'
  modes: [{ id: 'basic', label: '基本版' }],
  presets: [
    { id: 'default', label: '例題', input: [4, 2, 7, 1] },
    { id: 'worst', label: '最悪の並び', input: [7, 4, 2, 1] },
  ],
  cases: {
    // q15: { input: [5, 3, 8, 1, 4], mode: 'basic' },
  },

  randomInput(length = 5) {
    const out = [];
    while (out.length < length) {
      const v = 1 + Math.floor(Math.random() * 9);
      if (!out.includes(v)) out.push(v);
    }
    return out;
  },

  validate(raw) {
    let arr = raw;
    if (typeof raw === 'string') {
      arr = raw.trim().split(/[\s,、]+/).filter(Boolean).map(Number);
    }
    if (!Array.isArray(arr) || arr.length < 2 || arr.length > 8) {
      return { ok: false, error: '要素数は2〜8個にしてください' };
    }
    if (arr.some((v) => !Number.isInteger(v) || v < 1 || v > 99)) {
      return { ok: false, error: '1〜99の整数だけを入力してください' };
    }
    return { ok: true, value: arr.slice() };
  },

  getCode() {
    return CODE_DEFAULT;
  },

  /**
   * 純関数：全ステップ配列を事前計算して返す。
   * 各ステップは { state, marks, pointers, line, vars, say, counters, kind } を持つ。
   */
  generate(input) {
    const valid = this.validate(input);
    if (!valid.ok) throw new Error(valid.error);
    const a = valid.value.slice();
    return [
      {
        state: a.slice(),
        marks: { comparing: [], swapping: [], sorted: [] },
        pointers: {},
        line: 1,
        vars: { n: a.length },
        say: `初期状態 [${a.join(', ')}]`,
        counters: { pass: 0, comparisons: 0, swaps: 0 },
        kind: 'init',
      },
      {
        state: a.slice().sort((x, y) => x - y),
        marks: { comparing: [], swapping: [], sorted: a.map((_, i) => i) },
        pointers: {},
        line: 3,
        vars: { n: a.length },
        say: '完了状態',
        counters: { pass: 1, comparisons: 0, swaps: 0 },
        kind: 'done',
      },
    ];
  },

  /**
   * Node 自動検査用：エラー文字列の配列を返す（空配列なら合格）。
   */
  check(steps, input) {
    const errors = [];
    if (!Array.isArray(steps) || steps.length < 2) {
      errors.push('steps must contain at least 2 states');
      return errors;
    }
    if (JSON.stringify(steps[0].state) !== JSON.stringify(input)) {
      errors.push('initial state mismatch');
    }
    return errors;
  },
};
