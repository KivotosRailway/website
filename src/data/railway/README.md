# 铁路资料维护

编辑本目录的 JSON，无需改页面或手工注册。保留 $schema 启用编辑器提示。改完运行 corepack pnpm railway:check。新增文件或照片后重启开发服务。

| 内容 | 示例 |
| --- | --- |
| 名称、编号、颜色、封面、原图和新闻链接 | [lines/HH/line.json](lines/HH/line.json) |
| 站序、站号、开通状态 | [lines/HH/stations.json](lines/HH/stations.json) |
| 全站共用的说明（access） | [stations/sprucehaven.json](stations/sprucehaven.json) |
| 站名、照片、介绍 | [stations/texel.json](stations/texel.json) |
| 运营方 | [operators/hoshino.json](operators/hoshino.json) |
| 特殊换乘 | [transfers/rokko-east.json](transfers/rokko-east.json) |
| 外部交通 | [external/BRT.json](external/BRT.json) |
| 交路、历史、相册（可选） | [services.json](lines/HH/services.json)、[history.json](lines/HH/history.json)、[gallery.json](lines/HH/gallery.json) |

主世界线路图来自 Figma Route Map 节点 14880:1101，版本 2438380503627777868。原图 public/media/railway/network.png，预览 public/pages/railway-map.webp。线路名称、运营方、站名和站号以图中可见标注为准。HM、UW 为历史报道。

## 新增线路

1. 在 lines 下新建目录，复制 [AO](lines/AO/) 的 line.json 和 stations.json。id 和目录名一致，code 是图标文字，slug 用小写字母、数字和连字符。例如 XA 显示 A，网址标识是 xa。operator 引用 operators 中的文件名（不含扩展名）。不要修改既有 slug 和车站 ID，否则会改变网址和锚点。
2. 先查 stations，有现成的站就共用 ID；没有则新建同名 JSON。名称、介绍和出站提示使用 zh-Hans、zh-Hant、en、jp；缺译文会提示并回退到简体中文。photo 填站内原图路径。
3. 在 stations.json 的 stations 中按顺序填 id 和完整 number（没有则省略）。星光镇在 HH 为 HH29，在 KS 为 KS03，都引用 starlight-town。封面填写 coverStation；相册按顺序引用有照片的站点。开发启动和构建时按内容生成缩略图，提交 public/media/railway/preview 下的变化。
4. 按需添加可选文件，构建自动生成四语线路页、车站页和站点地图。

## 站序和开通状态

无 paths 时按 stations 顺序。环线在路径首尾重复起点，stations 只登记一次；支线共用分岔站，独立区段分开写。参考 [IW](lines/IW/stations.json)、[MS](lines/MS/stations.json)、[LR](lines/LR/stations.json)。有 paths 时调整站序要同步修改路径。

车站 status 默认为 open。deferred（暂缓开通）、suspended（暂停运营）、planned（规划中）、closed（已关闭）均不办客，保留站点、允许通过。区段用 sections，指定 from、to 和 status，非 open 时双向不通；没有可用邻接轨道的站自动标灰。恢复时删除对应配置。

## 交路与换乘

每个方向在起始线路 services.json 只登记一次。segments 的前段 to 和后段 from 必须相同，车种 type 为 local 或 rapid。stops 用 all、有序停站 ID 数组（含两端），或用 mode 为 except、stations 为跳过站 ID 数组的对象。跨未通区段或起终点不办客的交路自动隐藏。区段和交路段的起终点必须在同一条路径，有歧义时用 path 指定从 0 开始的序号。环线暂不支持绕行一整圈的交路。

同 ID 自动站内换乘。特殊换乘在 transfers 目录按站建文件，type 用 exit（本站出站）、walk（步行至 to 指定站）、external（外部交通）。lines 指定目标线路，fromLines 限制来源，reverseLines 限制步行反向线路，oneWay 为 true 表示单向。参考 [滨江](transfers/binjiang.json) 和 [新门](transfers/rokko-east.json)。

## 校验与发布前检查

依次运行 corepack pnpm railway:check、corepack pnpm test、corepack pnpm build、corepack pnpm test:export。数据读取和校验在 src/lib/railway；修改 schemas.ts 后运行 corepack pnpm railway:schemas 更新编辑器提示文件。
