# 路由与多语言

## 关键抽象

- `src/lib/i18n.ts` 是语言的唯一真源：
  - 公开 URL 前缀 `locale`：`zh-Hans`、`zh-Hant`、`en`、`jp`（精确大小写，`isLocale()` 校验）。
  - `localeContentDirectory`：公开语言 → 内容目录/翻译文件名，`zh-Hans→zh-CN`、`zh-Hant→zh-TW`、`en→en`、`jp→ja`。
  - `localeLanguageTags`：HTML `lang`/hreflang 标签，`jp→ja`。
  - `withLocale(href, locale)` 生成站内链接：强制尾部斜杠、去除 `?lang`、保留 query/hash；非 `/` 开头（如 `mailto:`、`//`）原样返回。
  - `matchLocale` 用于浏览器语言/`?lang=` 归一化，`getPathLocale`/`withoutLocale` 解析路径首段。
- `src/lib/seo.ts`：`siteOrigin`（`NEXT_PUBLIC_SITE_URL`，默认 `https://www.kivotos.cc`）、`pageMetadata()` 生成 canonical、hreflang（含 `x-default` 指向 `zh-Hans`）、OpenGraph/Twitter 卡片；`languageAlternates(href)` 按语言标签输出 URL。

## 路由边界

- `src/app/[locale]/layout.tsx` 设置 `dynamicParams = false` 并仅静态生成四种语言；每个页面读取内容前先 `isLocale`，否则 `notFound()`。
- 无语言前缀的页面路由限于 `src/app/(legacy)` 下的首页 `/` 和 `403/500/502/503/504` 状态页，未知地址另由 404 处理。新闻列表、新闻详情和政策详情只在 `[locale]` 下生成，不存在无前缀的新闻或政策副本。站内链接用 `withLocale()`，不要为兼容旧链接重复导出整套内容。
- 旧语言前缀的 301 由托管平台处理，EdgeOne 的 `edgeone.json` 与 Cloudflare 的 `public/_redirects` 必须逐条一致。`zh-CN/zh-SG` 归入 `zh-Hans`，`zh-TW/zh-HK/zh-MO` 归入 `zh-Hant`，`ja` 归入 `jp`。保留既有大小写变体；根路径直接指向带尾斜杠的语言首页，子路径用 `:splat` 保留余下路径。
- `sitemap.ts` / `robots.ts` 输出本地化 URL 且排除 `403/404/500/502/503/504` 错误路由。
- 客户端语言状态以 URL 为准：`LocaleUrlSync` 在挂载/路由变化时 `applyLocale(getInitialLocale())`；`LocaleProvider` + `useRouteLocale()` 提供当前路由语言；组件响应切换时订阅 `window` 的 `kr-locale-change` 事件并在卸载时移除。
- 语言切换 `applyLocale` 更新 `localStorage["kr-locale"]`、`document.lang`（BCP 47）、`data-locale`，必要时 `location.replace` 到对应语言路径。

## 注意

- 生成链接始终使用 `withLocale()`，不要手写语言前缀。
- 修改历史重定向时同时覆盖根路径、子路径与大小写变体。
