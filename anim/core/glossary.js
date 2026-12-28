/**
 * 用語の言い換え辞書（P4）
 * 章で初めて用語を出すときは、同じ文（またはその場の説明）に言い換えを含める。
 * v3: context → ask → (hint) → steps(why, say) → learned → sowhat の順で検査する。
 */

export const GLOSSARY = [
  { term: '線形探索', paraphrase: '前から順に探す', accept: ['前から順に探す', '前から1枚ずつ', '前から見る'] },
  { term: '2分探索', paraphrase: '真ん中から半分ずつ探す', accept: ['真ん中から半分ずつ', '真ん中を見て半分ずつ', '半分ずつ', '真ん中と比べ'] },
  { term: '関数の呼び出し', paraphrase: '仕事を頼む', accept: ['仕事を頼む', '仕事を頼み'] },
  { term: '比較回数', paraphrase: '比べた回数', accept: ['比べた回数'] },
  { term: '配列', paraphrase: '箱の並び', accept: ['箱の並び', '箱が並', '箱がすき間なく並', '箱が縦横に並'] },
  { term: '添字', paraphrase: '何番目か', accept: ['何番目か', '番号'] },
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
  { term: '再帰', paraphrase: '自分を呼ぶ', accept: ['自分を呼ぶ', '自分を呼び', '自分自身を呼び'] },
  { term: 'ノード', paraphrase: '丸', accept: ['丸'] },
  { term: '節', paraphrase: '丸', accept: ['丸'] },
  { term: '根', paraphrase: '一番上', accept: ['一番上'] },
  { term: '葉', paraphrase: '下に何もない丸', accept: ['下に何もない丸'], ignore: /言葉/ },
  { term: '重み', paraphrase: '桁の値', accept: ['桁の値', '何を表す桁', '手間'] },
  { term: '2の補数', paraphrase: '負の数', accept: ['負の数', 'マイナス'] },
  { term: 'クロック', paraphrase: '時計の1刻み', accept: ['時計の1刻み', '1刻み'] },
  { term: 'CPI', paraphrase: '1命令に', accept: ['1命令に'] },
  { term: 'MIPS', paraphrase: '100万', accept: ['百万', '100万'] },
  { term: 'パイプライン', paraphrase: '重ねて', accept: ['重ねて', '重ねると'] },
  { term: '割込み', paraphrase: '中断', accept: ['中断', '途中で'] },
  { term: 'キャッシュ', paraphrase: '近い置き場', accept: ['近い', '近く', '速い置き場'] },
  { term: '主記憶', paraphrase: '遠い置き場', accept: ['遠い', '机'] },
  { term: 'ヒット率', paraphrase: '割合', accept: ['10回中', '割合'] },
  { term: 'ヒット', paraphrase: 'ある', accept: ['ある', 'あれば', '見つかる'] },
  { term: 'ミス', paraphrase: 'ない', accept: ['ない', 'なければ'] },
  { term: 'ライトバック', paraphrase: 'あとで', accept: ['あとで'] },
  { term: 'ライトスルー', paraphrase: '毎回', accept: ['毎回'] },
  { term: '実効アクセス時間', paraphrase: '平均', accept: ['平均'] },
  { term: '稼働率', paraphrase: '動いた割合', accept: ['動いた割合', '動いている割合'] },
  { term: 'MTBF', paraphrase: '動き続ける平均', accept: ['動き続ける', '動く平均'] },
  { term: 'MTTR', paraphrase: '直す平均', accept: ['直す'] },
  { term: '直列', paraphrase: '一列', accept: ['一列'] },
  { term: '並列', paraphrase: '2本の道', accept: ['2本の道', '並べて'] },
  { term: 'ネットワーク部', paraphrase: 'まとまりの番号', accept: ['まとまりの番号'] },
  { term: 'ホスト部', paraphrase: '1台ずつの番号', accept: ['1台ずつの番号'] },
  { term: 'ブロードキャスト', paraphrase: '全員あて', accept: ['全員あて'] },
  { term: 'サブネットマスク', paraphrase: '区切りの印', accept: ['区切りの印'] },
  { term: 'クリティカルパス', paraphrase: '一番長い道', accept: ['一番長い', '余裕のない'] },
  { term: '固定費', paraphrase: '家賃など', accept: ['売れなくても', '家賃', '毎月'] },
  { term: '変動費率', paraphrase: '1個ごと', accept: ['1個ごと'] },
  { term: '変動費', paraphrase: '1個ごと', accept: ['1個ごと'] },
  { term: '損益分岐点', paraphrase: '利益0', accept: ['利益0', '損も得もない'] },
  // W3 terms (D6)
  { term: 'ハフマン符号', paraphrase: 'よく出る記号を短く', accept: ['よく出る記号を短く'] },
  { term: 'パリティ', paraphrase: '見張り', accept: ['見張り'] },
  { term: 'ビット', paraphrase: '1桁', accept: ['1桁', '桁', '8ビット', '24ビット'], ignore: /8ビット|16ビット|24ビット|32ビット/ },
  { term: 'ページ', paraphrase: '本', accept: ['本', 'Web'] },
  { term: 'FIFO', paraphrase: '先に入った', accept: ['先に入った'] },
  { term: 'LRU', paraphrase: '最後に使った', accept: ['最後に使った', '長く使って'] },
  { term: '実行可能', paraphrase: '順番待ち', accept: ['順番待ち'] },
  { term: '共通鍵', paraphrase: '同じ鍵', accept: ['同じ鍵'] },
  { term: '公開鍵', paraphrase: '配って', accept: ['配って', '配る', '配布'] },
  { term: '秘密鍵', paraphrase: '自分だけ', accept: ['自分だけ', '対の'] },
  { term: '暗号文', paraphrase: '読めない文', accept: ['読めない文', '読めなく'] },
  { term: '署名', paraphrase: '本人の印', accept: ['本人の印', '印'] },
  { term: '正規化', paraphrase: '表を分け', accept: ['表を分け'] },
  { term: '主キー', paraphrase: '1行が決まる', accept: ['1行が決まる'] },
  { term: '第1正規形', paraphrase: '1マスに1つ', accept: ['1マスに1つ'] },
  { term: '第2正規形', paraphrase: '一部だけで決まる', accept: ['一部だけで決まる'] },
  { term: '第3正規形', paraphrase: 'キー以外で決まる', accept: ['キー以外で決まる'] },
  { term: 'デッドロック', paraphrase: '待ち合', accept: ['待ち合'] },
  { term: 'ロールフォワード', paraphrase: 'やり直して', accept: ['やり直して'] },
  { term: 'ロールバック', paraphrase: '取り消して', accept: ['取り消して'] },
  { term: 'バックアップ', paraphrase: '控え', accept: ['控え'] },
  { term: 'ロック', paraphrase: '使用中', accept: ['使用中'] },
  { term: 'ログ', paraphrase: '変更の記録', accept: ['変更の記録'], ignore: /プログラム/g },
  { term: 'カプセル化', paraphrase: '荷札を重ね', accept: ['荷札を重ね'] },
  { term: 'ポート番号', paraphrase: 'どのアプリ', accept: ['どのアプリ'] },
  { term: 'IPアドレス', paraphrase: 'どのコンピュータ', accept: ['どのコンピュータ', '住所', '番号'] },
  { term: 'MACアドレス', paraphrase: '隣の機器', accept: ['隣の機器'] },
  { term: '3ウェイハンドシェイク', paraphrase: '3回のやりとり', accept: ['3回のやりとり'] },
  { term: '受理状態', paraphrase: '二重丸', accept: ['二重丸'] },
  { term: '正規表現', paraphrase: '型', accept: ['型'] },
  { term: 'インスタンス', paraphrase: '実体', accept: ['実体'] },
  { term: 'クラス', paraphrase: '設計図', accept: ['設計図'] },
  { term: '参照', paraphrase: '場所', accept: ['場所'] },
  { term: '継承', paraphrase: '引き継', accept: ['引き継'] },
  { term: '再定義', paraphrase: '書き直', accept: ['書き直'] },
  // W4 terms (W4-C4, longest first)
  { term: 'ファンクションポイント', paraphrase: '機能', accept: ['機能', '規模'] },
  { term: '判定条件網羅', paraphrase: '両方', accept: ['両方'] },
  { term: '命令網羅', paraphrase: '全部の行', accept: ['全部の行'] },
  { term: 'サンプリング', paraphrase: '測る', accept: ['測る'] },
  { term: 'ド・モルガン', paraphrase: '書きかえ', accept: ['書きかえ'] },
  { term: '境界値分析', paraphrase: '境目', accept: ['境目'] },
  { term: '真理値表', paraphrase: '表', accept: ['表', '4通り'] },
  { term: '標準偏差', paraphrase: 'ばらつき', accept: ['ばらつき'] },
  { term: '半加算器', paraphrase: '1桁の足し算', accept: ['1桁の足し算'] },
  { term: '可逆圧縮', paraphrase: '戻せる', accept: ['戻せる'] },
  { term: '同値分割', paraphrase: 'グループ', accept: ['グループ'] },
  { term: 'ORDER BY', paraphrase: '並べる', accept: ['並べる'] },
  { term: 'GROUP BY', paraphrase: 'まとめ', accept: ['まとめ'] },
  { term: 'ABC分析', paraphrase: '3群', accept: ['3群', '重点'] },
  { term: '桁上がり', paraphrase: '上の桁', accept: ['上の桁'] },
  { term: 'HAVING', paraphrase: 'グループ', accept: ['グループ', 'まとめた後'] },
  { term: 'WHERE', paraphrase: '条件', accept: ['条件'] },
  { term: 'DESC', paraphrase: '大きい順', accept: ['大きい順'] },
  { term: 'SWOT', paraphrase: '4つ', accept: ['4つ', '内部'] },
  { term: '期待値', paraphrase: '平均', accept: ['平均', '金額×確率'] },
  { term: 'ゲート', paraphrase: '部品', accept: ['部品'] },
  { term: 'バイト', paraphrase: '8ビット', accept: ['8ビット', '8で割', '1バイト'] },
  { term: 'マスク', paraphrase: '型紙', accept: ['型紙', '印', '区切り'] },
  { term: 'シフト', paraphrase: 'ずらす', accept: ['ずらす', 'ずらし'] },
  { term: 'SQL', paraphrase: '命令', accept: ['命令'] },
  { term: 'XOR', paraphrase: '違う', accept: ['違う', '入れかわる', '反転', '同じなので'] },
  { term: 'NOT', paraphrase: '反転', accept: ['反転', '入れかえ'] },
  { term: 'EVM', paraphrase: '出来高', accept: ['出来高'] },
  { term: 'PPM', paraphrase: '4つ', accept: ['4つ'] },
  { term: '独立', paraphrase: '影響しない', accept: ['影響しない'] },
  { term: '分散', paraphrase: '2乗の平均', accept: ['2乗の平均'] },
  { term: '画素', paraphrase: '点', accept: ['点'] },
  { term: '累計', paraphrase: '足した', accept: ['足した', '上から順に足して'] },
  { term: 'PV', paraphrase: '予定', accept: ['予定'] },
  { term: 'EV', paraphrase: 'できた', accept: ['できた', '終わった'] },
  { term: 'AC', paraphrase: '使った', accept: ['使った'] },
  { term: 'SV', paraphrase: '遅れ', accept: ['遅れ', '予定と比べ'] },
  { term: 'CV', paraphrase: 'お金', accept: ['お金', '使った額と比べ'] },
];

/**
 * 文字列内の専門用語を検出し、初出時に言い換えが含まれているか検証する。
 * v3検査順: context → ask → (hint) → steps (why, say) → learned → sowhat
 * @param {object} chapter
 * @returns {Array<{chapterId: string, term: string, paraphrase: string, text: string}>}
 */
export function validateChapterGlossary(chapter) {
  const texts = [];
  if (chapter.context) texts.push(chapter.context);
  if (chapter.ask) texts.push(chapter.ask);
  if (chapter.hint) texts.push(chapter.hint);
  for (const step of chapter.steps || []) {
    if (step.why) texts.push(step.why);
    if (step.say) texts.push(step.say);
  }
  if (chapter.learned) texts.push(chapter.learned);
  if (chapter.sowhat) texts.push(chapter.sowhat);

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
    }
  }
  return violations;
}
