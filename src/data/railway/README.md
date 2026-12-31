# 铁路资料维护

主世界图来自 Figma Route Map 节点 14880:1101，版本 2438380503627777868。原图 public/media/railway/network.png，缩略图 public/pages/railway-map.webp。

线路名、运营方、站名和站号以网站当前主世界线路图的可见标注为准，更新时核对中英文。旧新闻不作为现行线路名的依据。图例中的新增线路由 network.ts 注册，各线维护 line.json 和 stations.json。共用站名见 shared/map-stations.json 和既有车站资料。paths 按区段列出站点 ID，支线共用分岔站，环线首尾重复同一 ID，独立区段不得拼接。无编号时省略 number；灰色站点按该线路暂缓开通处理。图中无交路资料时不生成班次。

先找线路目录：[KS 东南主线](KS/) · [HH 星野本线](HH/) · [HM 海兰德本线](HM/) · [UW 地道西线](UW/)。HM、UW 目前只有铁路首页介绍，正文仍是原新闻。

| 要改什么 | 线路目录内的文件 |
| --- | --- |
| 名称、简介、代表色、横幅、图库、原图、相关新闻、暂缓开通 | line.json |
| 站序、站号、站名、车站照片、介绍、换乘和出站提示 | stations.json |
| 普通、快速、区间、跨线直通 | services.json |
| 开通、改造与延伸记录 | history.json |

## 改车站

按线路顺序排列 stations.json，每站一条记录。id 是稳定标识；number 是本站在线路上的完整站号，可省略。改号只改 number；调整站序移动整条记录。出站提示用 access。名称、介绍等译文使用 zh-Hans、zh-Hant、en、jp。photo 使用站内图片路径。

更换线路封面或相册照片后，运行 `corepack pnpm exec tsx scripts/railway-previews.mts` 并一并提交 public/media/railway/preview 下的预览图。

换乘线路用 transfers 数组，例如 [{"line":"XA"},{"line":"MS"}]。出站换乘用 {"line":"BRT","exit":true}，前往其他车站用 {"line":"MS","station":"late-pujiang"}，系统会自动生成反向换乘。站外换乘显示在竖线右侧，站内和站外分别按可见线路编号排序。同一 id 在两条已配置站序的线路中会自动显示互相换乘，不要重复添加。线路颜色来自各线 line.json，其他标志在 [shared/symbols.json](shared/symbols.json) 配置，shape 为 circle 时使用圆形，text 可覆盖图标文字。

只有 id 和站号、没有 name 的站是共用站。星光镇、碎云工业园、南岛中央的站名、照片和公共介绍统一在 [shared/stations.json](shared/stations.json) 修改。每条线仍独立维护站号和换乘。新增共站时把基础资料移入 shared，两线使用同一 id。例：星光镇在 HH 是 HH29，在 KS 是 KS03。

## 暂缓开通和交路

- line.json 的 deferredStations 填车站 ID 数组：允许通过，不办客。deferredSections 填区段数组，如 [{"from":"abydos","to":"izuminohara"}]：双向不通。两侧都无可用轨道的站自动标灰。恢复时删除对应项。
- services.json 一条记录代表一个方向。每段指定 line、from、to、type（local 或 rapid）；stops 填 "all" 自动按站序正向或反向取站，跳站时填含首尾站的有序 ID 数组。示例交路用 example: true。
- 直通只在首段线路目录登记一次。追加 segments，前段 to 必须等于后段 from，接续可变更种别。跨未通区段或起终点暂缓的交路整条隐藏，实际折返单独配置。不支持同线重复经过同一站。

## 验证

运行 corepack pnpm test、corepack pnpm build、corepack pnpm test:export。维护已有线路不必修改页面；通过 network.ts 注册的线路会自动生成详情页和站点地图。
