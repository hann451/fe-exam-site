// FE学習サイト：クイズ ref（全58種）＋問題別上書き → learn.html 解説箇所キー対応表
// cover: "exact"（該当解説あり） | "near"（近い解説あり） | "none"（詳しい解説なし）
// mustContain: exact の根拠語（scripts/check-ref-map.mjs が data-spot 要素本文を自動検査）
const REF_MAP = {
  // ===== 第1章 基礎理論 =====
  "r-radix": {
    label: "基数変換と負数表現",
    cover: "exact",
    unit: "fe-a-0101",
    note: "2進数・16進数の桁の重みは図と図の下の説明文を確認してください",
    mustContain: ["桁の重み", "16進数"]
  },
  "r-twos-range": {
    label: "2の補数の表現範囲",
    cover: "exact",
    unit: "fe-a-0101",
    mustContain: ["−128", "127"]
  },
  "r-float": {
    label: "浮動小数点と誤差",
    cover: "exact",
    unit: "fe-a-0101",
    mustContain: ["指数部", "範囲", "精度"]
  },
  "r-logic": {
    label: "論理演算とブール代数",
    cover: "exact",
    unit: "fe-a-0102",
    mustContain: ["AND", "OR", "NOT"]
  },
  "r-logic-basic": {
    label: "論理演算（AND・NOT）",
    cover: "exact",
    unit: "fe-a-0102",
    mustContain: ["AND", "NOT"]
  },
  "r-demorgan": {
    label: "ド・モルガンの法則",
    cover: "exact",
    unit: "fe-a-0102",
    mustContain: ["ド・モルガン", "入れ替わる"]
  },
  "r-set-logic": {
    label: "集合と論理",
    cover: "exact",
    unit: "fe-a-0102",
    mustContain: ["A∪B", "−|A∩B|"]
  },
  "r-set-prob": {
    label: "集合と確率",
    cover: "exact",
    unit: "fe-a-0103",
    mustContain: ["A∪B", "−|A∩B|"]
  },
  "r-prob": {
    label: "確率の基本",
    cover: "exact",
    unit: "fe-a-0103",
    mustContain: ["期待値", "順列", "組合せ"]
  },
  "r-stats": {
    label: "統計の基礎",
    cover: "exact",
    unit: "fe-a-0103",
    mustContain: ["標準偏差", "ばらつき"]
  },
  "r-queue-model": {
    label: "待ち行列モデル",
    cover: "exact",
    unit: "fe-a-0401",
    mustContain: ["ρ÷(1−ρ)", "急に"]
  },
  "r-complexity": {
    label: "計算量の考え方",
    cover: "exact",
    unit: "fe-a-0202",
    mustContain: ["2分探索", "O(log n)"]
  },
  "r-rpn": {
    label: "記数法とデータ表現",
    cover: "exact",
    unit: "fe-a-0201",
    mustContain: ["後ろ", "pop"]
  },

  // ===== 第2章 コンピュータシステム =====
  "r-cpu-perf": {
    label: "プロセッサの性能指標",
    cover: "exact",
    unit: "fe-a-0301",
    mustContain: ["MIPS", "CPI"]
  },
  "r-pipeline": {
    label: "パイプラインと並列処理",
    cover: "exact",
    unit: "fe-a-0301",
    mustContain: ["パイプライン", "分岐ハザード"]
  },
  "r-cpu-arch": {
    label: "CPUの構成",
    cover: "exact",
    unit: "fe-a-0301",
    mustContain: ["一時", "アドレス"]
  },
  "r-interrupt": {
    label: "割込みと入出力制御",
    cover: "exact",
    unit: "fe-a-0301",
    mustContain: ["割込み", "一時中断"]
  },
  "r-cache-eat": {
    label: "キャッシュメモリと実効アクセス時間",
    cover: "exact",
    unit: "fe-a-0302",
    note: "実効アクセス時間の式は図の下の説明文にあります",
    mustContain: ["ヒット率", "主記憶時間"]
  },
  "r-cache-write": {
    label: "キャッシュのライトバック方式",
    cover: "exact",
    unit: "fe-a-0302",
    mustContain: ["ライトバック", "書き戻す"]
  },
  "r-mem-hierarchy": {
    label: "メモリの階層構成",
    cover: "exact",
    unit: "fe-a-0302",
    mustContain: ["レジスタ", "キャッシュメモリ"]
  },
  "r-mem-type": {
    label: "メモリの種類",
    cover: "exact",
    unit: "fe-a-0302",
    mustContain: ["DRAM", "SRAM", "リフレッシュ"]
  },
  "r-virtual-mem": {
    label: "仮想記憶とページング",
    cover: "exact",
    unit: "fe-a-0402",
    mustContain: ["ページ", "実メモリより大きな", "スラッシング"]
  },
  "r-availability": {
    label: "稼働率と信頼性",
    cover: "exact",
    unit: "fe-a-0401",
    mustContain: ["直列", "並列"]
  },
  "r-mtbf-mttr": {
    label: "MTBF・MTTRと稼働率",
    cover: "exact",
    unit: "fe-a-0401",
    mustContain: ["MTBF", "MTTR"]
  },
  "r-raid": {
    label: "RAIDと補助記憶装置",
    cover: "exact",
    unit: "fe-a-0302",
    mustContain: ["回転待ち", "半分"]
  },
  "r-raid-exact": {
    label: "RAID 5の仕組み",
    cover: "exact",
    unit: "fe-a-0302",
    mustContain: ["RAID5", "パリティ"]
  },

  // ===== 第3章 ネットワーク =====
  "r-subnet": {
    label: "IPアドレスとサブネット計算",
    cover: "exact",
    unit: "fe-a-0602",
    mustContain: ["62個", "ネットワークアドレス"]
  },
  "r-private-ip": {
    label: "プライベートIPアドレス",
    cover: "exact",
    unit: "fe-a-0602",
    mustContain: ["172.31", "192.168"]
  },
  "r-tcp-udp": {
    label: "TCP/IPの階層モデル",
    cover: "exact",
    unit: "fe-a-0601",
    mustContain: ["TCP", "UDP", "信頼性"]
  },
  "r-ports": {
    label: "代表的なプロトコルとポート番号",
    cover: "exact",
    unit: "fe-a-0602",
    mustContain: ["HTTPS 443", "DNS 53"]
  },
  "r-dns": {
    label: "DNS（名前解決）",
    cover: "exact",
    unit: "fe-a-0602",
    mustContain: ["ドメイン名", "IPアドレス"]
  },
  "r-dhcp": {
    label: "DHCP（IPアドレス自動配布）",
    cover: "exact",
    unit: "fe-a-0602",
    mustContain: ["DHCP", "自動配布"]
  },
  "r-trans-time": {
    label: "伝送時間の計算",
    cover: "exact",
    unit: "fe-a-0601",
    mustContain: ["伝送効率", "回線速度"]
  },
  "r-lan-method": {
    label: "LANの方式",
    cover: "exact",
    unit: "fe-a-0601",
    mustContain: ["CSMA/CD", "再送"]
  },
  "r-net-device": {
    label: "ネットワーク機器",
    cover: "exact",
    unit: "fe-a-0601",
    note: "機器と層の対応（リピータ=L1、スイッチ=L2、ルータ=L3）は図の下の説明文にあります",
    mustContain: ["リピータ", "スイッチ", "ルータ"]
  },
  "r-wifi": {
    label: "無線LAN",
    cover: "exact",
    unit: "fe-a-0601",
    mustContain: ["802.11ac", "5GHz帯のみ"]
  },

  // ===== 第4章 データベース =====
  "r-db-keys": {
    label: "関係モデルとキー",
    cover: "exact",
    unit: "fe-a-0501",
    note: "主キー・外部キーと参照整合性は図の下の説明文も確認してください",
    mustContain: ["主キー", "外部キー", "参照整合性"]
  },
  "r-norm": {
    label: "正規化",
    cover: "exact",
    unit: "fe-a-0501",
    mustContain: ["第2正規形", "第3正規形"]
  },
  "r-sql-basic": {
    label: "SQLの基本",
    cover: "exact",
    unit: "fe-a-0502",
    mustContain: ["WHERE", "HAVING"]
  },
  "r-sql-distinct": {
    label: "SQLのDISTINCT",
    cover: "exact",
    unit: "fe-a-0502",
    mustContain: ["重複"]
  },
  "r-sql-join": {
    label: "SQLの結合",
    cover: "exact",
    unit: "fe-a-0502",
    mustContain: ["INNER JOIN", "LEFT JOIN"]
  },
  "r-db-view": {
    label: "ビューと索引",
    cover: "exact",
    unit: "fe-a-0502",
    mustContain: ["仮想", "元の表"]
  },
  "r-acid": {
    label: "トランザクションとACID",
    cover: "exact",
    unit: "fe-a-2006",
    mustContain: ["原子性", "一貫性", "耐久性"]
  },
  "r-lock": {
    label: "排他制御とデッドロック",
    cover: "exact",
    unit: "fe-a-2006",
    mustContain: ["専有ロック", "読み書き", "待"]
  },
  "r-recovery": {
    label: "障害回復",
    cover: "exact",
    unit: "fe-a-2006",
    mustContain: ["ロールフォワード", "ロールバック"]
  },

  // ===== 第5章 セキュリティ =====
  "r-crypto": {
    label: "暗号技術の基礎",
    cover: "exact",
    unit: "fe-a-0701",
    note: "図の下部「共通鍵暗号（AESなど）」を確認してください",
    mustContain: ["共通鍵暗号", "ハイブリッド"]
  },
  "r-pki-sign": {
    label: "公開鍵暗号とデジタル署名",
    cover: "exact",
    unit: "fe-a-0701",
    mustContain: ["公開鍵", "秘密鍵"]
  },
  "r-hash": {
    label: "ハッシュ関数と改ざん検出",
    cover: "exact",
    unit: "fe-a-0701",
    mustContain: ["ハッシュ関数", "一方向"]
  },
  "r-ca": {
    label: "PKIと認証局",
    cover: "exact",
    unit: "fe-a-0701",
    mustContain: ["証明書", "CAの公開鍵"]
  },
  "r-auth": {
    label: "認証技術",
    cover: "exact",
    unit: "fe-a-0701",
    mustContain: ["知識", "所持", "生体"]
  },
  "r-attacks": {
    label: "代表的な攻撃手法",
    cover: "exact",
    unit: "fe-a-2005",
    mustContain: ["SQLインジェクション", "XSS", "CSRF"]
  },
  "r-malware": {
    label: "マルウェア",
    cover: "exact",
    unit: "fe-a-2005",
    mustContain: ["ランサムウェア", "暗号化"]
  },
  "r-sec-defense": {
    label: "セキュリティ対策技術",
    cover: "exact",
    unit: "fe-a-0702",
    mustContain: ["ポート番号", "WAF", "DMZ", "公開サーバ"]
  },
  "r-sec-mgmt": {
    label: "情報セキュリティ管理",
    cover: "exact",
    unit: "fe-a-0702",
    mustContain: ["機密性", "許された"]
  },
  "r-zeroday": {
    label: "ゼロデイ攻撃",
    cover: "exact",
    unit: "fe-a-0702",
    mustContain: ["修正プログラム", "前"]
  },

  // ===== 第6章 マネジメント・ストラテジ =====
  "r-arrow": {
    label: "アローダイアグラムとクリティカルパス",
    cover: "exact",
    unit: "fe-a-0902",
    mustContain: ["クリティカルパス", "最長経路"]
  },
  "r-pm-method": {
    label: "プロジェクト管理の技法",
    cover: "exact",
    unit: "fe-a-0901",
    mustContain: ["横", "計画と実績"]
  },
  "r-wbs": {
    label: "WBS（作業分解構成図）",
    cover: "exact",
    unit: "fe-a-0901",
    mustContain: ["階層的", "分解"]
  },
  "r-fp": {
    label: "見積もり技法",
    cover: "exact",
    unit: "fe-a-0903",
    mustContain: ["ファンクションポイント法", "機能"]
  },
  "r-sla": {
    label: "サービスマネジメント",
    cover: "exact",
    unit: "fe-a-1001",
    mustContain: ["SLA", "品質基準"]
  },
  "r-incident": {
    label: "インシデント管理と問題管理",
    cover: "exact",
    unit: "fe-a-2011",
    mustContain: ["迅速に復旧", "根本原因"]
  },
  "r-audit": {
    label: "システム監査",
    cover: "exact",
    unit: "fe-a-1002",
    mustContain: ["独立", "助言・勧告"]
  },
  "r-swot": {
    label: "経営戦略の手法",
    cover: "exact",
    unit: "fe-a-1201",
    mustContain: ["強み・弱み", "機会・脅威"]
  },
  "r-ppm": {
    label: "PPM（プロダクト・ポートフォリオ・マネジメント）",
    cover: "exact",
    unit: "fe-a-1201",
    mustContain: ["金のなる木＝低成長・高シェア"]
  },
  "r-sys-strategy": {
    label: "システム戦略とソリューション",
    cover: "exact",
    unit: "fe-a-1301",
    mustContain: ["SaaS＝アプリ"]
  },
  "r-erp": {
    label: "ERP（基幹業務の統合管理）",
    cover: "exact",
    unit: "fe-a-1301",
    mustContain: ["ERP", "基幹業務"]
  },
  "r-ip-law": {
    label: "知的財産権と関連法規",
    cover: "exact",
    unit: "fe-a-1102",
    mustContain: ["著作権", "著作物"]
  },
  "r-ind-property": {
    label: "産業財産権",
    cover: "exact",
    unit: "fe-a-1102",
    mustContain: ["4つ", "著作権は"]
  },
  "r-trade-secret": {
    label: "営業秘密の3要件（不正競争防止法）",
    cover: "exact",
    unit: "fe-a-2014",
    mustContain: ["秘密管理性", "有用性", "非公知性"]
  },

  // ===== 科目B アルゴリズムとセキュリティ =====
  "r-subb-trace": {
    label: "科目B入門 ― 擬似言語の読み方",
    cover: "exact",
    unit: "fe-b-0101",
    mustContain: ["擬似言語", "←"]
  },
  "r-subb-recursion": {
    label: "科目B入門 ― 再帰と関数",
    cover: "exact",
    unit: "fe-b-0104",
    mustContain: ["停止条件", "ベースケース"]
  },
  "r-subb-array": {
    label: "科目B入門 ― 配列とループ",
    cover: "exact",
    unit: "fe-b-0102",
    mustContain: ["要素番号1から始まる", "オフバイワン"]
  },
  "r-subb-ds": {
    label: "科目B入門 ― データ構造",
    cover: "exact",
    unit: "fe-b-0103",
    mustContain: ["LIFO", "FIFO", "連結リスト"]
  },
  "r-subb-tree": {
    label: "木構造と完全2分木",
    cover: "exact",
    unit: "fe-b-0104",
    mustContain: ["2^d−1"]
  },
  "r-subb-search-sort": {
    label: "科目B入門 ― 探索と整列",
    cover: "exact",
    unit: "fe-b-0105",
    mustContain: ["二分探索", "middle"]
  },
  "r-linear-search": {
    label: "線形探索の比較回数",
    cover: "exact",
    unit: "fe-b-0105",
    mustContain: ["(n+1)/2", "最悪 n 回"]
  },
  "r-subb-sec": {
    label: "科目B入門 ― セキュリティ事例の読み方",
    cover: "exact",
    unit: "fe-b-0201",
    mustContain: ["問17〜20", "事例文"]
  },
  "r-subb-incident": {
    label: "インシデントの初動対応（隔離）",
    cover: "exact",
    unit: "fe-b-0201",
    mustContain: ["初動隔離", "CSIRT"]
  },
  "r-subb-mail": {
    label: "不審なメールへの初動対応",
    cover: "exact",
    unit: "fe-b-0201",
    mustContain: ["別の経路", "報告"]
  }
};

// 同じrefの中で問題ごとに答えの場所・対応度が違うときの上書き（21問）
const REF_BY_Q = {
  3: "r-twos-range",
  6: "r-logic-basic",
  7: "r-demorgan",
  22: "r-cache-write",
  28: "r-mtbf-mttr",
  31: "r-raid-exact",
  36: "r-private-ip",
  40: "r-dns",
  41: "r-dhcp",
  56: "r-sql-distinct",
  78: "r-zeroday",
  82: "r-wbs",
  85: "r-incident",
  88: "r-ppm",
  89: "r-erp",
  91: "r-ind-property",
  92: "r-trade-secret",
  105: "r-subb-tree",
  106: "r-linear-search",
  109: "r-subb-mail",
  110: "r-subb-incident"
};

// BANKのref文字列（全58種）→ 代表解説箇所キーの索引
const REF_KEY_BY_LABEL = {
  "基数変換と負数表現": "r-radix",
  "浮動小数点と誤差": "r-float",
  "論理演算とブール代数": "r-logic",
  "集合と論理": "r-set-logic",
  "集合と確率": "r-set-prob",
  "確率の基本": "r-prob",
  "統計の基礎": "r-stats",
  "待ち行列モデル": "r-queue-model",
  "計算量の考え方": "r-complexity",
  "記数法とデータ表現": "r-rpn",
  "プロセッサの性能指標": "r-cpu-perf",
  "パイプラインと並列処理": "r-pipeline",
  "CPUの構成": "r-cpu-arch",
  "割込みと入出力制御": "r-interrupt",
  "キャッシュメモリと実効アクセス時間": "r-cache-eat",
  "メモリの階層構成": "r-mem-hierarchy",
  "メモリの種類": "r-mem-type",
  "仮想記憶とページング": "r-virtual-mem",
  "稼働率と信頼性": "r-availability",
  "RAIDと補助記憶装置": "r-raid",
  "IPアドレスとサブネット計算": "r-subnet",
  "TCP/IPの階層モデル": "r-tcp-udp",
  "代表的なプロトコルとポート番号": "r-ports",
  "伝送時間の計算": "r-trans-time",
  "LANの方式": "r-lan-method",
  "ネットワーク機器": "r-net-device",
  "無線LAN": "r-wifi",
  "関係モデルとキー": "r-db-keys",
  "正規化": "r-norm",
  "SQLの基本": "r-sql-basic",
  "SQLの結合": "r-sql-join",
  "ビューと索引": "r-db-view",
  "トランザクションとACID": "r-acid",
  "排他制御とデッドロック": "r-lock",
  "障害回復": "r-recovery",
  "暗号技術の基礎": "r-crypto",
  "公開鍵暗号とデジタル署名": "r-pki-sign",
  "ハッシュ関数と改ざん検出": "r-hash",
  "PKIと認証局": "r-ca",
  "認証技術": "r-auth",
  "代表的な攻撃手法": "r-attacks",
  "マルウェア": "r-malware",
  "セキュリティ対策技術": "r-sec-defense",
  "情報セキュリティ管理": "r-sec-mgmt",
  "アローダイアグラムとクリティカルパス": "r-arrow",
  "プロジェクト管理の技法": "r-pm-method",
  "見積もり技法": "r-fp",
  "サービスマネジメント": "r-sla",
  "システム監査": "r-audit",
  "経営戦略の手法": "r-swot",
  "システム戦略とソリューション": "r-sys-strategy",
  "知的財産権と関連法規": "r-ip-law",
  "科目B入門 ― 擬似言語の読み方": "r-subb-trace",
  "科目B入門 ― 再帰と関数": "r-subb-recursion",
  "科目B入門 ― 配列とループ": "r-subb-array",
  "科目B入門 ― データ構造": "r-subb-ds",
  "科目B入門 ― 探索と整列": "r-subb-search-sort",
  "科目B入門 ― セキュリティ事例の読み方": "r-subb-sec"
};
