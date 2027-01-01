---
name: verify
description: 改完这个项目、准备回报或上线前，照这里的步骤验收。
---

# 验收步骤

## 本地检查

- 修改 TypeScript、样式、路由、数据读取或构建配置后运行 corepack pnpm lint、corepack pnpm build，确认生成 out/，并执行 git diff --check。（未实测）（出处：AGENTS.md:15-17；package.json:16-18）

## 自动回归

- 运行 corepack pnpm test；构建后运行 corepack pnpm test:export 和 corepack pnpm test:e2e。首次浏览器测试前安装 Chromium：corepack pnpm exec playwright install chromium。完整检查可运行 corepack pnpm check。（未实测）（出处：README.md:26-31,51-53；package.json:21-23；.github/workflows/checks.yml:16-18）

## 本机查看

- 运行 corepack pnpm dev，从终端读取实际地址（默认从 3000 端口开始）；查看受改动影响的四种语言页面、语言切换、移动菜单及 404。首屏主题以完整构建产物验证。（未实测）（出处：README.md:17-21,51-59；AGENTS.md:21-28,40-43）

## 上线后只读核对

- 发布后只读查看受影响的公开语言页面、语言切换和未知路径的 HTTP 404；核对静态资源是否加载及历史 URL 的边缘重定向。（未实测）（出处：AGENTS.md:21-28,40-46；README.md:51-61）
