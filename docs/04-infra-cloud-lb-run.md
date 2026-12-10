# インフラ設計の考え方（Cloud Load Balancing + Cloud Run）

今回の前提は **シンプル構成**: グローバル HTTPS LB の後ろに Cloud Run を置く。

```text
ユーザー
  ↓ HTTPS
Cloud Load Balancing（HTTPS / External Application LB）
  ↓ URL マップで振り分け
  ├─ /*        → Cloud Run（frontend）
  └─ /api/*    → Cloud Run（backend）
       ↓
     DB（例: Cloud SQL）※ MVP では後付けでも可
```

やらないこと（今回のスコープ外の例）: GKE、自前 VM、複雑なサービスメッシュ、マルチリージョン Active-Active。

詳細な記入欄は [templates/INFRA.md](./templates/INFRA.md)。  
記入例は [examples/INFRA-ec-lb-cloudrun.md](./examples/INFRA-ec-lb-cloudrun.md)。

---

## 1. なぜこの形か（判断の型）

| 観点 | Cloud Run + LB が向く理由 |
|------|---------------------------|
| 運用 | サーバレス寄り。パッチやノード管理が少ない |
| スケール | リクエストに応じてスケール（最小インスタンスで常時起動も可） |
| コスト | 低トラフィックなら安い。LB は固定費がある点だけ注意 |
| 複雑さ | VPC・クラスタより学習コストが低い |

向かない／別案を検討するサイン: 長時間バッチ、特殊なネットワーク要件、超低レイテンシの常時接続大量、など。

---

## 2. 構成の決め方（MVPで先に固定する項目）

### サービス分割

| 案 | 内容 | 向くとき |
|----|------|----------|
| **A. FE + API の2サービス（推奨の単純形）** | Next 等の FE と API を別 Cloud Run | デプロイ独立・責務分離 |
| B. API のみ Cloud Run | FE は別ホスト（別CDN等） | FE を別チーム／別基盤に置く |
| C. モノリス1サービス | 1コンテナに FE+API | 極小MVP・人数1人 |

今回の推奨: **案 A + パスベースで同一ドメイン**（Cookie 認証が楽）。

### ルーティング

```text
https://www.example.com/       → frontend
https://www.example.com/api/*  → backend
```

同一オリジンにすると CORS が簡素。認証 Cookie の Domain / Secure / SameSite を Design・INFRA で明記。

### 最小インスタンスとコールドスタート

| 設定 | 意味 |
|------|------|
| min instances = 0 | 安いが初回が遅い |
| min instances ≥ 1 | 体感安定。費用増 |

NFR の「一覧は待たせない」が厳しいなら、API だけでも min=1 を検討。**仮数字とセットで決める。**

---

## 3. PRD / Design / Infra の書き分け

| 関心 | PRD | Design Doc | Infra |
|------|-----|------------|-------|
| 可用性 | 目標（仮可） | タイムアウト・リトライ | LB / Cloud Run / DB の冗長 |
| レイテンシ | 体感・P95 | アプリ側最適化 | リージョン、min instances、LB |
| 費用 | 月額上限 | アーキ選択の比較 | 実リソース見積 |
| セキュリティ | 個人情報の扱い | 認証方式 | IAM、Secret、HTTPS強制 |

Infra は「箱と配線」。アプリの業務ロジックは Design / OpenAPI 側。

---

## 4. セットで決める周辺（シンプルに残すもの）

必須に近い:

| 要素 | 役割 | MVPでの扱い |
|------|------|-------------|
| Artifact Registry | コンテナイメージ | 必須 |
| Secret Manager | DB接続・JWT秘密など | 必須（環境変数直書き禁止） |
| Cloud SQL（または同等） | 永続化 | 注文MVPなら必須級 |
| 独自ドメイン + マネージド証明書 | HTTPS | 本番相当なら必須 |

後回し可:

| 要素 | 理由 |
|------|------|
| Cloud CDN | 静的がまだ少ない／トラフィック小 |
| Cloud Armor | 公開直後で攻撃面が限定的なら段階導入 |
| マルチリージョン | 単一リージョンで十分検証できる |
| Bastion / 複雑な VPC | Cloud Run のコネクタ最小構成から入る |

---

## 5. 環境の分け方

| 環境 | 目的 | 目安 |
|------|------|------|
| local | 開発 | Docker Compose 等 |
| staging | 受入・NFR実測 | 本番と同型の LB + Cloud Run（スペックは小さく） |
| production | 本番 | 同じ形、権限と秘密を分離 |

**staging と production で形を変えない**（サイズだけ変える）と、NFR の見直しがしやすい。

---

## 6. 費用の仮置き（考え方）

LB には一定の固定費、Cloud Run はリクエスト／CPU／メモリ、SQL はインスタンス時間。

```text
月額 [仮] = LB + Cloud Run(FE) + Cloud Run(API) + Cloud SQL + その他
根拠: 想定リクエスト数・min instances・SQL サイズ
見直し: 初月の請求、またはリクエストが想定の2倍になったとき
```

詳細数字は [02-nfr-numbers.md](./02-nfr-numbers.md) のテンプレに従う。

---

## 7. チェックリスト（構成確定前）

- [ ] FE / API の分割方針が決まっている
- [ ] 同一ドメインのパス振り分けが決まっている
- [ ] リージョンが1つに決まっている
- [ ] min instances と NFR（レイテンシ）の関係を書いた
- [ ] Secret の置き場が決まっている
- [ ] staging / production の差が「サイズと秘密」だけになっている
- [ ] Won't（GKE 等）を明示した
