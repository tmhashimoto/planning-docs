import { defineConfig } from "blume";

export default defineConfig({
  title: "planning-docs",
  description:
    "ECサイトを題材にした、企画〜設計の考え方とひな形（PRD / Design / OpenAPI / Infra）",
  content: {
    root: "docs",
  },
  // GitHub Pages のプロジェクトサイト用。
  // 例: https://tmhashimoto.github.io/planning-docs/
  deployment: {
    site: "https://tmhashimoto.github.io",
    base: "/planning-docs",
  },
  github: {
    owner: "tmhashimoto",
    repo: "planning-docs",
    branch: "main",
  },
});
