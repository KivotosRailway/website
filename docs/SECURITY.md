# 安全底线

## 绝对不做

- 不要把 `.next/`、`out/` 或 `node_modules/` 提交到仓库。（出处：AGENTS.md:47）
- KR Studio 只导入可公开的图片。（出处：tools/kr-studio/README.md:5）
- 除公开图片外，项目中还有哪些资料禁止外发？ 敏感内容禁止外发（出处：用户 2027-01-01 确认）

## 先问再做

- 正式部署到 EdgeOne 或 Cloudflare 前，是否每次都需要先征得你的同意？ 你上传 git 就会自动触发部署了（出处：用户 2027-01-01 确认）
- 修改铁路资料或导入图片前，是否要求备份？备份范围是否包括本地原图？ 最好能备份一下（出处：用户 2027-01-01 确认）

## 可以直接做

- 修改 TypeScript、样式、路由、数据读取或构建配置后，运行 `corepack pnpm lint`、`corepack pnpm build`，确认生成 `out/`，并检查 `git diff --check`。（出处：AGENTS.md:17）
- 在本地用 `pnpm run preview` 预览 Cloudflare Worker。（出处：AGENTS.md:46）
