---
title: planning-docs
description: ECサイトを題材にした、企画〜設計の考え方とひな形（PRD / Design / OpenAPI / Infra）
---

プロダクト企画〜設計で使う「考え方」と「ひな形」です。  
一般的な **ECサイト** を題材にしています。インフラは今回 **Cloud Load Balancing + Cloud Run** のシンプル構成です。

## 読む順番

| # | ドキュメント | 何がわかるか |
|---|-------------|-------------|
| 1 | [MVPの線引きと受入条件](./01-mvp-and-acceptance.md) | 何を入れる／切るか、受入条件をどこまで細かく書くか |
| 2 | [非機能要件の数字の決め方](./02-nfr-numbers.md) | 応答時間・費用・正確さなどを何を根拠に置くか |
| 3 | [OpenAPI の定義の考え方](./03-openapi.md) | API契約をどこに・どこまで書くか |
| 4 | [インフラ（Cloud LB + Cloud Run）](./04-infra-cloud-lb-run.md) | 箱と配線の決め方、シンプル構成の判断 |

## ひな形と記入例

| 種類 | ひな形 | 記入例 |
|------|--------|--------|
| PRD | [templates/PRD.md](./templates/PRD.md) | [examples/PRD-order-mvp-sample.md](./examples/PRD-order-mvp-sample.md) |
| Design Doc | [templates/DESIGN.md](./templates/DESIGN.md) | — |
| OpenAPI | [openapi-skeleton.yaml](/openapi-skeleton.yaml) | （スケルトンをコピーして埋める） |
| Infra | [templates/INFRA.md](./templates/INFRA.md) | [examples/INFRA-ec-lb-cloudrun.md](./examples/INFRA-ec-lb-cloudrun.md) |

## ドキュメントの役割分担

```text
課題・仮説・誰のため
        ↓
   PRD（何を・なぜ・成功条件・NFR目標）
        ↓
   Design Doc（アプリのどう作るか・トレードオフ）
        ├─ OpenAPI（HTTP 契約の正）
        └─ Infra（Cloud LB + Cloud Run の箱と配線）
        ↓
   実装 / テスト / 計測 → 見直し
```

| 文書 | 書くこと | 書かないこと |
|------|----------|--------------|
| **PRD** | スコープ、受入、NFR目標 | API全フィールド、サーバスペック詳細 |
| **Design Doc** | シーケンス、案比較、アプリ設計 | LBの細かい設定一覧 |
| **OpenAPI** | path / schema / 認証 / 主要エラー | ビジネス背景の長文 |
| **Infra** | LB・Cloud Run・DB・Secret・費用 | 注文業務ルール本体 |

## 使い方

1. `templates/PRD.md` をコピーして MVP と受入を先に埋める
2. NFR は根拠付きの**仮置き**（`[仮]` + 測定 + 見直し）
3. `templates/DESIGN.md` でアプリ方針を固める
4. [openapi-skeleton.yaml](/openapi-skeleton.yaml) をコピーし、受入に対応する API を定義する
5. `templates/INFRA.md` で Cloud LB + Cloud Run の配線・スペック・費用を書く  
   （NFRと矛盾したら PRD か Infra を戻す）
