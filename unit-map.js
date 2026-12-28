// つづくノート（fe-sample.json v2.0.0）の全55単元 → FE学習サイト（learn.html / quiz.html）対応表
// learnCover / quizCover: "full"（対応あり） | "partial"（一部対応） | "none"（対応なし）
const UNIT_MAP = {
  "fe-a-0101": {
    "title": "基数変換と数値の表し方",
    "anchor": "ch1",
    "chapter": "第1章 基礎理論",
    "units": [
      "数値表現と基数変換"
    ],
    "learnCover": "full",
    "quizCover": "full",
    "learnSpot": "r-radix"
  },
  "fe-a-0102": {
    "title": "論理演算と集合",
    "anchor": "ch1",
    "chapter": "第1章 基礎理論",
    "units": [
      "論理演算と集合"
    ],
    "learnCover": "full",
    "quizCover": "full",
    "learnSpot": "r-logic"
  },
  "fe-a-0201": {
    "title": "基本のデータ構造",
    "anchor": "ch1",
    "chapter": "第1章 基礎理論",
    "units": [
      "計算量とアルゴリズム基礎"
    ],
    "learnCover": "partial",
    "quizCover": "partial"
  },
  "fe-a-0202": {
    "title": "探索・整列と計算量",
    "anchor": "ch1",
    "chapter": "第1章 基礎理論",
    "units": [
      "計算量とアルゴリズム基礎"
    ],
    "learnCover": "full",
    "quizCover": "full",
    "learnSpot": "r-complexity"
  },
  "fe-b-0101": {
    "title": "擬似言語の読み方と値の追跡",
    "anchor": "subjectb",
    "chapter": "科目B アルゴリズムとセキュリティ",
    "units": [
      "擬似言語のトレース"
    ],
    "learnCover": "full",
    "quizCover": "full"
  },
  "fe-a-0103": {
    "title": "確率・統計の基礎",
    "anchor": "ch1",
    "chapter": "第1章 基礎理論",
    "units": [
      "確率と統計"
    ],
    "learnCover": "full",
    "quizCover": "full",
    "learnSpot": "r-prob"
  },
  "fe-a-0104": {
    "title": "情報量・符号化・誤り検出",
    "anchor": "ch1",
    "chapter": "第1章 基礎理論",
    "units": [
      "情報量・符号化・誤り検出"
    ],
    "learnCover": "full",
    "quizCover": "full",
    "learnSpot": "r-info-amount"
  },
  "fe-b-0102": {
    "title": "配列と文字列の走査",
    "anchor": "subjectb",
    "chapter": "科目B アルゴリズムとセキュリティ",
    "units": [
      "配列とループ"
    ],
    "learnCover": "full",
    "quizCover": "full"
  },
  "fe-a-0301": {
    "title": "プロセッサの仕組みと性能指標",
    "anchor": "ch2",
    "chapter": "第2章 コンピュータシステム",
    "units": [
      "CPUと命令実行"
    ],
    "learnCover": "full",
    "quizCover": "full",
    "learnSpot": "r-cpu-perf"
  },
  "fe-a-0302": {
    "title": "記憶階層とキャッシュ",
    "anchor": "ch2",
    "chapter": "第2章 コンピュータシステム",
    "units": [
      "キャッシュとメモリ",
      "補助記憶とRAID"
    ],
    "learnCover": "full",
    "quizCover": "full",
    "learnSpot": "r-mem-hierarchy"
  },
  "fe-a-0303": {
    "title": "入出力装置とインタフェース",
    "anchor": "ch2",
    "chapter": "第2章 コンピュータシステム",
    "units": [
      "入出力装置とインタフェース"
    ],
    "learnCover": "partial",
    "quizCover": "full",
    "learnSpot": "r-interrupt"
  },
  "fe-b-2001": {
    "title": "関数と引数の受け渡し",
    "anchor": "subjectb",
    "chapter": "科目B アルゴリズムとセキュリティ",
    "units": [
      "関数と引数の受け渡し"
    ],
    "learnCover": "partial",
    "quizCover": "full",
    "learnSpot": "r-subb-call"
  },
  "fe-a-2001": {
    "title": "論理回路と組込みの基礎",
    "anchor": "ch2",
    "chapter": "第2章 コンピュータシステム",
    "units": [
      "論理回路と組込みの基礎"
    ],
    "learnCover": "full",
    "quizCover": "full",
    "learnSpot": "r-logic-circuit"
  },
  "fe-a-2002": {
    "title": "システムの構成と処理形態",
    "anchor": "ch2",
    "chapter": "第2章 コンピュータシステム",
    "units": [
      "システムの構成と処理形態"
    ],
    "learnCover": "partial",
    "quizCover": "full",
    "learnSpot": "r-sys-config"
  },
  "fe-a-0401": {
    "title": "信頼性・稼働率と性能評価",
    "anchor": "ch2",
    "chapter": "第2章 コンピュータシステム",
    "units": [
      "システム構成と稼働率"
    ],
    "learnCover": "full",
    "quizCover": "full"
  },
  "fe-b-0103": {
    "title": "スタック・キュー・リストの操作",
    "anchor": "subjectb",
    "chapter": "科目B アルゴリズムとセキュリティ",
    "units": [
      "リスト・スタック・キュー"
    ],
    "learnCover": "full",
    "quizCover": "full"
  },
  "fe-a-0402": {
    "title": "OSによるタスク・記憶管理",
    "anchor": "ch2",
    "chapter": "第2章 コンピュータシステム",
    "units": [
      "仮想記憶"
    ],
    "learnCover": "partial",
    "quizCover": "partial",
    "learnSpot": "r-virtual-mem"
  },
  "fe-a-2003": {
    "title": "ファイル管理・ミドルウェア・OSS",
    "anchor": "ch2",
    "chapter": "第2章 コンピュータシステム",
    "units": [
      "ファイル管理・ミドルウェア・OSS"
    ],
    "learnCover": "full",
    "quizCover": "full",
    "learnSpot": "r-file-path"
  },
  "fe-a-2004": {
    "title": "プログラム言語と言語処理系",
    "anchor": "ch1",
    "chapter": "第1章 基礎理論",
    "units": [
      "プログラム言語と言語処理系"
    ],
    "learnCover": "full",
    "quizCover": "full",
    "learnSpot": "r-lang-processor"
  },
  "fe-b-0104": {
    "title": "再帰と木の走査",
    "anchor": "subjectb",
    "chapter": "科目B アルゴリズムとセキュリティ",
    "units": [
      "探索・整列・再帰"
    ],
    "learnCover": "full",
    "quizCover": "partial"
  },
  "fe-a-2005": {
    "title": "情報セキュリティの概念と脅威",
    "anchor": "ch5",
    "chapter": "第5章 セキュリティ",
    "units": [
      "攻撃手法"
    ],
    "learnCover": "partial",
    "quizCover": "full",
    "learnSpot": "r-attacks"
  },
  "fe-a-0701": {
    "title": "暗号と認証の技術",
    "anchor": "ch5",
    "chapter": "第5章 セキュリティ",
    "units": [
      "暗号と認証"
    ],
    "learnCover": "full",
    "quizCover": "full",
    "learnSpot": "r-pki-sign"
  },
  "fe-a-0702": {
    "title": "技術的・組織的なセキュリティ対策",
    "anchor": "ch5",
    "chapter": "第5章 セキュリティ",
    "units": [
      "対策技術とセキュリティ管理"
    ],
    "learnCover": "full",
    "quizCover": "full",
    "learnSpot": "r-auth"
  },
  "fe-b-0201": {
    "title": "事例で読む脆弱性とインシデント対応",
    "anchor": "subjectb",
    "chapter": "科目B アルゴリズムとセキュリティ",
    "units": [
      "セキュリティ事例"
    ],
    "learnCover": "full",
    "quizCover": "full"
  },
  "fe-a-0501": {
    "title": "データモデルと正規化",
    "anchor": "ch4",
    "chapter": "第4章 データベース",
    "units": [
      "関係モデルと正規化"
    ],
    "learnCover": "full",
    "quizCover": "full",
    "learnSpot": "r-norm"
  },
  "fe-a-0502": {
    "title": "SQLによるデータ操作",
    "anchor": "ch4",
    "chapter": "第4章 データベース",
    "units": [
      "SQL"
    ],
    "learnCover": "full",
    "quizCover": "full",
    "learnSpot": "r-sql-basic"
  },
  "fe-a-2006": {
    "title": "トランザクションと障害回復",
    "anchor": "ch4",
    "chapter": "第4章 データベース",
    "units": [
      "トランザクションと障害回復"
    ],
    "learnCover": "full",
    "quizCover": "full",
    "learnSpot": "r-acid"
  },
  "fe-b-0105": {
    "title": "探索・整列の手順追跡",
    "anchor": "subjectb",
    "chapter": "科目B アルゴリズムとセキュリティ",
    "units": [
      "探索・整列・再帰"
    ],
    "learnCover": "full",
    "quizCover": "full"
  },
  "fe-a-0601": {
    "title": "通信の階層モデルとTCP/IP",
    "anchor": "ch3",
    "chapter": "第3章 ネットワーク",
    "units": [
      "TCP/IPとプロトコル",
      "LANとネットワーク機器",
      "伝送時間の計算"
    ],
    "learnCover": "full",
    "quizCover": "full",
    "learnSpot": "r-net-device"
  },
  "fe-a-0602": {
    "title": "アドレス設計と応用プロトコル",
    "anchor": "ch3",
    "chapter": "第3章 ネットワーク",
    "units": [
      "IPアドレスとサブネット",
      "TCP/IPとプロトコル"
    ],
    "learnCover": "full",
    "quizCover": "full",
    "learnSpot": "r-subnet"
  },
  "fe-b-0202": {
    "title": "認証・アクセス制御の設計判断",
    "anchor": "subjectb",
    "chapter": "科目B アルゴリズムとセキュリティ",
    "units": [
      "認証・アクセス制御の設計判断"
    ],
    "learnCover": "full",
    "quizCover": "full",
    "learnSpot": "r-subb-access"
  },
  "fe-a-2007": {
    "title": "状態遷移・形式言語・制御の基礎",
    "anchor": "ch1",
    "chapter": "第1章 基礎理論",
    "units": [
      "状態遷移・形式言語・制御の基礎"
    ],
    "learnCover": "full",
    "quizCover": "full",
    "learnSpot": "r-automaton"
  },
  "fe-a-2008": {
    "title": "ユーザインタフェースとマルチメディア",
    "anchor": "ch2",
    "chapter": "第2章 コンピュータシステム",
    "units": [
      "ユーザインタフェースとマルチメディア"
    ],
    "learnCover": "full",
    "quizCover": "full",
    "learnSpot": "r-image-size"
  },
  "fe-b-2002": {
    "title": "数値計算とビット操作の処理",
    "anchor": "subjectb",
    "chapter": "科目B アルゴリズムとセキュリティ",
    "units": [
      "数値計算とビット操作の処理"
    ],
    "learnCover": "full",
    "quizCover": "full",
    "learnSpot": "r-subb-bitop"
  },
  "fe-a-0801": {
    "title": "開発工程・要件定義・設計",
    "anchor": "ch6",
    "chapter": "第6章 マネジメント・ストラテジ",
    "units": [
      "開発工程・要件定義・設計"
    ],
    "learnCover": "full",
    "quizCover": "full",
    "learnSpot": "r-requirements"
  },
  "fe-a-2009": {
    "title": "テストとレビュー",
    "anchor": "ch6",
    "chapter": "第6章 マネジメント・ストラテジ",
    "units": [
      "テストとレビュー"
    ],
    "learnCover": "full",
    "quizCover": "full",
    "learnSpot": "r-test-design"
  },
  "fe-a-2010": {
    "title": "開発手法と構成管理",
    "anchor": "ch6",
    "chapter": "第6章 マネジメント・ストラテジ",
    "units": [
      "開発手法と構成管理"
    ],
    "learnCover": "full",
    "quizCover": "full",
    "learnSpot": "r-agile"
  },
  "fe-b-0106": {
    "title": "クラスとオブジェクトの扱い",
    "anchor": "subjectb",
    "chapter": "科目B アルゴリズムとセキュリティ",
    "units": [
      "クラスとオブジェクトの扱い"
    ],
    "learnCover": "full",
    "quizCover": "full",
    "learnSpot": "r-subb-object"
  },
  "fe-a-0901": {
    "title": "プロジェクトマネジメントの全体像",
    "anchor": "ch6",
    "chapter": "第6章 マネジメント・ストラテジ",
    "units": [
      "プロジェクトマネジメント"
    ],
    "learnCover": "full",
    "quizCover": "full",
    "learnSpot": "r-wbs"
  },
  "fe-a-0902": {
    "title": "スケジュール管理と日程計算",
    "anchor": "ch6",
    "chapter": "第6章 マネジメント・ストラテジ",
    "units": [
      "プロジェクトマネジメント"
    ],
    "learnCover": "full",
    "quizCover": "full",
    "learnSpot": "r-arrow"
  },
  "fe-a-0903": {
    "title": "コスト・品質・リスクの管理",
    "anchor": "ch6",
    "chapter": "第6章 マネジメント・ストラテジ",
    "units": [
      "プロジェクトマネジメント"
    ],
    "learnCover": "partial",
    "quizCover": "partial",
    "learnSpot": "r-fp"
  },
  "fe-b-2003": {
    "title": "リスク評価と組織の対応",
    "anchor": "subjectb",
    "chapter": "科目B アルゴリズムとセキュリティ",
    "units": [
      "リスク評価と組織の対応"
    ],
    "learnCover": "partial",
    "quizCover": "full",
    "learnSpot": "r-subb-risk"
  },
  "fe-a-1001": {
    "title": "ITサービスマネジメントとSLA",
    "anchor": "ch6",
    "chapter": "第6章 マネジメント・ストラテジ",
    "units": [
      "サービスマネジメントと監査"
    ],
    "learnCover": "partial",
    "quizCover": "partial",
    "learnSpot": "r-sla"
  },
  "fe-a-2011": {
    "title": "サービス運用と設備管理",
    "anchor": "ch6",
    "chapter": "第6章 マネジメント・ストラテジ",
    "units": [
      "サービスマネジメントと監査"
    ],
    "learnCover": "partial",
    "quizCover": "partial",
    "learnSpot": "r-incident"
  },
  "fe-a-1002": {
    "title": "システム監査",
    "anchor": "ch6",
    "chapter": "第6章 マネジメント・ストラテジ",
    "units": [
      "サービスマネジメントと監査"
    ],
    "learnCover": "partial",
    "quizCover": "partial"
  },
  "fe-a-1003": {
    "title": "内部統制とITガバナンス",
    "anchor": "ch6",
    "chapter": "第6章 マネジメント・ストラテジ",
    "units": [
      "内部統制とITガバナンス"
    ],
    "learnCover": "full",
    "quizCover": "full",
    "learnSpot": "r-internal-control"
  },
  "fe-a-1301": {
    "title": "情報システム戦略と業務改善",
    "anchor": "ch6",
    "chapter": "第6章 マネジメント・ストラテジ",
    "units": [
      "経営戦略とシステム戦略"
    ],
    "learnCover": "partial",
    "quizCover": "partial",
    "learnSpot": "r-erp"
  },
  "fe-a-1302": {
    "title": "システム企画と調達",
    "anchor": "ch6",
    "chapter": "第6章 マネジメント・ストラテジ",
    "units": [
      "システム企画と調達"
    ],
    "learnCover": "full",
    "quizCover": "full",
    "learnSpot": "r-procurement"
  },
  "fe-a-1201": {
    "title": "経営戦略の分析手法",
    "anchor": "ch6",
    "chapter": "第6章 マネジメント・ストラテジ",
    "units": [
      "経営戦略とシステム戦略"
    ],
    "learnCover": "full",
    "quizCover": "full",
    "learnSpot": "r-swot"
  },
  "fe-a-2012": {
    "title": "マーケティングの考え方",
    "anchor": "ch6",
    "chapter": "第6章 マネジメント・ストラテジ",
    "units": [
      "マーケティングの考え方"
    ],
    "learnCover": "partial",
    "quizCover": "full",
    "learnSpot": "r-marketing"
  },
  "fe-a-1202": {
    "title": "技術戦略とビジネスシステム",
    "anchor": "ch6",
    "chapter": "第6章 マネジメント・ストラテジ",
    "units": [
      "技術戦略とビジネスシステム"
    ],
    "learnCover": "partial",
    "quizCover": "full",
    "learnSpot": "r-biz-system"
  },
  "fe-a-2013": {
    "title": "企業活動と業務分析・意思決定",
    "anchor": "ch6",
    "chapter": "第6章 マネジメント・ストラテジ",
    "units": [
      "企業活動と業務分析・意思決定"
    ],
    "learnCover": "full",
    "quizCover": "full",
    "learnSpot": "r-decision"
  },
  "fe-a-1101": {
    "title": "会計・財務と損益分岐点",
    "anchor": "ch6",
    "chapter": "第6章 マネジメント・ストラテジ",
    "units": [
      "会計・財務と損益分岐点"
    ],
    "learnCover": "full",
    "quizCover": "full",
    "learnSpot": "r-bep"
  },
  "fe-a-1102": {
    "title": "知的財産権",
    "anchor": "ch6",
    "chapter": "第6章 マネジメント・ストラテジ",
    "units": [
      "法務と標準化"
    ],
    "learnCover": "full",
    "quizCover": "full",
    "learnSpot": "r-ip-law"
  },
  "fe-a-2014": {
    "title": "セキュリティ・取引関連の法規と標準化",
    "anchor": "ch6",
    "chapter": "第6章 マネジメント・ストラテジ",
    "units": [
      "法務と標準化"
    ],
    "learnCover": "partial",
    "quizCover": "partial",
    "learnSpot": "r-trade-secret"
  }
};
