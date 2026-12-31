import type { Locale } from "@/lib/i18n";

function label(hans: string, hant: string, en: string, jp: string) {
  return { "zh-Hans": hans, "zh-Hant": hant, en, jp };
}

export function hoshinoLabels(locale: Locale) {
  return {
    diagram: label("列车运行图", "列車運行圖", "Train operation diagram", "列車運行図")[locale],
    stops: label("停靠站与换乘", "停靠站與轉乘", "Stops and connections", "停車駅と乗換")[locale],
    note: label("灰色区段与急行列车按原图保留，不计入本页的普通、快速停站。", "灰色區段與急行列車按原圖保留，不計入本頁的普通、快速停站。", "Grey sections and the express service appear on the original diagram only and are not counted as local or rapid stops.", "原図の灰色の区間と急行は普通・快速の停車駅数に含めていません。")[locale],
    grey: label("原图灰色区段", "原圖灰色區段", "Grey sections on the diagram", "原図の灰色区間")[locale],
    call: label("停靠", "停靠", "Stops", "停車")[locale],
    pass: label("通过", "通過", "Passes", "通過")[locale],
    station: label("车站", "車站", "Station", "駅名")[locale],
    photos: label("车站影像", "車站影像", "Station photographs", "駅の写真")[locale],
  };
}
