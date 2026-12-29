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
  { term: '要素', paraphrase: '中身', accept: ['中身'], ignore: /基本的要素|6つの要素|②の要素|要素は6つ|要素の側|多要素|二要素|[12]要素/g },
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
  { term: '根', paraphrase: '一番上', accept: ['一番上'], ignore: /根本|根拠/g },
  { term: '葉', paraphrase: '下に何もない丸', accept: ['下に何もない丸'], ignore: /言葉/g },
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
  { term: 'ビット', paraphrase: '1桁', accept: ['1桁', '桁', '8ビット', '24ビット'], ignore: /4ビット|8ビット|16ビット|24ビット|32ビット/g },
  { term: 'ページ', paraphrase: '本', accept: ['本', 'Web'], ignore: /ページと|罠のページ|ページ内/g },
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
  { term: 'バックアップ', paraphrase: '控え', accept: ['控え', '全部', '日曜から', '前の日から', '前の日'] },
  { term: 'ロック', paraphrase: '使用中', accept: ['使用中'] },
  { term: 'ログ', paraphrase: '変更の記録', accept: ['変更の記録', '記録'], ignore: /プログラム|ログイン/g },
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
  { term: '独立', paraphrase: '影響しない', accept: ['影響しない', '相手から', '離れた', '関係のない', '利害', '独立していない'] },
  { term: '分散', paraphrase: '2乗の平均', accept: ['2乗の平均'] },
  { term: '画素', paraphrase: '点', accept: ['点'] },
  { term: '累計', paraphrase: '足した', accept: ['足した', '上から順に足して'] },
  { term: 'PV', paraphrase: '予定', accept: ['予定'] },
  { term: 'EV', paraphrase: 'できた', accept: ['できた', '終わった'] },
  { term: 'AC', paraphrase: '使った', accept: ['使った'] },
  { term: 'SV', paraphrase: '遅れ', accept: ['遅れ', '予定と比べ'] },
  { term: 'CV', paraphrase: 'お金', accept: ['お金', '使った額と比べ'] },
  // W5 terms (W5-C4, longest first)
  { term: 'デュプレックスシステム', paraphrase: '本番1台・控え', accept: ['本番1台', '控え'] },
  { term: 'SQLインジェクション', paraphrase: '命令の一部', accept: ['命令の一部', '命令として'] },
  { term: 'ボトムアップ見積り', paraphrase: '下から足す', accept: ['下から足す', '足して'] },
  { term: 'ホットスタンバイ', paraphrase: '起動して待つ', accept: ['起動して待つ', 'すぐ交代'] },
  { term: 'コールドスタンバイ', paraphrase: '止めて待つ', accept: ['止めて待つ'] },
  { term: 'デュアルシステム', paraphrase: '2台で同じ', accept: ['2台で同じ', '照合'] },
  { term: 'ロードモジュール', paraphrase: '実行できる形', accept: ['実行できる形'] },
  { term: 'ウォーターフォール', paraphrase: '順に', accept: ['順に', '順に進め'] },
  { term: 'プロトタイピング', paraphrase: '試作', accept: ['試作'] },
  { term: 'ワークパッケージ', paraphrase: '一番下', accept: ['一番下'] },
  { term: '情報システム戦略', paraphrase: 'IT', accept: ['IT', '経営戦略'] },
  { term: '差分バックアップ', paraphrase: '日曜から', accept: ['日曜から'] },
  { term: '増分バックアップ', paraphrase: '前の日から', accept: ['前の日から', '前日から'] },
  { term: 'フルバックアップ', paraphrase: '全部', accept: ['全部'] },
  { term: 'インシデント管理', paraphrase: '早く元に戻す', accept: ['早く元に戻す', '原因より先に'] },
  { term: 'サービスデスク', paraphrase: '窓口', accept: ['窓口'] },
  { term: 'フォローアップ', paraphrase: '直ったか', accept: ['直ったか'] },
  { term: 'ファイアウォール', paraphrase: '見張り・境目', accept: ['見張り', '境目'] },
  { term: 'プレースホルダ', paraphrase: '分ける', accept: ['分ける', '外に置く'] },
  { term: 'プログラム設計', paraphrase: '部品の中身', accept: ['部品の中身'] },
  { term: 'システムテスト', paraphrase: '全体', accept: ['全体', '外部設計'] },
  { term: 'インタプリタ', paraphrase: '1行ずつ', accept: ['1行ずつ'] },
  { term: 'ディレクトリ', paraphrase: '入れ物', accept: ['入れ物'] },
  { term: 'インシデント', paraphrase: '事故', accept: ['事故', '使えない'] },
  { term: 'エスケープ', paraphrase: '文字として', accept: ['文字として'] },
  { term: 'アジャイル', paraphrase: '短い区切り', accept: ['短い区切り', '少しずつ', '反復'] },
  { term: 'コンパイラ', paraphrase: '先に全部', accept: ['先に全部'] },
  { term: 'コード生成', paraphrase: '機械語', accept: ['機械語'] },
  { term: '単体テスト', paraphrase: '部品1つ', accept: ['部品1つ', '部品は'] },
  { term: '結合テスト', paraphrase: 'つないで', accept: ['つないで'] },
  { term: '運用テスト', paraphrase: '実際の業務', accept: ['実際の業務', '最後'] },
  { term: '絶対パス', paraphrase: '根から', accept: ['根から'] },
  { term: '相対パス', paraphrase: '今いる', accept: ['今いる'] },
  { term: 'カレント', paraphrase: '今いる', accept: ['今いる'] },
  { term: '字句解析', paraphrase: '単語', accept: ['単語'] },
  { term: '構文解析', paraphrase: '文法', accept: ['文法'] },
  { term: '意味解析', paraphrase: '意味', accept: ['意味'] },
  { term: '要件定義', paraphrase: '何を作るか', accept: ['何を作るか', '誤り', '最後', '一番上'] },
  { term: '外部設計', paraphrase: '見える', accept: ['見える', 'システムテスト'] },
  { term: '内部設計', paraphrase: '中の仕組み', accept: ['中の仕組み', 'つなぎ方'] },
  { term: '構成管理', paraphrase: '版', accept: ['版'] },
  { term: '問題管理', paraphrase: '原因', accept: ['原因'] },
  { term: '変更管理', paraphrase: '承認', accept: ['承認'] },
  { term: 'リリース', paraphrase: '本番へ', accept: ['本番へ'] },
  { term: '予備調査', paraphrase: '目星', accept: ['目星'] },
  { term: '改善勧告', paraphrase: '勧める', accept: ['勧める'] },
  { term: '監査証拠', paraphrase: '証拠', accept: ['証拠'] },
  { term: '封じ込め', paraphrase: '広がり', accept: ['広がり', '先に止める'] },
  { term: 'トークン', paraphrase: '合言葉', accept: ['合言葉'] },
  { term: 'CSIRT', paraphrase: '対応チーム', accept: ['対応チーム'] },
  { term: '最適化', paraphrase: '速く', accept: ['速く'] },
  { term: 'リンカ', paraphrase: 'つなぐ', accept: ['つなぐ'] },
  { term: 'ローダ', paraphrase: '読み込む', accept: ['読み込む'] },
  { term: '機密性', paraphrase: '見せない', accept: ['見せない'] },
  { term: '完全性', paraphrase: '書きかえ', accept: ['書きかえ'] },
  { term: '可用性', paraphrase: '使いたい', accept: ['使いたい'] },
  { term: '本調査', paraphrase: '詳しく', accept: ['詳しく'] },
  { term: '準委任', paraphrase: '作業', accept: ['作業'] },
  { term: 'ルート', paraphrase: '根・一番上', accept: ['根', '一番上'], ignore: /√（ルート）/g },
  { term: 'As-Is', paraphrase: '今の', accept: ['今の'] },
  { term: 'To-Be', paraphrase: '改善後', accept: ['改善後', '縮みました'] },
  { term: 'CSRF', paraphrase: '本人のふり', accept: ['本人のふり', '勝手な依頼'] },
  { term: 'XSS', paraphrase: 'ほかの人のブラウザ', accept: ['ほかの人のブラウザ', '罠'] },
  { term: 'DMZ', paraphrase: '区画', accept: ['区画', '分けた'] },
  { term: 'WAF', paraphrase: '中身', accept: ['中身'] },
  { term: 'WBS', paraphrase: '分ける・木の形', accept: ['分ける', '木の形'] },
  { term: 'SLA', paraphrase: '約束', accept: ['約束', '合意'] },
  { term: 'BPR', paraphrase: '根本から', accept: ['根本から'] },
  { term: 'RFI', paraphrase: '情報', accept: ['情報', '聞く'] },
  { term: 'RFP', paraphrase: '提案', accept: ['提案', '頼む'] },
  { term: '主系', paraphrase: '本番', accept: ['本番', '壊れたら'] },
  { term: '従系', paraphrase: '控え', accept: ['控え'] },
  { term: '請負', paraphrase: '完成', accept: ['完成', '作った会社', '指揮'] },
  { term: 'FW', paraphrase: '見張り・境目', accept: ['見張り', '境目', '通す', '3つ目', 'あて先'] },
  // W6 terms (W6-C3, longest first)
  { term: 'プロダクトライフサイクル', paraphrase: '一生', accept: ['一生'] },
  { term: '不正アクセス禁止法', paraphrase: 'なりすまし・ID', accept: ['なりすまし', 'ID'] },
  { term: 'リスクマトリクス', paraphrase: '表・4つのマス', accept: ['表', '4つのマス'] },
  { term: '個人情報保護法', paraphrase: '同意', accept: ['同意'] },
  { term: 'ダーウィンの海', paraphrase: '競争', accept: ['競争'] },
  { term: 'ITガバナンス', paraphrase: '経営者', accept: ['経営者'] },
  { term: 'シリアル伝送', paraphrase: '1本で順に', accept: ['1本で順に', '1本', '速くできる'] },
  { term: 'パラレル伝送', paraphrase: '何本かで同時', accept: ['何本かで同時', '4本'] },
  { term: 'ホットプラグ', paraphrase: '抜き挿し', accept: ['抜き挿し'] },
  { term: 'バスパワー', paraphrase: '電気も送る', accept: ['電気も送る'] },
  { term: 'アクセス権', paraphrase: 'できること', accept: ['できること'] },
  { term: 'モニタリング', paraphrase: '見張る', accept: ['見張る'] },
  { term: 'シリアル', paraphrase: '1本', accept: ['1本', '1本で順に', '速く'] },
  { term: 'パラレル', paraphrase: '4本', accept: ['4本', '何本かで同時'] },
  { term: '最小権限', paraphrase: '必要な分だけ', accept: ['必要な分だけ', '必要な権限だけ'] },
  { term: '職務分離', paraphrase: '別の人', accept: ['別の人'] },
  { term: '内部統制', paraphrase: '仕組み', accept: ['仕組み', 'ルールと仕組み'] },
  { term: '統制環境', paraphrase: '社風・土台', accept: ['社風', '土台'] },
  { term: 'キャズム', paraphrase: '溝', accept: ['溝', '大きく変わる', '間'] },
  { term: '偽装請負', paraphrase: '違法', accept: ['違法', '直接指示'] },
  { term: '著作権', paraphrase: '表現', accept: ['表現', 'コード', '守られる', '誰のもの', '指揮'] },
  { term: '特許権', paraphrase: '発明', accept: ['発明'] },
  { term: '意匠権', paraphrase: 'デザイン', accept: ['デザイン'] },
  { term: '商標権', paraphrase: 'マーク・ロゴ', accept: ['マーク', 'ロゴ'] },
  { term: '死の谷', paraphrase: 'お金', accept: ['お金', '資金'] },
  { term: '魔の川', paraphrase: '製品の形', accept: ['製品の形'] },
  { term: 'モニタ', paraphrase: '見張る', accept: ['見張る', '確かめる'] },
  { term: 'IrDA', paraphrase: '赤外線', accept: ['赤外線'] },
  { term: 'IEEE', paraphrase: '電気・LAN', accept: ['電気', 'LAN'] },
  { term: '回避', paraphrase: 'やめる', accept: ['やめる', 'なくして', '4つ', 'マスの位置'], ignore: /回避策/g },
  { term: '低減', paraphrase: '減らす', accept: ['減らす', '読まれにくく', '4つ', 'マスの位置'] },
  { term: '移転', paraphrase: '他へ回す・保険', accept: ['他へ回す', '保険', '4つ', 'マスの位置'] },
  { term: '受容', paraphrase: '受け入れる', accept: ['受け入れる', '何もしない', '4つ', 'マスの位置', '対策費'] },
  { term: 'NFC', paraphrase: 'かざす', accept: ['かざす', '近く', '電波'] },
  { term: 'ERP', paraphrase: '会社全体', accept: ['会社全体', 'まとめて'] },
  { term: 'SCM', paraphrase: '仕入から販売', accept: ['仕入から販売', '供給'] },
  { term: 'CRM', paraphrase: '顧客', accept: ['顧客'] },
  { term: 'SFA', paraphrase: '営業', accept: ['営業'] },
  { term: 'W3C', paraphrase: 'Web', accept: ['Web'] },
  { term: '派遣', paraphrase: '人を借りる', accept: ['人を借りる', '派遣先', '指示'] },
  { term: '4P', paraphrase: '売る側', accept: ['売る側', '買う側', '4C'] },
  { term: '4C', paraphrase: '買う側', accept: ['買う側'] },
];

/**
 * 文字列内の専門用語を検出し、初出時に言い換えが含まれているか検証する。
 * v3検査順: context → ask → (hint) → steps (why, say) → learned → sowhat
 * @param {object} chapter
 * @returns {Array<{chapterId: string, term: string, paraphrase: string, text: string}>}
 */
export function validateChapterGlossary(chapter) {
  const texts = [];
  // Screen B shows context + ask together
  const screenB = [chapter.context, chapter.ask].filter(Boolean).join(' ');
  if (screenB) texts.push(screenB);
  if (chapter.hint) texts.push(chapter.hint);
  // Screen C shows each step's why + say together
  for (const step of chapter.steps || []) {
    const stepText = [step.why, step.say].filter(Boolean).join(' ');
    if (stepText) texts.push(stepText);
  }
  // Screen D shows learned + sowhat together
  const screenD = [chapter.learned, chapter.sowhat].filter(Boolean).join(' ');
  if (screenD) texts.push(screenD);

  // Match longest terms first so compound terms (e.g. SQLインジェクション, 差分バックアップ) mask shorter substrings
  const orderedGlossary = GLOSSARY.slice().sort((a, b) => b.term.length - a.term.length);

  const seen = new Set();
  const violations = [];

  for (const rawText of texts) {
    let masked = rawText;
    for (const entry of orderedGlossary) {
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
