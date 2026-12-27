# 動きで分かるアニメーション解説 — 量産ガイド

## 構成
- `anim/core/player.js` / `player.css`: 全テーマ共通の再生エンジン・操作バー・擬似言語トレース・変数表・URL往復処理
- `anim/renderers/render-bars.js`: Engine E1（棒グラフ：バブル／選択／挿入／クイック／マージ／ヒープ／探索）
- `anim/scenes/<slug>.js`: テーマ固有の純関数（100行前後目安）
- `anim/<slug>.html`: 数行のシェルHTML
- `anim/scenes/_template.js` / `anim/_template.html`: 量産テンプレート
- `anim-map.js`: `fe-*` 単元ID・`r-*` 解説箇所・クイズ問題IDとの対応表
- `visual/manifest.json`: 全55単元の視覚資料割り当て表（網羅率の正本）

## 5つの形式と6つの共通エンジン
| 記号 | 形式 | 共通エンジン |
|---|---|---|
| A | アニメーション | E1（配列棒グラフ）, E2（擬似言語トレース）, E3（ノード・矢印） |
| I | 対話デモ | E1 / E3 / E4 |
| S | 計算ステップ表示 | E4（計算ステップ） |
| F | 段階表示の図解 | E5（段階SVG） |
| T | 比較表・分類カード | E6（表・カード） |

## 新規1本の追加手順
1. `anim/scenes/_template.js` を `anim/scenes/<slug>.js` にコピーして `generate()` と `check()` を実装する。
2. `anim/_template.html` を `anim/<slug>.html` にコピーして `import` 先を差し替える。
3. `anim-map.js` に `<slug>` を登録し、必要なら `learn.html` の該当 `data-spot` に `data-anim="<slug>"` を追加する。
4. `visual/manifest.json` の対象単元の `status` / `href` / `checks` を更新する。
5. 自動検査をすべて通す：
   - `node scripts/check-anim-map.mjs`
   - `node scripts/check-visual-coverage.mjs`
   - `node scripts/check-unit-map.mjs`
   - `node scripts/check-ref-map.mjs`

## 品質ゲート（6項目すべて合格で published）
1. `mobile390`: 390px幅で横はみ出しなし・全操作ボタン44px以上
2. `reducedMotion`: `prefers-reduced-motion: reduce` で移動演出と自動再生を抑制
3. `darkMode`: ダークモードでコントラスト確保
4. `nonColorCue`: 色だけに依存せず記号・枠線・ラベルで状態を区別
5. `keyboard`: `←`/`→`/`Space` で操作可能
6. `fastFeedback`: 押下から100ms以内に視覚変化
