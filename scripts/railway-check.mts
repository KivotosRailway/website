import { statSync } from "node:fs";
import path from "node:path";
import { getStation, lines, networkMap, operators, stationIds, warnings } from "../src/lib/railway/index";

function asset(url: string, owner: string) {
  if (!url.startsWith("/") || url.includes("..") || url.includes("\\") || !statSync(path.join("public", url), { throwIfNoEntry: false })?.isFile()) {
    throw new Error(owner + " 缺少本地图片：" + url);
  }
}
asset(networkMap, "线路图");
asset("/pages/railway-map.webp", "线路图预览");
asset("/pages/railway-hero.webp", "默认横幅");
for (const { logo, id } of operators) if (logo) asset(logo, id);
for (const id of stationIds) {
  const { photo } = getStation(id);
  if (photo) asset(photo, id);
}
for (const line of lines) if (line.routeCard !== networkMap) asset(line.routeCard, line.id);
for (const warning of warnings) console.warn(warning);
console.log("铁路数据校验通过：" + lines.length + " 条线路，" + stationIds.length + " 座车站，" + warnings.size + " 条提醒");
