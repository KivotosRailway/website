# 内容与数据读取

## 新闻

- 源文件：`src/data/news/posts/<zh-CN|zh-TW|en|ja>/*.md`，YAML frontmatter（`title` 必填，可选 `date`/`cover`/`category`/`tags`/`slug`/`translationLabel`，其余为 Markdown 正文）。
- `src/data/news/index.ts`：
  - `createNewsReader(root)` 可注入根目录用于测试（`tests/fixtures/news`）；导出默认实例使用 `src/data/news/posts`。
  - 以 `zh-Hans` 目录文章集合定义公开 slug 目录；其他语言按 slug 逐篇回退，缺失译文时返回中文条目并保留真实 `contentLocale`，列表按日期倒序。
  - 列表只返回 `NewsSummary`（不含 `body`、`markdownFile`），避免把全文传给客户端；首页 `getLatestNews` 仅取前 3 条摘要。
  - `parseFrontmatter()` 在 `src/data/news/index.ts` 导出，供政策模块复用。

## 政策

- 源文件：`src/data/policy/<zh-CN|zh-TW|en|ja>/<slug>.md`；slug 固定为 `user-agreement`、`privacy-policy`、`disclaimer`、`resource-pack`（`policySlugs`）。
- `getPolicyDocument(slug, locale)` 逐文档回退到 `zh-Hans`，并直接返回渲染后的 `html`；`getPolicySlugs()` 用于静态参数。
- 顶部横幅/样式复用既有页面结构，改动前核对同页。
- 友情链接只维护 `src/data/links.json`（`i18n` 为可选字段，缺省回退默认文案）；成员数据在 `src/data/members.json`。

## Markdown 与图片

- `src/lib/markdown.ts`：`marked` 渲染（GFM，不自动换行），渲染前用 `imageMap` 把原文远程图片 URL 替换为本地缓存路径；所有图片加 `loading="lazy" decoding="async"`。
- `pnpm cache-images`（`scripts/cache-images.mjs`）扫描 `src/data` 下 Markdown，下载远程图片到 `public/media/news/`（sha256 前 16 位命名），生成 `src/lib/image-map.generated.ts`。这两个产物是生成物，不要手动编辑。
- 首页、新闻列表和详情页在构建时统一读取 `src/data/news/posts` 中的 Markdown，不再拉取 Hexo 接口，也不会用示例新闻补位。缺少译文时以同一 slug 的简体中文原文回退。

## 注意

- 不要为单页把四种语言的全部文章正文传给客户端；详情页正文由服务端渲染后以 `html` 传入客户端组件。
- 编辑文章保持 frontmatter 格式；译文缺失时依赖逐篇回退，不要复制整目录。
