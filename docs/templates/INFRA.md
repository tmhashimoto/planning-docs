# Infra Design: ＜環境 / システム名＞

> **このひな形の使い方**  
> - 前提アーキ: **Cloud Load Balancing + Cloud Run**（シンプル構成）  
> - 解説: [04-infra-cloud-lb-run.md](../04-infra-cloud-lb-run.md)  
> - アプリ設計は Design Doc、HTTP契約は OpenAPI。ここは箱・配線・運用。  
> - 費用・レイテンシの数字は `[仮]` + 根拠 + 見直しをセットで。

| 項目 | 内容 |
|------|------|
| ステータス | Draft / Review / Approved |
| 作成日 | YYYY-MM-DD |
| 著者 | |
| 対応 PRD / Design | リンク |
| 対象環境 | staging / production / 共通 |

---

## 1. 要約

- 構成（一言）: HTTPS LB → Cloud Run（FE / API）
- リージョン:
- やらないこと:

---

## 2. 全体図

```text
Internet
  → Cloud DNS（任意）
  → Cloud Load Balancing（HTTPS, マネージド証明書）
       ├─ path /*      → Cloud Run: frontend
       └─ path /api/*  → Cloud Run: backend
                            └─ Cloud SQL（または同等のDB）
                            └─ Secret Manager
```

（必要なら mermaid に置き換え）

---

## 3. コンポーネント一覧

| 名前 | サービス | 役割 | 備考 |
|------|----------|------|------|
| lb | Cloud Load Balancing | TLS終端・ルーティング | External Application LB |
| frontend | Cloud Run | Web UI | |
| backend | Cloud Run | API | OpenAPI の実装 |
| db | Cloud SQL 等 | 永続化 | |
| secrets | Secret Manager | 秘密情報 | |
| registry | Artifact Registry | イメージ | |

---

## 4. ルーティング / ドメイン

| ホスト | パス | バックエンド |
|--------|------|--------------|
| www.example.com | `/api/*` | backend |
| www.example.com | `/*` | frontend |

- 証明書: Google マネージド
- HTTP→HTTPS リダイレクト: する / しない
- Cookie 方針（Domain / Secure / SameSite）:

---

## 5. Cloud Run 設定

### frontend

| 項目 | 値 | 状態 |
|------|-----|------|
| CPU / Memory | | 仮 |
| min / max instances | | 仮 |
| 同時実行（concurrency） | | |
| タイムアウト | | |
| 認証（公開/要認証） | allUsers 公開 など | |

### backend

| 項目 | 値 | 状態 |
|------|-----|------|
| CPU / Memory | | 仮 |
| min / max instances | | 仮（NFRと突合） |
| 同時実行 | | |
| タイムアウト | | 決済待ちより短く／長く |
| 認証 | LBからのみ / 公開 | |

Ingress（LB のみ許可するか）:

---

## 6. データ / 秘密 / ネットワーク

- DB: 種別・サイズ・接続（Cloud SQL Auth Proxy / コネクタ）
- バックアップ / RPO・RTO [仮]:
- Secret 一覧（名前だけ。値は書かない）:
- VPC / Serverless VPC Access: 使う / 使わない（理由）:

---

## 7. 非機能との突合

| NFR（PRDから） | Infra での手段 | 状態 |
|----------------|----------------|------|
| 例: API P95 | リージョン、min instances、SQL近接 | 仮 |
| 例: 月額 | スペック見積 | 仮 |
| 例: HTTPS必須 | LB + マネージド証明書 | 確定 |

- [ ] PRD の数字と矛盾していない（無理なら PRD を更新）

---

## 8. 環境差分

| 項目 | staging | production |
|------|---------|------------|
| サイズ | 小さめ | 本番 |
| min instances | 0 でも可 | NFR次第 |
| ドメイン | staging.example.com | www.example.com |
| データ | マスク／ダミー | 本番 |

---

## 9. デプロイ / ロールバック

- イメージビルド:
- デプロイ手順（概要）:
- トラフィック分割（Cloud Run リビジョン）: 使う / 使わない
- ロールバック:

---

## 10. 監視

| 種別 | 何を見る |
|------|----------|
| 外形 | LB / ヘルス（`/api/health`） |
| レイテンシ | Cloud Run リクエストレイテンシ |
| エラー | 5xx 率 |
| 費用 | 月次预算との差分 |

---

## 11. セキュリティ

- IAM（誰がデプロイできるか）:
- 公開面（インターネットに出るもの）:
- WAF / Cloud Armor: 今回やる / Won't
- ログに出さないもの:

---

## 12. 費用見積 [仮]

| 項目 | 月額目安 | 根拠 |
|------|----------|------|
| LB | | |
| Cloud Run FE | | |
| Cloud Run API | | |
| DB | | |
| 合計 | | |

見直しタイミング:

---

## 13. リスクと Won't

| リスク | 緩和 |
|--------|------|
| コールドスタート | min instances |
| LB 固定費 | 環境を増やしすぎない |

Won't（今回）:

- GKE / 自前 VM
- マルチリージョン Active-Active
- （その他）

---

## 14. 変更履歴

| 日付 | 変更 | 理由 |
|------|------|------|
| | 初版 | |
