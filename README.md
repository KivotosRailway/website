# KivotosRailway Website

KivotosRailway 的官方网站。本站提供新闻、政策与免责声明、友情链接和错误页面，并支持简体中文、繁體中文、English、日本語。

## 技术栈

- Next.js 16
- React 19 与 TypeScript
- pnpm
- EdgeOne 静态部署

## 本地运行

使用 Node.js 24.18.0 与 pnpm 11.25.0（与 `.nvmrc` 和 `package.json` 一致）。

```bash
corepack pnpm install --frozen-lockfile
corepack pnpm dev
```

开发服务器从 `3000` 开始，端口占用时逐个向后查找，实际地址见终端。可用 `corepack pnpm dev --port 3100` 或 `PORT` 环境变量指定起始端口，命令行优先。

## 常用命令

```bash
corepack pnpm lint          # 检查代码
corepack pnpm build         # 构建静态站点到 out/
corepack pnpm test          # 内容回退和 URL/SEO 单元测试
corepack pnpm test:export   # 检查 out/ 的静态资源引用
corepack pnpm test:e2e      # 在 out/ 上运行浏览器回归测试
corepack pnpm check         # lint、单元测试、构建、产物与浏览器检查
corepack pnpm cache-images  # 缓存新闻中的远程图片
corepack pnpm deploy        # 使用 Wrangler 部署
```

## 目录概览

```text
src/app/           页面和路由
src/components/    页面组件与站点布局
src/data/news/     新闻 Markdown 内容
src/data/policy/   政策与声明内容
src/data/links.json 友情链接数据
src/data/guides.ts  铁路、城市及加入页面的四语文案
src/locales/       UI 文案翻译
public/            图片、图标与其他静态资源
```

公开语言路径为 `/zh-Hans/`、`/zh-Hant/`、`/en/` 和 `/jp/`。例如：`/zh-Hans/news/`、`/en/links/`。

## 静态导出与回归测试

首次运行浏览器测试前执行 `corepack pnpm exec playwright install chromium`。测试使用本机 `127.0.0.1:4173` 服务已构建的 `out/`，覆盖 SPA 导航、语言切换、主题持久化、移动菜单、SEO 与 404。CI 使用 `.nvmrc` 固定的 Node.js 版本执行 `corepack pnpm check`。

新闻列表仅传递摘要，详情按 slug 回退到中文；首页只读取当前语言的三条新闻。政策正文在构建时渲染，不向客户端传递四种语言的全文。

SEO 默认主域名为 `https://www.kivotos.cc`，可在构建时通过 `NEXT_PUBLIC_SITE_URL` 设置主域名（不带路径）。所有页面的 canonical、hreflang、Open Graph 和 sitemap 共用此配置。`jp` 是公开路由，HTML 的 `lang` 和 hreflang 使用 `ja`。

`pnpm build` 在 Next.js 静态导出后执行 `scripts/finalize-export.mts`，按路径设置 HTML 初始语言，并在 head 尾部加入同步主题初始化脚本，使保存的主题在正文首次绘制前生效；根页面 `index.html` 还会注入语言初始化脚本，在正文绘制前按 URL、已保存偏好或浏览器语言跳转到对应的公开语言路径。这不在 React 树中插入脚本，也不改变 SPA 路由。请使用完整构建命令；`next dev` 不执行导出后处理，首屏主题验证以构建产物为准。

构建会将各语言的错误页写入 `out/<locale>/404.html`，供 Cloudflare Workers Assets 按目录查找。同时生成 `edge-functions/<locale>/[[missing]].js`，让 EdgeOne 在语言目录下未命中静态文件时直接返回同一份 HTML 和 HTTP 404，不跳转、不回源。EdgeOne 部署需执行完整的 `pnpm run build`；不要手改或提交生成的函数。

无语言前缀的共享 `404.html` 会在首屏绘制前按路径、`lang` 参数、已保存偏好、浏览器语言依次选择文案；禁用 JavaScript 时共享错误页默认为简体中文。

新闻图片存放在 `public/media/news/`。已失效图床的历史图片直接使用本地路径。新增远程图片后运行 `corepack pnpm cache-images`，将生成的图片和 `src/lib/image-map.generated.ts` 一起提交。下载或处理失败时命令返回非零状态，保留原映射。已有缓存可离线复用，构建不需要访问图床。

新下载的静态 PNG/JPEG 会转换为 WebP，普通图长边最多 1600 像素，长边超过 4096 像素的大图最多保留 5120 像素以便阅读线路图。单张下载上限 32 MiB，缓存文件上限 8 MiB。`corepack pnpm test` 检查封面、正文配图和 Markdown 渲染；`corepack pnpm test:export` 检查导出 HTML/CSS 的本地资源及新闻页外链图片。

历史语言路径的永久重定向同时维护在 `edgeone.json`（EdgeOne）与 `public/_redirects`（Cloudflare，构建时复制到 `out/_redirects`）中，两者需保持一致。
