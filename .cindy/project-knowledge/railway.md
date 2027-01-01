# 铁路模块

- 数据源与编辑规则见 `src/data/railway/README.md`；`lines/`、`stations/`、`operators/`、`transfers/`、`external/` 为可维护 JSON，HM/UW 是历史报道。车站 ID 可跨线复用；既有 slug 和 ID 关联网址与锚点。
- `src/lib/railway/loader.ts` 扫描数据，`schemas.ts` 校验结构，`topology.ts` 处理路径、站号与开通状态，`services.ts` 解析交路，`connections.ts` 汇总换乘；`index.ts` 组合线路与站点查询供页面使用。
- `src/app/[locale]/railway/` 提供目录、线路 `[route]` 和车站 `stations/[id]` 静态页；页面展示逻辑与数据校验分离。新增数据无需手工注册页面。
- 修改 JSON 后运行 `corepack pnpm railway:check`；修改 `schemas.ts` 后运行 `corepack pnpm railway:schemas` 更新 JSON Schema。新增照片或文件需重启开发服务；构建生成的 `public/media/railway/preview` 缩略图要随内容提交。
