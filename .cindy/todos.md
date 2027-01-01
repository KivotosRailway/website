## 网站与开发工具
- [x] 为站内无刷新切页添加正文过渡动画，优化移动端菜单收起行为并补充回归测试。
- [x] 新增 KR Studio 本地启动命令和铁路媒体资源库，支持图片导入、查重与车站关联。
- [x] 统一铁路数据结构，自动注册线路并校验车站、交路与换乘配置。
- [ ] 验证开发服务器端口占用时自动选择可用端口的改动，并完成提交（README.md、package.json、scripts/dev.mjs、tests/unit/dev-port.test.ts）。

## 内容维护
- [ ] 新增新闻引用远程图片后运行 `corepack pnpm cache-images`，提交生成的缓存图片与映射文件。
- [ ] 更新铁路线路和车站资料后运行 `corepack pnpm railway:check`，核对交路与换乘配置。
