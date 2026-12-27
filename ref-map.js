// FE学習サイト：クイズ ref（全58種）＋問題別上書き → learn.html 解説箇所キー対応表
// cover: "exact"（該当解説あり） | "near"（近い解説あり） | "none"（詳しい解説なし）
const REF_MAP = {
  // ===== 第1章 基礎理論 =====
  "r-radix": {
    label: "基数変換と負数表現",
    cover: "exact",
    unit: "fe-a-0101",
    note: "2進数・16進数の桁の重みは図と図の下の説明文を確認してください"
  },
  "r-twos-range": {
    label: "2の補数の表現範囲",
    cover: "near",
    unit: "fe-a-0101",
    note: "2の補数の表し方の行です（8ビットの範囲 -128〜127 は未掲載）"
  },
  "r-float": {
    label: "浮動小数点と誤差",
    cover: "near",
    unit: "fe-a-0101",
    note: "符号・指数部・仮数部の構成はありますが、指数部＝範囲／仮数部＝精度の対応は未掲載です"
  },
  "r-logic": {
    label: "論理演算とブール代数",
    cover: "near",
    unit: "fe-a-0102",
    note: "基本の論理演算の行です（ド・モルガンの法則は未掲載）"
  },
  "r-logic-basic": {
    label: "論理演算（AND・NOT）",
    cover: "exact",
    unit: "fe-a-0102"
  },
  "r-set-logic": {
    label: "集合と論理",
    cover: "near",
    unit: "fe-a-0102",
    note: "ベン図で考える手がかりの行です（和集合・要素数の計算例は未掲載）"
  },
  "r-set-prob": {
    label: "集合と確率",
    cover: "near",
    unit: "fe-a-0103",
    note: "確率・統計の要点枠です（集合の要素数計算はベン図も参照してください）"
  },
  "r-prob": {
    label: "確率の基本",
    cover: "exact",
    unit: "fe-a-0103"
  },
  "r-stats": {
    label: "統計の基礎",
    cover: "exact",
    unit: "fe-a-0103"
  },
  "r-queue-model": {
    label: "待ち行列モデル",
    cover: "none",
    unit: "fe-a-0104"
  },
  "r-complexity": {
    label: "計算量の考え方",
    cover: "exact",
    unit: "fe-a-0202"
  },
  "r-rpn": {
    label: "記数法とデータ表現",
    cover: "none",
    unit: "fe-a-0201",
    note: "逆ポーランド記法の解説は未掲載です（計算に使うスタックの図を表示しています）"
  },

  // ===== 第2章 コンピュータシステム =====
  "r-cpu-perf": {
    label: "プロセッサの性能指標",
    cover: "exact",
    unit: "fe-a-0301"
  },
  "r-pipeline": {
    label: "パイプラインと並列処理",
    cover: "exact",
    unit: "fe-a-0301"
  },
  "r-cpu-arch": {
    label: "CPUの構成",
    cover: "near",
    unit: "fe-a-0301",
    note: "レジスタの位置づけ（最速・最小）の図です（内部の役割詳細は未掲載）"
  },
  "r-interrupt": {
    label: "割込みと入出力制御",
    cover: "exact",
    unit: "fe-a-0301"
  },
  "r-cache-eat": {
    label: "キャッシュメモリと実効アクセス時間",
    cover: "exact",
    unit: "fe-a-0302",
    note: "実効アクセス時間の式は図の下の説明文にあります"
  },
  "r-cache-write": {
    label: "キャッシュのライトバック方式",
    cover: "near",
    unit: "fe-a-0302",
    note: "キャッシュメモリの概要図です（ライトバック／ライトスルーの違いは未掲載）"
  },
  "r-mem-hierarchy": {
    label: "メモリの階層構成",
    cover: "exact",
    unit: "fe-a-0302"
  },
  "r-mem-type": {
    label: "メモリの種類",
    cover: "exact",
    unit: "fe-a-0302"
  },
  "r-virtual-mem": {
    label: "仮想記憶とページング",
    cover: "near",
    unit: "fe-a-0402",
    note: "頻出テーマ10の概要行です（第2章での詳しい解説は準備中）"
  },
  "r-availability": {
    label: "稼働率と信頼性",
    cover: "exact",
    unit: "fe-a-0401"
  },
  "r-mtbf-mttr": {
    label: "MTBF・MTTRと稼働率",
    cover: "exact",
    unit: "fe-a-0401"
  },
  "r-raid": {
    label: "RAIDと補助記憶装置",
    cover: "near",
    unit: "fe-a-0302",
    note: "RAIDの解説行です（磁気ディスクの平均回転待ち時間は未掲載）"
  },
  "r-raid-exact": {
    label: "RAID 5の仕組み",
    cover: "exact",
    unit: "fe-a-0302"
  },

  // ===== 第3章 ネットワーク =====
  "r-subnet": {
    label: "IPアドレスとサブネット計算",
    cover: "exact",
    unit: "fe-a-0602"
  },
  "r-private-ip": {
    label: "プライベートIPアドレス",
    cover: "near",
    unit: "fe-a-0602",
    note: "NATによるプライベート⇔グローバル変換の行です（具体的なアドレス範囲は未掲載）"
  },
  "r-tcp-udp": {
    label: "TCP/IPの階層モデル",
    cover: "exact",
    unit: "fe-a-0601"
  },
  "r-ports": {
    label: "代表的なプロトコルとポート番号",
    cover: "exact",
    unit: "fe-a-0602"
  },
  "r-dns": {
    label: "DNS（名前解決）",
    cover: "exact",
    unit: "fe-a-0602"
  },
  "r-dhcp": {
    label: "DHCP（IPアドレス自動配布）",
    cover: "exact",
    unit: "fe-a-0602"
  },
  "r-trans-time": {
    label: "伝送時間の計算",
    cover: "exact",
    unit: "fe-a-0601"
  },
  "r-lan-method": {
    label: "LANの方式",
    cover: "none",
    unit: "fe-a-0601"
  },
  "r-net-device": {
    label: "ネットワーク機器",
    cover: "exact",
    unit: "fe-a-0601",
    note: "機器と層の対応（リピータ=L1、スイッチ=L2、ルータ=L3）は図の下の説明文にあります"
  },
  "r-wifi": {
    label: "無線LAN",
    cover: "none",
    unit: "fe-a-0601"
  },

  // ===== 第4章 データベース =====
  "r-db-keys": {
    label: "関係モデルとキー",
    cover: "exact",
    unit: "fe-a-0501",
    note: "主キー・外部キーと参照整合性は図の下の説明文も確認してください"
  },
  "r-norm": {
    label: "正規化",
    cover: "exact",
    unit: "fe-a-0501"
  },
  "r-sql-basic": {
    label: "SQLの基本",
    cover: "exact",
    unit: "fe-a-0502"
  },
  "r-sql-distinct": {
    label: "SQLのDISTINCT",
    cover: "near",
    unit: "fe-a-0502",
    note: "SELECT文の基本構文の行です（DISTINCTによる重複除去は未掲載）"
  },
  "r-sql-join": {
    label: "SQLの結合",
    cover: "exact",
    unit: "fe-a-0502"
  },
  "r-db-view": {
    label: "ビューと索引",
    cover: "none",
    unit: "fe-a-0502"
  },
  "r-acid": {
    label: "トランザクションとACID",
    cover: "exact",
    unit: "fe-a-2006"
  },
  "r-lock": {
    label: "排他制御とデッドロック",
    cover: "near",
    unit: "fe-a-2006",
    note: "排他制御・デッドロックの位置づけはありますが、循環待ちや専有ロックの詳細は未掲載です"
  },
  "r-recovery": {
    label: "障害回復",
    cover: "exact",
    unit: "fe-a-2006"
  },

  // ===== 第5章 セキュリティ =====
  "r-crypto": {
    label: "暗号技術の基礎",
    cover: "exact",
    unit: "fe-a-0701",
    note: "図の下部「共通鍵暗号（AESなど）」を確認してください"
  },
  "r-pki-sign": {
    label: "公開鍵暗号とデジタル署名",
    cover: "exact",
    unit: "fe-a-0701"
  },
  "r-hash": {
    label: "ハッシュ関数と改ざん検出",
    cover: "exact",
    unit: "fe-a-0701"
  },
  "r-ca": {
    label: "PKIと認証局",
    cover: "none",
    unit: "fe-a-0701"
  },
  "r-auth": {
    label: "認証技術",
    cover: "exact",
    unit: "fe-a-0701"
  },
  "r-attacks": {
    label: "代表的な攻撃手法",
    cover: "exact",
    unit: "fe-a-2005"
  },
  "r-malware": {
    label: "マルウェア",
    cover: "exact",
    unit: "fe-a-2005"
  },
  "r-sec-defense": {
    label: "セキュリティ対策技術",
    cover: "near",
    unit: "fe-a-0702",
    note: "頻出テーマ10の関連行です（ファイアウォール・WAF・DMZの詳細解説は準備中）"
  },
  "r-sec-mgmt": {
    label: "情報セキュリティ管理",
    cover: "near",
    unit: "fe-a-0702",
    note: "ISMS・リスクアセスメントの要点枠です（CIA3要素・ゼロデイ攻撃の解説は未掲載）"
  },

  // ===== 第6章 マネジメント・ストラテジ =====
  "r-arrow": {
    label: "アローダイアグラムとクリティカルパス",
    cover: "exact",
    unit: "fe-a-0902"
  },
  "r-pm-method": {
    label: "プロジェクト管理の技法",
    cover: "near",
    unit: "fe-a-0901",
    note: "プロジェクト管理の用語行です（ガントチャートの説明は未掲載）"
  },
  "r-wbs": {
    label: "WBS（作業分解構成図）",
    cover: "exact",
    unit: "fe-a-0901"
  },
  "r-fp": {
    label: "見積もり技法",
    cover: "exact",
    unit: "fe-a-0903"
  },
  "r-sla": {
    label: "サービスマネジメント",
    cover: "exact",
    unit: "fe-a-1001"
  },
  "r-incident": {
    label: "インシデント管理と問題管理",
    cover: "exact",
    unit: "fe-a-1001"
  },
  "r-audit": {
    label: "システム監査",
    cover: "exact",
    unit: "fe-a-1002"
  },
  "r-swot": {
    label: "経営戦略の手法",
    cover: "exact",
    unit: "fe-a-1201"
  },
  "r-ppm": {
    label: "PPM（プロダクト・ポートフォリオ・マネジメント）",
    cover: "near",
    unit: "fe-a-1201",
    note: "PPMの2軸と4区分の行です（金のなる木＝低成長・高シェア等の対応は未掲載）"
  },
  "r-sys-strategy": {
    label: "システム戦略とソリューション",
    cover: "near",
    unit: "fe-a-1301",
    note: "業務統合システムの用語行です（SaaS／PaaS／IaaSの解説は未掲載）"
  },
  "r-erp": {
    label: "ERP（基幹業務の統合管理）",
    cover: "exact",
    unit: "fe-a-1301"
  },
  "r-ip-law": {
    label: "知的財産権と関連法規",
    cover: "near",
    unit: "fe-a-1102",
    note: "著作権の行です（産業財産権4種の内訳は未掲載）"
  },
  "r-trade-secret": {
    label: "営業秘密の3要件（不正競争防止法）",
    cover: "exact",
    unit: "fe-a-1102"
  },

  // ===== 科目B アルゴリズムとセキュリティ =====
  "r-subb-trace": {
    label: "科目B入門 ― 擬似言語の読み方",
    cover: "exact",
    unit: "fe-b-0101"
  },
  "r-subb-recursion": {
    label: "科目B入門 ― 再帰と関数",
    cover: "exact",
    unit: "fe-b-0104"
  },
  "r-subb-array": {
    label: "科目B入門 ― 配列とループ",
    cover: "exact",
    unit: "fe-b-0102"
  },
  "r-subb-ds": {
    label: "科目B入門 ― データ構造",
    cover: "exact",
    unit: "fe-b-0103"
  },
  "r-subb-tree": {
    label: "木構造と完全2分木",
    cover: "near",
    unit: "fe-b-0104",
    note: "木・グラフ走査の行です（完全2分木の最大ノード数公式は未掲載）"
  },
  "r-subb-search-sort": {
    label: "科目B入門 ― 探索と整列",
    cover: "exact",
    unit: "fe-b-0105"
  },
  "r-linear-search": {
    label: "線形探索の比較回数",
    cover: "exact",
    unit: "fe-a-0202"
  },
  "r-subb-sec": {
    label: "科目B入門 ― セキュリティ事例の読み方",
    cover: "near",
    unit: "fe-b-0201",
    note: "セキュリティ事例の解き方です（標的型メールの別経路確認手順は未掲載）"
  },
  "r-subb-incident": {
    label: "インシデントの初動対応（隔離）",
    cover: "exact",
    unit: "fe-b-0201"
  }
};

// 同じrefの中で問題ごとに答えの場所・対応度が違うときの上書き（17問）
const REF_BY_Q = {
  3: "r-twos-range",
  6: "r-logic-basic",
  22: "r-cache-write",
  28: "r-mtbf-mttr",
  31: "r-raid-exact",
  36: "r-private-ip",
  40: "r-dns",
  41: "r-dhcp",
  56: "r-sql-distinct",
  82: "r-wbs",
  85: "r-incident",
  88: "r-ppm",
  89: "r-erp",
  92: "r-trade-secret",
  105: "r-subb-tree",
  106: "r-linear-search",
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
