# 节点志 · NODE CODEX (`jiedianwiki.top`)

> 把复杂的网络知识，变成容易理解的指南。

**节点志（NODE CODEX）** 是基于 **Astro + TypeScript + SSG + Pagefind** 构建的中文机场服务、代理客户端、线路协议与网络技术百科平台。视觉采用 **Neo-Brutalist × Swiss International Style × Technical Encyclopedia** 体系。

## 快速开始

```bash
npm install
npm run dev          # 启动本地开发预览 http://localhost:4321
npm run check        # TypeScript 与 Astro 类型检查
npm run build        # 静态构建 + Pagefind 全站检索索引
npm run audit:all    # 运行数据校验、关键词内耗审计、SEO 审计、内链审计、Sitemap 检查
```

## 品牌档案无限扩展

品牌档案系统完全数据驱动，位于 `src/data/brands/`：
- `brands.json`：品牌主档案（当前预置 6 个待导入槽位，可无限追加）
- `packages.json`：套餐数据库
- `price-history.json`：历史价格快照

修改或追加 JSON 数据后运行 `npm run audit:data && npm run build` 即可自动生成全部品牌页面与检索索引。

## Cloudflare Pages 部署配置

- **Framework preset**: Astro
- **Build command**: `npm run build`
- **Build output directory**: `dist`
- **Production branch**: `main`
- **Preview branches**: 启用，且设置环境变量 `PUBLIC_IS_PREVIEW=true`（自动注入 `noindex, nofollow`）
- **Node.js version**: `22`（或 `24`）
- **正式域名**: `jiedianwiki.top`
