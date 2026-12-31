import type { Locale } from "@/lib/i18n";

function translate(hans: string, hant: string, en: string, jp: string) {
  return { "zh-Hans": hans, "zh-Hant": hant, en, jp };
}

export function lineLabels(locale: Locale) {
  return {
    sampleNumbers: translate("站号仅为示例", "站號僅為示例", "Illustrative station numbers", "駅番号は表示例です")[locale],
    deferred: translate("暂缓开通", "暫緩開通", "Opening deferred", "開業延期")[locale],
    open: translate("已开通", "已開通", "Open", "開業済み")[locale],
    transfers: translate("换乘线路", "轉乘路線", "Transfers", "乗り換え")[locale],
    stations: translate("车站", "車站", "Stations", "駅一覧")[locale],
    previous: translate("上一组车站", "上一組車站", "Previous stations", "前の駅一覧")[locale],
    next: translate("下一组车站", "下一組車站", "Next stations", "次の駅一覧")[locale],
    services: translate("运行交路", "運行交路", "Train services", "運行系統")[locale],
    example: translate("示意，非实际班次", "示意，非實際班次", "Illustration only, not a timetable", "運行例・実際のダイヤとは異なります")[locale],
    through: translate("直通", "直通", "Through to", "直通")[locale],
    local: translate("普通", "普通", "Local", "普通")[locale],
    rapid: translate("快速", "快速", "Rapid", "快速")[locale],
    diagram: translate("线路图与车站", "路線圖與車站", "Route and stations", "路線図と駅")[locale],
    card: translate("查看线路信息卡", "查看路線資訊卡", "Route card (Chinese)", "路線情報カード（中国語）")[locale],
    history: translate("线路沿革", "路線沿革", "Line history", "路線の歩み")[locale],
    photos: translate("沿线风景", "沿線風景", "Along the line", "沿線の風景")[locale],
    count: translate("站", "站", " stations", "駅")[locale],
    original: translate("阅读线路介绍原文", "閱讀路線介紹原文", "Original line story", "路線紹介記事を読む")[locale],
    report: translate("改造纪实 · 铁道月报", "改造紀實 · 鐵道月報", "Upgrade report", "改修の記録・鉄道月報")[locale],
  };
}
