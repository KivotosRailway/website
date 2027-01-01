# 页面与主题

## 页面框架

- 根布局 `src/app/layout.tsx` 只挂载 `globals.css` 并渲染 `<html lang="zh-Hans" suppressHydrationWarning>`；metadata/viewport 从 `src/components/layout/site-document.tsx` 重新导出。不要新增额外根布局或 `[locale]` 之外的布局层，否则语言切换会变成整页导航。
- `[locale]/layout.tsx` 用 `SiteShell` 包裹：`LocaleProvider` + `Suspense(LocaleUrlSync)` + `SiteHeader`/children/`SiteFooter`。
- 共享组件在 `src/components/layout`（页头、页脚、面包屑、标题横幅、页面操作卡片、主题切换）；页面内容组件按域分目录（`home`、`news`、`policy`、`about`、`members`、`links`、`pages`、`status`）。
- 错误页组件 `status/http-status-page.tsx` 复用于 `403/500/502/503/504` 的带前缀与 legacy 路由；根与 `[locale]` 都保留 `not-found.tsx`。

## 主题

- 主题偏好三态：`light` / `system` / `dark`，`src/lib/theme.ts` 读写 `localStorage["kr-theme"]` 和 cookie `kr-theme`（cookie 优先，便于服务端/首屏一致）；`applyTheme` 同步 `documentElement.dataset.theme`、`colorScheme`、背景色与所有 `meta[name="theme-color"]`。
- 首屏防白闪由两层配合：
  1. `globals.css` 中 `prefers-color-scheme` 初始变量；
  2. `site-document.tsx` 的 viewport `themeColor`（亮 `#ffffff` / 暗 `#10151d`）。
- 静态导出后 `scripts/finalize-export.mts` 在每个 HTML 的 `<head>` 结束前内联 `public/init-theme.js`（`id="kr-theme-init"`），并根据路由首段修正 `<html lang>`（无前缀路线取 `zh-Hans`，`jp` 用 `ja`）。不要在 React 中手写这段脚本。

## 注意

- 禁止在 React 组件/布局/`not-found` 中渲染 `<script>`、`next/script` 或用 `typeof window` 改变首屏渲染树（会触发 Next 16 水合/脚本报错）。
- 页脚 ICP 等依赖浏览器 host 的显示需使用 `useSyncExternalStore` 或水合后再更新，保证服务端/客户端初始快照一致。
- 不支持服务器运行时特性（API 路由、动态 cookie/header 读取、默认 Image 优化器），全部页面必须静态导出。

## 静态 404 的语言与网址

构建会生成 `out/<locale>/404.html`，支持按目录查找错误页的托管可直接返回对应语言的 HTML。仅使用根 `404.html` 时，首屏脚本按路径、`lang` 参数、保存的偏好、浏览器语言选择文案；禁用脚本时共享页默认简体中文。未知地址应由托管层返回 HTTP 404，首屏和水合后的语言同步都不应重定向或改写路径、查询参数和锚点。
