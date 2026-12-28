// FE学習サイト：クイズ ref（全101種）＋問題別上書き → learn.html 解説箇所キー対応表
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
    mustContain: ["後ろ", "2つ取り出して"]
  },
  "r-info-amount": {
    label: "情報量と固定長の符号",
    cover: "exact",
    unit: "fe-a-0104",
    mustContain: ["2^k", "固定長"]
  },
  "r-parity": {
    label: "パリティによる誤り検出",
    cover: "exact",
    unit: "fe-a-0104",
    mustContain: ["偶数", "奇数", "2ビット"]
  },
  "r-lang-processor": {
    label: "言語処理系",
    cover: "exact",
    unit: "fe-a-2004",
    mustContain: ["構文解析", "1文ずつ", "リンカ"]
  },
  "r-automaton": {
    label: "状態遷移と有限オートマトン",
    cover: "exact",
    unit: "fe-a-2007",
    mustContain: ["受理状態", "状態遷移表"]
  },
  "r-regex": {
    label: "正規表現",
    cover: "exact",
    unit: "fe-a-2007",
    mustContain: ["1回以上", "0回以上"]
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
    mustContain: ["ヒット率", "主記憶の時間"]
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
  "r-logic-circuit": {
    label: "論理回路と論理式",
    cover: "exact",
    unit: "fe-a-2001",
    mustContain: ["NOT A", "NAND"]
  },
  "r-embedded": {
    label: "組込みシステムの監視機構",
    cover: "exact",
    unit: "fe-a-2001",
    mustContain: ["ウォッチドッグ", "決まった時間内"]
  },
  "r-file-path": {
    label: "ファイルのパス指定",
    cover: "exact",
    unit: "fe-a-2003",
    mustContain: ["相対パス", ".."]
  },
  "r-oss-license": {
    label: "OSSとライセンス",
    cover: "exact",
    unit: "fe-a-2003",
    mustContain: ["コピーレフト", "著作権", "商用"]
  },
  "r-image-size": {
    label: "画像のデータ量",
    cover: "exact",
    unit: "fe-a-2008",
    mustContain: ["÷8", "3バイト"]
  },
  "r-accessibility": {
    label: "アクセシビリティ",
    cover: "exact",
    unit: "fe-a-2008",
    mustContain: ["代替テキスト", "色だけ"]
  },

  // ===== 第3章 ネットワーク =====
  "r-subnet": {
    label: "IPアドレスとサブネット計算",
    cover: "exact",
    unit: "fe-a-0602",
    mustContain: ["使える台数 62", "ネットワークアドレス"]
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
    mustContain: ["TCP", "UDP", "送り直し"]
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
    mustContain: ["DHCP", "自動で配る"]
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
    mustContain: ["CSMA/CD", "送り直す"]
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
    mustContain: ["専有ロック", "読むことも書くことも", "待"]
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
    mustContain: ["ハッシュ関数", "元のデータには戻せない"]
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
    mustContain: ["ポート番号", "WAF", "DMZ", "外に公開するサーバ"]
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
    mustContain: ["木の形", "分解"]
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
  "r-requirements": {
    label: "機能要件と非機能要件",
    cover: "exact",
    unit: "fe-a-0801",
    mustContain: ["非機能要件", "応答時間"]
  },
  "r-module-design": {
    label: "モジュールの独立性",
    cover: "exact",
    unit: "fe-a-0801",
    mustContain: ["結合度を弱く", "凝集度を強く"]
  },
  "r-test-design": {
    label: "テストケースの設計",
    cover: "exact",
    unit: "fe-a-2009",
    mustContain: ["限界値分析", "境目"]
  },
  "r-review": {
    label: "レビューの手法",
    cover: "exact",
    unit: "fe-a-2009",
    mustContain: ["モデレータ", "ウォークスルー"]
  },
  "r-agile": {
    label: "アジャイル開発の手法",
    cover: "exact",
    unit: "fe-a-2010",
    mustContain: ["テスト駆動開発", "先に"]
  },
  "r-config-mgmt": {
    label: "構成管理",
    cover: "exact",
    unit: "fe-a-2010",
    mustContain: ["ベースライン", "承認"]
  },
  "r-internal-control": {
    label: "内部統制",
    cover: "exact",
    unit: "fe-a-1003",
    mustContain: ["職務分掌", "承認"]
  },
  "r-it-governance": {
    label: "ITガバナンス",
    cover: "exact",
    unit: "fe-a-1003",
    mustContain: ["経営陣", "評価", "モニタリング"]
  },
  "r-procurement": {
    label: "調達の手順と提案評価",
    cover: "exact",
    unit: "fe-a-1302",
    mustContain: ["RFP", "重み"]
  },
  "r-decision": {
    label: "意思決定と期待値",
    cover: "exact",
    unit: "fe-a-2013",
    mustContain: ["期待値", "確率×"]
  },
  "r-qc-tools": {
    label: "業務分析の図",
    cover: "exact",
    unit: "fe-a-2013",
    mustContain: ["パレート図", "累積"]
  },
  "r-bep": {
    label: "損益分岐点",
    cover: "exact",
    unit: "fe-a-1101",
    mustContain: ["固定費÷", "変動費率"]
  },
  "r-pl": {
    label: "損益計算書の利益",
    cover: "exact",
    unit: "fe-a-1101",
    mustContain: ["経常利益", "営業外"]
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
  },
  "r-subb-bitop": {
    label: "ビット操作の処理",
    cover: "exact",
    unit: "fe-b-2002",
    mustContain: ["最下位ビット", ">> 1"]
  },
  "r-subb-gcd": {
    label: "ユークリッドの互除法",
    cover: "exact",
    unit: "fe-b-2002",
    mustContain: ["a mod b", "最大公約数"]
  },
  "r-subb-object": {
    label: "クラスとオブジェクト",
    cover: "exact",
    unit: "fe-b-0106",
    mustContain: ["参照", "再定義", "インスタンスごと"]
  },

  // ===== 自作問題 第2弾（id 141-170） =====
  "r-subb-call": {
    label: "関数の呼出しと再帰の追跡",
    cover: "exact",
    unit: "fe-b-2001",
    mustContain: ["内側から","呼出しごと","停止条件"]
  },
  "r-sys-config": {
    label: "システムの構成と処理形態",
    cover: "exact",
    unit: "fe-a-2002",
    mustContain: ["データ層","スケールアウト","切り上げ"]
  },
  "r-biz-system": {
    label: "技術戦略とビジネスシステム",
    cover: "exact",
    unit: "fe-a-1202",
    mustContain: ["SCM","技術ロードマップ","エッジ"]
  },
  "r-marketing": {
    label: "マーケティングの基本",
    cover: "exact",
    unit: "fe-a-2012",
    mustContain: ["4P","導入期","コストプラス"]
  },
  "r-subb-access": {
    label: "認証とアクセス制御の設計",
    cover: "exact",
    unit: "fe-b-0202",
    mustContain: ["最小権限","ソルト","多要素認証"]
  },
  "r-subb-risk": {
    label: "リスク評価とリスク対応",
    cover: "exact",
    unit: "fe-b-2003",
    mustContain: ["移転","年間予想損失","受容"]
  },
  "r-hash-bst": {
    label: "ハッシュ表と2分探索木",
    cover: "exact",
    unit: "fe-a-0201",
    mustContain: ["衝突","左の子"]
  },
  "r-evm": {
    label: "EVMと工数見積もり",
    cover: "exact",
    unit: "fe-a-0903",
    mustContain: ["EV/PV","EV/AC","生産性"]
  },
  "r-sla-avail": {
    label: "SLAの稼働率と許容停止時間",
    cover: "exact",
    unit: "fe-a-1001",
    mustContain: ["許容停止時間","1−"]
  },
  "r-facility": {
    label: "設備管理（UPS）",
    cover: "exact",
    unit: "fe-a-2011",
    mustContain: ["UPS","停電","短時間"]
  },
  "r-audit-role": {
    label: "システム監査人の役割",
    cover: "exact",
    unit: "fe-a-1002",
    mustContain: ["監査証拠","被監査部門","フォローアップ"]
  },
  "r-copyright-program": {
    label: "プログラムの著作権",
    cover: "exact",
    unit: "fe-a-1102",
    mustContain: ["アルゴリズム","保護されない"]
  },
  "r-unauth-access": {
    label: "不正アクセス禁止法",
    cover: "exact",
    unit: "fe-a-2014",
    mustContain: ["無断","第三者"]
  },
  "r-dispatch": {
    label: "労働者派遣と請負",
    cover: "exact",
    unit: "fe-a-2014",
    mustContain: ["指揮命令は派遣先","偽装請負"]
  },
  "r-subb-log": {
    label: "ログから攻撃の痕跡を読む",
    cover: "exact",
    unit: "fe-b-0201",
    mustContain: ["OR '1'='1","<script>"]
  },
  "r-subb-vuln-priority": {
    label: "脆弱性対応の優先順位",
    cover: "exact",
    unit: "fe-b-0201",
    mustContain: ["外部から","攻撃コード"]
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

// BANKのref文字列（全85種）→ 代表解説箇所キーの索引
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
  "科目B入門 ― セキュリティ事例の読み方": "r-subb-sec",
  "情報量と固定長の符号": "r-info-amount",
  "パリティによる誤り検出": "r-parity",
  "論理回路と論理式": "r-logic-circuit",
  "組込みシステムの監視機構": "r-embedded",
  "ファイルのパス指定": "r-file-path",
  "OSSとライセンス": "r-oss-license",
  "言語処理系": "r-lang-processor",
  "状態遷移と有限オートマトン": "r-automaton",
  "正規表現": "r-regex",
  "画像のデータ量": "r-image-size",
  "アクセシビリティ": "r-accessibility",
  "ビット操作の処理": "r-subb-bitop",
  "ユークリッドの互除法": "r-subb-gcd",
  "機能要件と非機能要件": "r-requirements",
  "モジュールの独立性": "r-module-design",
  "テストケースの設計": "r-test-design",
  "レビューの手法": "r-review",
  "アジャイル開発の手法": "r-agile",
  "構成管理": "r-config-mgmt",
  "クラスとオブジェクト": "r-subb-object",
  "内部統制": "r-internal-control",
  "ITガバナンス": "r-it-governance",
  "調達の手順と提案評価": "r-procurement",
  "意思決定と期待値": "r-decision",
  "業務分析の図": "r-qc-tools",
  "損益分岐点": "r-bep",
  "損益計算書の利益": "r-pl",
  "関数の呼出しと再帰の追跡": "r-subb-call",
  "システムの構成と処理形態": "r-sys-config",
  "技術戦略とビジネスシステム": "r-biz-system",
  "マーケティングの基本": "r-marketing",
  "認証とアクセス制御の設計": "r-subb-access",
  "リスク評価とリスク対応": "r-subb-risk",
  "ハッシュ表と2分探索木": "r-hash-bst",
  "EVMと工数見積もり": "r-evm",
  "SLAの稼働率と許容停止時間": "r-sla-avail",
  "設備管理（UPS）": "r-facility",
  "システム監査人の役割": "r-audit-role",
  "プログラムの著作権": "r-copyright-program",
  "不正アクセス禁止法": "r-unauth-access",
  "労働者派遣と請負": "r-dispatch",
  "ログから攻撃の痕跡を読む": "r-subb-log",
  "脆弱性対応の優先順位": "r-subb-vuln-priority",
  "インシデント管理と問題管理": "r-incident",
  "ERP（基幹業務の統合管理）": "r-erp"
};
