# OpenAPI の定義の考え方（ECサイト）

## 位置づけ

```text
PRD（何を・受入）
  ↓
Design Doc（流れ・トレードオフ）
  ↓
OpenAPI（HTTP 契約の正）  ← フロント／バック／テストの共通言語
  ↓
実装・モック・契約テスト
```

- **PRD** に API の全フィールドは書かない
- **Design Doc** にシーケンスとエラー方針の要点を書く
- **OpenAPI** にパス・スキーマ・ステータスコードの詳細を置く

OpenAPI は「実装の後追いメモ」ではなく、**契約のソースオブトゥルース**にするのが実務では扱いやすいです（先に書いてモック／クライアント生成してもよい）。

---

## 1. どこまで細かく書くか

| 書く（MVPでも） | 後回しでもよい |
|----------------|----------------|
| path / method / operationId | 全エラーメッセージ文言の完全一致 |
| 認証の要否（security） | レアなエッジの全組み合わせ |
| リクエスト／レスポンスの必須フィールド | 管理画面の全フィルタ項目 |
| 主要な 4xx/5xx とエラー形 | 将来用の未実装エンドポイントの詳細 |
| 代表的な example | 完璧な description の文学 |

受入条件（PRD）と対応させる:

```text
受入: 「在庫切れなら注文できない」
  → OpenAPI: POST /orders が 409（または 422）+ エラーコード inventory_insufficient
```

---

## 2. EC で最初に切る境界（パス設計の目安）

| 領域 | 例 | MVP |
|------|-----|-----|
| 商品 | `GET /products`, `GET /products/{id}` | Must |
| カート | `GET/POST/PATCH/DELETE /cart/...` | Must（注文MVPなら） |
| 注文 | `POST /orders`, `GET /orders`, `GET /orders/{id}` | Must |
| 認証 | `POST /auth/login`, `POST /auth/logout` | Must（会員制なら） |
| 会員 | `POST /users`, `GET /me` | 必要最小 |
| 管理者 | `/admin/products`, `/admin/orders` | 運用に必要な分だけ |
| 決済Webhook | `POST /webhooks/payment` | 実決済導入時 |

パスは **リソース志向** に寄せる（動詞をパスに増やしすぎない）。  
フロント専用の「画面用まとめAPI」（例: `GET /home`）は、MVPの速度優先なら許容。Design Doc に「BFF的な寄せ」と明記する。

---

## 3. エラーと認証の決め方（先に合意）

### エラー形（プロジェクトで1つに固定）

```json
{
  "error": {
    "code": "inventory_insufficient",
    "message": "在庫が足りません"
  }
}
```

| HTTP | 使う場面（EC例） |
|------|------------------|
| 400 | バリデーション（数量が負など） |
| 401 | 未ログイン |
| 403 | 権限不足（会員が admin を叩く） |
| 404 | 商品・注文が無い |
| 409 | 在庫競合・二重注文など状態衝突 |
| 502/504 | 決済など依存先の失敗・タイムアウト |

### 認証

| 方式 | 向いているケース |
|------|------------------|
| Cookie（HttpOnly）+ CSRF対策 | ブラウザSPA/SSR 同一サイト |
| Bearer JWT | モバイル・外部クライアント |
| サービス間 | LB→Cloud Run の IAM / 内部認証 |

MVPでは **ブラウザ向けを1方式に固定**。OpenAPI の `securitySchemes` に書く。

---

## 4. PRD / Design / OpenAPI の書き分け例

| 関心 | PRD | Design | OpenAPI |
|------|-----|--------|---------|
| 注文できる | Given/When/Then | 在庫引当の順序、トランザクション | `POST /orders` の schema |
| 一覧が速い | P95 目標 [仮] | index、ページサイズ | `page` / `perPage` パラメータ |
| 決済失敗 | ユーザーに失敗が分かる | リトライ・冪等キー | 4xx/5xx レスポンス定義 |

---

## 5. 運用ルール（チーム合意用）

1. **マージ前に OpenAPI を更新**（実装と同時、または先）
2. Breaking change（必須フィールド追加、削除、意味変更）は Design Doc で明示
3. `example` は最低1つ（フロントが迷わないため）
4. 未実装は `deprecated` や description に `未実装` と書くか、そもそも載せない（好みで統一）

---

## 6. ひな形

- スケルトン: [openapi-skeleton.yaml](/openapi-skeleton.yaml)
- Design Doc から参照する欄を忘れない（API変更時は両方触る）
