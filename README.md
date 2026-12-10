# planning-docs

ECサイトを題材にした、企画〜設計の考え方とひな形です。  
ドキュメントサイトは **Blume** でビルドし、**GitHub Pages** に公開します。

- サイト（想定）: https://tmhashimoto.github.io/planning-docs/
- コンテンツ本体: [`docs/`](./docs/)

## ローカル

```bash
npm install
npm run docs:dev      # http://localhost:4321/planning-docs
npm run validate      # リンクチェック
npm run docs:build
npm run preview
```

## GitHub Pages

1. リポジトリ Settings → Pages → Source を **GitHub Actions** にする
2. `main` へ push（または Actions から `Deploy docs` を手動実行）

ワークフロー: [`.github/workflows/deploy-docs.yml`](./.github/workflows/deploy-docs.yml)
