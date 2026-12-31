# KR Studio

项目根目录运行 `pnpm studio`，默认在本机 4173 端口打开，端口被占用时向后查找。指定端口或取消自动打开：`pnpm studio --port 4200 --no-open`。Ctrl+C 停止。

拖入或粘贴 PNG、JPEG、WebP 静态照片（每张上限 32 MiB、4000 万像素）。原图保存在本地 .kr-studio/originals，请另行备份。导入按文件内容查重，生成最长边不超过 2560px 的 WebP 到 public/media/railway/library。即使未被引用，网页版本也会进入下次静态导出。只导入可公开图片。

资料保存到 src/data/railway/media，翻译和署名仅供资料管理。引用统计限铁路配置，不代表全站。选择车站并确认可修改其 photo，不会删除旧图。重新启动官网开发服务或构建以刷新封面及相册缩略图。管理器不会自动提交和发布。
