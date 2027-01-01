# 构建部署与测试

## 运行环境

- Node.js 版本：`edgeone.json` 固定 `24.18.0`，`package.json` engines `>=24.18.0 <25`（历史提交曾对齐 24.22.1，以 `edgeone.json`/`.nvmrc` 为准，改动时保持多处一致）。
- 包管理：`corepack pnpm`，`packageManager` 固定 `pnpm@11.25.0`；依赖用 `corepack pnpm install --frozen-lockfile`，改直接依赖需同步 `pnpm-lock.yaml`。
- Next.js 16（`16.3.x`）静态导出：`next.config.ts` 为 `output: "export"` + `trailingSlash: true`。写 Next 相关代码前先看 `node_modules/next/dist/docs/` 对应指南。

## 脚本

- `pnpm dev`（`scripts/dev.mjs`）/ `pnpm lint` / `pnpm build`（先运行 `scripts/railway-previews.mts`，再 `next build && tsx scripts/finalize-export.mts`，产物 `out/`）/ `pnpm cache-images`。铁路数据另用 `pnpm railway:check` 校验，修改铁路 Schema 后运行 `pnpm railway:schemas`。
- `pnpm test` 运行 `tests/unit/*.test.ts`，其中内容测试要求新闻封面和正文图片解析到实际存在的 `/media/news/` 文件。`pnpm test:export` 检查 `out/` 中 HTML 的 `src` 与 CSS 的 `url()` 所引用的同源资源，不设缺失白名单；新闻页的 `<img>` 也不能指向外部图床；`pnpm test:e2e`：Playwright（`tests/e2e/site.spec.ts`，拦截外网图片请求，验证静态 HTML 语言/canonical/OG、懒加载封面、sitemap 可达、同文档语言切换等）。
- `pnpm check` 串联 lint + test + build + test:export + test:e2e。
- `scripts/serve-export.mjs` 提供本地静态服务（e2e 使用 4173 端口）。

## 部署

- EdgeOne：静态构建命令 `pnpm run build`，平台发布；`edgeone.json` 含 `nodeVersion` 与 301 重定向表。
- Cloudflare：`wrangler.jsonc` 指向 `./out`，`html_handling: force-trailing-slash`，`not_found_handling: 404-page`；`pnpm deploy` 部署、`pnpm preview` 本地 Worker 预览。
- 不要提交 `.next/`、`out/`、`node_modules/`。

## 注意

- 修改 TS、样式、路由、数据读取或构建配置后运行 `corepack pnpm lint` 和 `corepack pnpm build`，并检查 `git diff --check`。
- 首次拉取依赖后 `AGENTS.md` 中 next 块由 `next dev` 自动写入，属预期未提交变更。
- 若导出页面数量或体积明显增大，先排查重复 legacy 路由和传到客户端的数据量（EdgeOne 构建内存有限）。
