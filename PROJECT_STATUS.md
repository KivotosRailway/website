# KR Website 项目状态

## 项目概述

- 项目：基沃托斯铁道公团（KivotosRailway）官方网站
- 技术栈：Next.js 16.3.5（App Router，静态导出 `output: "export"`）、React 19.3、TypeScript 5.9、pnpm 11.25.0、Node.js 24.18.0
- 公开语言路径：`/zh-Hans/`、`/zh-Hant/`、`/en/`、`/jp/`（`jp` 的 HTML `lang` 与 hreflang 使用 `ja`）
- 部署：EdgeOne 静态构建 + Cloudflare Workers Assets（`wrangler.jsonc` 指向 `./out`）

## 当前内容与功能

- 新闻共 47 个 slug，四种语言目录各 47 篇；缺失译文时按文章回退到简体中文，并在详情页显示原文回退提示。
- 政策与声明共 4 篇（服务协议、隐私政策、免责声明、资源包使用协议），提供四种语言版本，缺失时回退到简体中文并显示提示。
- 新闻图片已缓存至 `public/media/news/`，`src/lib/image-map.generated.ts` 记录远程 URL 到本地路径的映射；新闻封面与正文只引用本地缓存路径。
- 列表与详情中的日期输出 `<time dateTime="YYYY-MM-DDTHH:mm:ss">`；缺失或非标准日期不输出无效的 `datetime`。
- 新闻列表支持分类筛选、分页、网格/列表视图切换与空状态提示。
- 历史语言路径的永久重定向同时维护在 `edgeone.json` 与 `public/_redirects`，由单元测试保证两者一致。
- 根页面 `out/index.html` 在首屏绘制前选择语言并跳转。各语言目录有独立的 `404.html`；共享错误页在首屏绘制前选择语言，不跳转，也不改动查询参数和锚点。
- 铁路页提供 2025 年 4 月 28 日的线路图及三篇线路故事；城市页展示四处实景；加入页提供 QQ 审核群号、复制按钮、联系邮箱及政策入口，均支持四种语言。
- 页脚根据访问域名显示对应 ICP 备案号（含 `kivotos.cc` 裸域与 `kivotos.net.cn` 裸域/子域）。

## 静态导出与验证

```bash
corepack pnpm lint
corepack pnpm test
corepack pnpm build
corepack pnpm test:export
corepack pnpm test:e2e   # 需先安装 Playwright Chromium
corepack pnpm check      # 以上全部
```

`pnpm build` 生成 `out/` 并执行 `scripts/finalize-export.mts`，设置 HTML 语言、初始化主题、生成各语言的错误页。`tests/export/assets.test.ts` 检查本地资源、新闻标题和三个介绍页的链接。

## 已知待办

- 新闻与政策的部分 AI 翻译内容仍待人工校对。
