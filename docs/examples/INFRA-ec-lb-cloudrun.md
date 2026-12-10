# Infra 記入例: ECサイト（Cloud LB + Cloud Run）

> 学習・合意用のサンプル。数値はすべて仮。  
> 空テンプレは [templates/INFRA.md](../templates/INFRA.md)。

| 項目 | 内容 |
|------|------|
| ステータス | Draft |
| 対象環境 | staging / production 共通形 |
| 構成 | HTTPS LB → Cloud Run ×2（FE / API）→ Cloud SQL |

---

## 1. 要約

- 同一ドメインで FE と API をパス振り分けし、Cookie 認証を簡素にする
- リージョン: `asia-northeast1`（東京）に固定
- Won't: GKE、マルチリージョン、Cloud Armor（初版）

## 2. 全体図

```text
Internet
  → Cloud Load Balancing（HTTPS, マネージド証明書）
       ├─ /*        → Cloud Run: ec-frontend
       └─ /api/*    → Cloud Run: ec-backend
                            ├─ Cloud SQL (PostgreSQL)
                            └─ Secret Manager
Artifact Registry ← CI がイメージを push
```

## 3. ルーティング

| ホスト | パス | 先 |
|--------|------|-----|
| www.example.com | `/api/*` | ec-backend |
| www.example.com | `/*` | ec-frontend |

- Cookie: `Secure; HttpOnly; SameSite=Lax`、Domain はサイト本体に合わせる
- ヘルス: LB または uptime チェックで `GET /api/health`

## 4. Cloud Run（仮）

| サービス | CPU | Memory | min | max | 備考 |
|----------|-----|--------|-----|-----|------|
| ec-frontend | 1 | 512Mi | 0（stg）/ 1（prod検討） | 10 | SSR ならメモリ要確認 |
| ec-backend | 1 | 512Mi | 0（stg）/ 1（prod検討） | 20 | 一覧 NFR と min を突合 |

- Ingress: できれば **LB 経由のみ**（直接URLの公開を避ける）
- backend タイムアウト: 60s [仮]（実決済導入時に再考）

## 5. データ / 秘密

- DB: Cloud SQL PostgreSQL（db-f1-micro 相当から）[仮]
- 接続: Cloud SQL connector / Auth Proxy
- Secret: `DB_DSN`, `AUTH_SECRET`（値はドキュメントに書かない）

## 6. NFR 突合

| NFR | 手段 | 状態 |
|-----|------|------|
| 商品一覧 P95 < 500ms | 同一リージョン、必要なら API min=1、DB index | 仮 |
| 注文 P95 < 2s | 同期処理＋決済未接続時は余裕あり | 仮 |
| HTTPS | LB + マネージド証明書 | 確定 |
| 月額 | 低トラフィック想定。LB固定費が支配的になりがち | 仮 |

## 7. 環境差分

| | staging | production |
|--|---------|------------|
| min instances | 0 | API は 1 を検討 |
| DBサイズ | 最小 | 負荷に応じて |
| ドメイン | staging.example.com | www.example.com |

## 8. デプロイ

1. CI でイメージを Artifact Registry へ
2. Cloud Run 新リビジョンをデプロイ
3. 問題なければトラフィック 100% 切替（最初は単純切替で可）
4. ロールバックは前リビジョンへトラフィック戻し

## 9. Won't

- GKE / Compute Engine 常駐
- マルチリージョン
- Cloud CDN / Cloud Armor（トラフィックと脅威を見て後続）
