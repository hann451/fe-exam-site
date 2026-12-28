/**
 * 用語の言い換え辞書（P4）
 * 章で初めて用語を出すときは、同じ文（またはその場の説明）に言い換えを含める。
 */

export const GLOSSARY = [
  { term: '線形探索', paraphrase: '前から順に探す', accept: ['前から順に探す', '前から1枚ずつ'] },
  { term: '2分探索', paraphrase: '真ん中から半分ずつ探す', accept: ['真ん中から半分ずつ', '真ん中を見て半分ずつ', '半分ずつ'] },
  { term: '関数の呼び出し', paraphrase: '仕事を頼む', accept: ['仕事を頼む', '仕事を頼み'] },
  { term: '比較回数', paraphrase: '比べた回数', accept: ['比べた回数'] },
  { term: '配列', paraphrase: '箱の並び', accept: ['箱の並び', '箱が並'] },
  { term: '添字', paraphrase: '何番目か', accept: ['何番目か'] },
  { term: '要素', paraphrase: '中身', accept: ['中身'] },
  { term: '変数', paraphrase: '名前つきの箱', accept: ['名前つきの箱'] },
  { term: '←', paraphrase: '箱に入れる', accept: ['箱に入れる'] },
  { term: '探索', paraphrase: '探すこと', accept: ['探す', '探すこと', '探し'] },
  { term: '整列', paraphrase: '並べ替え', accept: ['並べ替え', '並べる', '並んだ'] },
  { term: '番兵', paraphrase: '見張り役', accept: ['見張り役'] },
  { term: 'スタック', paraphrase: '積み重ね', accept: ['積み重ね'] },
  { term: 'キュー', paraphrase: '行列', accept: ['行列'] },
  { term: 'ポインタ', paraphrase: '矢印', accept: ['矢印'] },
  { term: '戻り値', paraphrase: '持って帰る答え', accept: ['持って帰る答え', '持ち帰る答え'] },
  { term: '再帰', paraphrase: '自分を呼ぶ', accept: ['自分を呼ぶ', '自分を呼び'] },
  { term: 'ノード', paraphrase: '丸', accept: ['丸'] },
  { term: '節', paraphrase: '丸', accept: ['丸'] },
  { term: '根', paraphrase: '一番上', accept: ['一番上'] },
  { term: '葉', paraphrase: '下に何もない丸', accept: ['下に何もない丸'], ignore: /言葉/ },
  { term: '重み', paraphrase: '桁の値', accept: ['桁の値'] },
  { term: '2の補数', paraphrase: '負の数', accept: ['負の数', 'マイナス'] },
  { term: 'クロック', paraphrase: '時計の1刻み', accept: ['時計の1刻み', '1刻み'] },
  { term: 'CPI', paraphrase: '1命令に', accept: ['1命令に'] },
  { term: 'MIPS', paraphrase: '100万', accept: ['百万', '100万'] },
  { term: 'パイプライン', paraphrase: '重ねて', accept: ['重ねて'] },
  { term: '割込み', paraphrase: '中断', accept: ['中断', '途中で'] },
  { term: 'キャッシュ', paraphrase: '近い置き場', accept: ['近い', '近く', '速い置き場'] },
  { term: '主記憶', paraphrase: '遠い置き場', accept: ['遠い'] },
  { term: 'ヒット率', paraphrase: '割合', accept: ['10回中', '割合'] },
  { term: 'ヒット', paraphrase: 'ある', accept: ['ある'] },
  { term: 'ミス', paraphrase: 'ない', accept: ['ない'] },
  { term: 'ライトバック', paraphrase: 'あとで', accept: ['あとで'] },
  { term: 'ライトスルー', paraphrase: '毎回', accept: ['毎回'] },
  { term: '実効アクセス時間', paraphrase: '平均', accept: ['平均'] },
  { term: '稼働率', paraphrase: '動いた割合', accept: ['動いた割合', '動いている割合'] },
  { term: 'MTBF', paraphrase: '動き続ける平均', accept: ['動き続ける', '動く平均'] },
  { term: 'MTTR', paraphrase: '直す平均', accept: ['直す'] },
  { term: '直列', paraphrase: '一列', accept: ['一列'] },
  { term: '並列', paraphrase: '2本の道', accept: ['2本の道'] },
  { term: 'ネットワーク部', paraphrase: 'まとまりの番号', accept: ['まとまりの番号'] },
  { term: 'ホスト部', paraphrase: '1台ずつの番号', accept: ['1台ずつの番号'] },
  { term: 'ブロードキャスト', paraphrase: '全員あて', accept: ['全員あて'] },
  { term: 'サブネットマスク', paraphrase: '区切りの印', accept: ['区切りの印'] },
  { term: 'クリティカルパス', paraphrase: '一番長い道', accept: ['一番長い', '余裕のない'] },
  { term: '固定費', paraphrase: '家賃など', accept: ['売れなくても', '家賃'] },
  { term: '変動費率', paraphrase: '1個ごと', accept: ['1個ごと'] },
  { term: '変動費', paraphrase: '1個ごと', accept: ['1個ごと'] },
  { term: '損益分岐点', paraphrase: '利益0', accept: ['利益0'] },
];

/**
 * 文字列内の専門用語を検出し、初出時に言い換えが含まれているか検証する。
 * @param {object} chapter
 * @returns {Array<{chapterId: string, term: string, paraphrase: string, text: string}>}
 */
export function validateChapterGlossary(chapter) {
  const texts = [];
  if (chapter.hint) texts.push(chapter.hint);
  for (const step of chapter.steps || []) {
    if (step.say) texts.push(step.say);
  }
  if (chapter.summary) texts.push(chapter.summary);

  const seen = new Set();
  const violations = [];

  for (const rawText of texts) {
    let masked = rawText;
    for (const entry of GLOSSARY) {
      if (entry.ignore && entry.ignore.test(masked)) {
        masked = masked.replace(entry.ignore, (m) => '　'.repeat(m.length));
      }
      if (!masked.includes(entry.term)) continue;

      // Mask longer terms so e.g. 線形探索 does not also trigger 探索 separately
      const prevMasked = masked;
      masked = masked.split(entry.term).join('　'.repeat(entry.term.length));

      if (seen.has(entry.term)) continue;
      seen.add(entry.term);

      const hasParaphrase = entry.accept.some((alt) => rawText.includes(alt));
      if (!hasParaphrase) {
        violations.push({
          chapterId: chapter.id,
          term: entry.term,
          paraphrase: entry.paraphrase,
          text: rawText,
        });
      }
      // keep masked updated
      void prevMasked;
    }
  }
  return violations;
}
