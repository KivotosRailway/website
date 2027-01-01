# KivotosRailway 官网

**一句话定位：** KivotosRailway 的多语言官方网站，集中展示铁路信息、新闻与站点资料。

## 项目目标

为访客提供易查找的线路、车站和运营信息，以及新闻、政策和参与入口；通过静态导出支持稳定部署与多语言访问。

## 主要功能

- 简体中文、繁體中文、English、日本語四种语言的页面与语言切换。
- 铁路线路、车站、换乘、城市、成员与加入页面。
- 新闻、政策与免责声明、友情链接，以及状态与错误页面。
- 主题切换、移动端导航和搜索引擎元信息。

## 技术栈

Next.js 16、React 19、TypeScript、pnpm；Markdown 内容与 JSON 数据；Playwright 浏览器测试；静态导出到 `out/`，由 EdgeOne 或 Cloudflare Workers 部署。

## 目录结构

- `src/app/`：页面与路由；`src/components/`：界面组件。
- `src/data/`：新闻、政策、线路和链接数据；`src/locales/`：界面翻译。
- `src/lib/`：内容读取、语言、铁路模型等逻辑；`public/`：静态资源。
- `tools/kr-studio/`：内容工具；`scripts/`：构建与维护脚本；`tests/`：单元、导出及浏览器测试。

## 运行和测试

使用 Node.js 24.18.0 与 pnpm 11.25.0：

```bash
corepack pnpm install --frozen-lockfile
corepack pnpm dev
corepack pnpm check
```

`dev` 启动本地开发服务，实际端口以终端输出为准。`check` 执行 lint、单元测试、静态构建、导出检查和浏览器测试；首次运行浏览器测试前需执行 `corepack pnpm exec playwright install chromium`。也可单独执行 `corepack pnpm build`，产物位于 `out/`。
