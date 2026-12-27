// つづくノート（fe-sample.json）の全38単元 → FE学習サイト（learn.html / quiz.html）対応表
// learnCover / quizCover: "full"（対応あり） | "partial"（一部対応） | "none"（対応なし）
const UNIT_MAP = {
  "fe-a-0101": {
    title: "基数変換と数値表現",
    anchor: "ch1",
    chapter: "第1章 基礎理論",
    units: ["数値表現と基数変換"],
    learnCover: "full",
    quizCover: "full"
  },
  "fe-a-0102": {
    title: "論理演算と集合",
    anchor: "ch1",
    chapter: "第1章 基礎理論",
    units: ["論理演算と集合"],
    learnCover: "full",
    quizCover: "full"
  },
  "fe-a-0103": {
    title: "確率と統計の基礎",
    anchor: "ch1",
    chapter: "第1章 基礎理論",
    units: ["確率と統計"],
    learnCover: "full",
    quizCover: "full"
  },
  "fe-a-0104": {
    title: "情報理論と符号化",
    anchor: "ch1",
    chapter: "第1章 基礎理論",
    units: [],
    learnCover: "none",
    quizCover: "none"
  },
  "fe-a-0201": {
    title: "データ構造（配列・リスト・木）",
    anchor: "ch1",
    chapter: "第1章 基礎理論",
    units: ["計算量とアルゴリズム基礎"],
    learnCover: "partial",
    quizCover: "partial"
  },
  "fe-a-0202": {
    title: "探索・整列アルゴリズムと計算量",
    anchor: "ch1",
    chapter: "第1章 基礎理論",
    units: ["計算量とアルゴリズム基礎"],
    learnCover: "full",
    quizCover: "full"
  },
  "fe-a-0301": {
    title: "プロセッサと命令実行",
    anchor: "ch2",
    chapter: "第2章 コンピュータシステム",
    units: ["CPUと命令実行"],
    learnCover: "full",
    quizCover: "full"
  },
  "fe-a-0302": {
    title: "主記憶・キャッシュ・補助記憶",
    anchor: "ch2",
    chapter: "第2章 コンピュータシステム",
    units: ["キャッシュとメモリ", "補助記憶とRAID"],
    learnCover: "full",
    quizCover: "full"
  },
  "fe-a-0303": {
    title: "入出力インタフェースとバス",
    anchor: "ch2",
    chapter: "第2章 コンピュータシステム",
    units: ["CPUと命令実行"],
    learnCover: "partial",
    quizCover: "partial"
  },
  "fe-a-0401": {
    title: "システム構成と稼働率計算",
    anchor: "ch2",
    chapter: "第2章 コンピュータシステム",
    units: ["システム構成と稼働率"],
    learnCover: "full",
    quizCover: "full"
  },
  "fe-a-0402": {
    title: "オペレーティングシステムとタスク管理",
    anchor: "ch2",
    chapter: "第2章 コンピュータシステム",
    units: ["仮想記憶"],
    learnCover: "none",
    quizCover: "partial"
  },
  "fe-a-0501": {
    title: "データベース設計と正規化",
    anchor: "ch4",
    chapter: "第4章 データベース",
    units: ["関係モデルと正規化"],
    learnCover: "full",
    quizCover: "full"
  },
  "fe-a-0502": {
    title: "SQL操作とトランザクション管理",
    anchor: "ch4",
    chapter: "第4章 データベース",
    units: ["SQL", "トランザクションと障害回復"],
    learnCover: "full",
    quizCover: "full"
  },
  "fe-a-0601": {
    title: "ネットワーク基礎とTCP/IP",
    anchor: "ch3",
    chapter: "第3章 ネットワーク",
    units: ["TCP/IPとプロトコル", "IPアドレスとサブネット", "伝送時間の計算"],
    learnCover: "full",
    quizCover: "full"
  },
  "fe-a-0602": {
    title: "ネットワーク機器と応用プロトコル",
    anchor: "ch3",
    chapter: "第3章 ネットワーク",
    units: ["LANとネットワーク機器", "TCP/IPとプロトコル"],
    learnCover: "full",
    quizCover: "full"
  },
  "fe-a-0701": {
    title: "情報セキュリティ基礎と暗号技術",
    anchor: "ch5",
    chapter: "第5章 セキュリティ",
    units: ["暗号と認証"],
    learnCover: "full",
    quizCover: "full"
  },
  "fe-a-0702": {
    title: "認証・攻撃手法とセキュリティ対策",
    anchor: "ch5",
    chapter: "第5章 セキュリティ",
    units: ["攻撃手法", "対策技術とセキュリティ管理"],
    learnCover: "full",
    quizCover: "full"
  },
  "fe-a-0801": {
    title: "システム開発プロセスとテスト手法",
    anchor: "ch6",
    chapter: "第6章 マネジメント・ストラテジ",
    units: [],
    learnCover: "partial",
    quizCover: "none"
  },
  "fe-a-0901": {
    title: "プロジェクトマネジメントの基礎",
    anchor: "ch6",
    chapter: "第6章 マネジメント・ストラテジ",
    units: ["プロジェクトマネジメント"],
    learnCover: "full",
    quizCover: "full"
  },
  "fe-a-0902": {
    title: "工程管理とアローダイアグラム",
    anchor: "ch6",
    chapter: "第6章 マネジメント・ストラテジ",
    units: ["プロジェクトマネジメント"],
    learnCover: "full",
    quizCover: "full"
  },
  "fe-a-0903": {
    title: "コスト見積りとリスク管理",
    anchor: "ch6",
    chapter: "第6章 マネジメント・ストラテジ",
    units: ["プロジェクトマネジメント"],
    learnCover: "partial",
    quizCover: "partial"
  },
  "fe-a-1001": {
    title: "ITサービスマネジメントとSLA",
    anchor: "ch6",
    chapter: "第6章 マネジメント・ストラテジ",
    units: ["サービスマネジメントと監査"],
    learnCover: "partial",
    quizCover: "partial"
  },
  "fe-a-1002": {
    title: "システム監査の手順と報告書",
    anchor: "ch6",
    chapter: "第6章 マネジメント・ストラテジ",
    units: ["サービスマネジメントと監査"],
    learnCover: "partial",
    quizCover: "partial"
  },
  "fe-a-1003": {
    title: "内部統制とITガバナンス",
    anchor: "ch6",
    chapter: "第6章 マネジメント・ストラテジ",
    units: [],
    learnCover: "none",
    quizCover: "none"
  },
  "fe-a-1101": {
    title: "企業活動と財務諸表・損益分岐点",
    anchor: "ch6",
    chapter: "第6章 マネジメント・ストラテジ",
    units: [],
    learnCover: "none",
    quizCover: "none"
  },
  "fe-a-1102": {
    title: "法務（知的財産権・関連法規）",
    anchor: "ch6",
    chapter: "第6章 マネジメント・ストラテジ",
    units: ["法務と標準化"],
    learnCover: "full",
    quizCover: "full"
  },
  "fe-a-1201": {
    title: "経営戦略とマーケティング分析",
    anchor: "ch6",
    chapter: "第6章 マネジメント・ストラテジ",
    units: ["経営戦略とシステム戦略"],
    learnCover: "full",
    quizCover: "full"
  },
  "fe-a-1202": {
    title: "技術戦略とビジネスインダストリ",
    anchor: "ch6",
    chapter: "第6章 マネジメント・ストラテジ",
    units: ["経営戦略とシステム戦略"],
    learnCover: "partial",
    quizCover: "partial"
  },
  "fe-a-1301": {
    title: "システム戦略と業務プロセス改善",
    anchor: "ch6",
    chapter: "第6章 マネジメント・ストラテジ",
    units: ["経営戦略とシステム戦略"],
    learnCover: "partial",
    quizCover: "partial"
  },
  "fe-a-1302": {
    title: "システム企画・要件と調達",
    anchor: "ch6",
    chapter: "第6章 マネジメント・ストラテジ",
    units: [],
    learnCover: "none",
    quizCover: "none"
  },
  "fe-b-0101": {
    title: "擬似言語の基本構造とトレース",
    anchor: "subjectb",
    chapter: "科目B アルゴリズムとセキュリティ",
    units: ["擬似言語のトレース"],
    learnCover: "full",
    quizCover: "full"
  },
  "fe-b-0102": {
    title: "配列・文字列の操作と走査",
    anchor: "subjectb",
    chapter: "科目B アルゴリズムとセキュリティ",
    units: ["配列とループ"],
    learnCover: "full",
    quizCover: "full"
  },
  "fe-b-0103": {
    title: "スタック・キュー・連結リストの実装",
    anchor: "subjectb",
    chapter: "科目B アルゴリズムとセキュリティ",
    units: ["リスト・スタック・キュー"],
    learnCover: "full",
    quizCover: "full"
  },
  "fe-b-0104": {
    title: "再帰処理と木・グラフ探索",
    anchor: "subjectb",
    chapter: "科目B アルゴリズムとセキュリティ",
    units: ["探索・整列・再帰"],
    learnCover: "partial",
    quizCover: "partial"
  },
  "fe-b-0105": {
    title: "探索・整列アルゴリズムの応用",
    anchor: "subjectb",
    chapter: "科目B アルゴリズムとセキュリティ",
    units: ["探索・整列・再帰"],
    learnCover: "full",
    quizCover: "full"
  },
  "fe-b-0106": {
    title: "オブジェクト指向とプログラム設計",
    anchor: "subjectb",
    chapter: "科目B アルゴリズムとセキュリティ",
    units: [],
    learnCover: "none",
    quizCover: "none"
  },
  "fe-b-0201": {
    title: "脆弱性対策とインシデント対応",
    anchor: "subjectb",
    chapter: "科目B アルゴリズムとセキュリティ",
    units: ["セキュリティ事例"],
    learnCover: "full",
    quizCover: "full"
  },
  "fe-b-0202": {
    title: "認証・アクセス制御とリスク評価",
    anchor: "subjectb",
    chapter: "科目B アルゴリズムとセキュリティ",
    units: ["セキュリティ事例"],
    learnCover: "partial",
    quizCover: "partial"
  }
};
