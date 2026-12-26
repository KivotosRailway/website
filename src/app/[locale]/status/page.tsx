import { notFound } from "next/navigation";
import { SimpleTitlePage } from "@/components/pages/simple-title-page";
import { getLocaleMessages, isLocale } from "@/lib/i18n";
import { pageMetadata } from "@/lib/seo";
import styles from "./status.module.css";

const copy = {
  "zh-Hans": {
    preview: "设计预览", note: "尚未接入实时监控。以下状态和事件均为示例。",
    overview: "服务运行概览", period: "近 30 天 · 每格代表一天", today: "今天",
    game: "Minecraft 主服务器", web: "官方网站", ok: "运行正常", slow: "响应较慢",
    maintenance: "计划维护", work: "主服务器例行检修", impact: "预计持续 30 分钟，期间玩家暂时无法进入游戏。官网和 Wiki 不受影响。",
    history: "历史事件", incident: "KR Wiki 访问延迟已恢复", detail: "7 天前，部分页面加载缓慢，持续 12 分钟后恢复正常。",
  },
  "zh-Hant": {
    preview: "設計預覽", note: "尚未連接即時監控。以下狀態和事件均為範例。",
    overview: "服務運作概覽", period: "近 30 天 · 每格代表一天", today: "今天",
    game: "Minecraft 主伺服器", web: "官方網站", ok: "運作正常", slow: "回應較慢",
    maintenance: "預定維護", work: "主伺服器例行維護", impact: "預計持續 30 分鐘，期間玩家暫時無法進入遊戲。官網和 Wiki 不受影響。",
    history: "歷史事件", incident: "KR Wiki 存取速度已恢復", detail: "7 天前，部分頁面載入緩慢，持續 12 分鐘後恢復正常。",
  },
  en: {
    preview: "Design preview", note: "Monitoring is not connected. All statuses and events are examples.",
    overview: "Service overview", period: "Last 30 days · One bar per day", today: "Today",
    game: "Minecraft main server", web: "Official website", ok: "Operational", slow: "Slow response",
    maintenance: "Scheduled maintenance", work: "Routine server maintenance", impact: "Players will be unable to join for about 30 minutes. The website and Wiki will remain available.",
    history: "Incident history", incident: "KR Wiki slowdown resolved", detail: "Seven days ago, some pages loaded slowly for 12 minutes before returning to normal.",
  },
  jp: {
    preview: "デザインプレビュー", note: "リアルタイム監視は未接続です。以下の状況や履歴はすべて表示例です。",
    overview: "サービス稼働状況", period: "過去30日間 · 1目盛りは1日", today: "今日",
    game: "Minecraft メインサーバー", web: "公式サイト", ok: "正常稼働", slow: "応答遅延",
    maintenance: "メンテナンス予定", work: "メインサーバーの定期点検", impact: "約30分間、ゲームに参加できません。公式サイトと Wiki は通常どおり利用できます。",
    history: "障害履歴", incident: "KR Wiki の応答遅延は解消しました", detail: "7日前、一部のページで読み込みが遅くなり、12分後に復旧しました。",
  },
};

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return {
    ...pageMetadata(locale, "/status", { title: getLocaleMessages(locale).footer.legal[1], description: copy[locale].note }),
    robots: { index: false },
  };
}

export default async function ServiceStatus({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const labels = copy[locale];
  const examples = [{ name: labels.game }, { name: labels.web }, { name: "KR Wiki", slowDaysAgo: 7 }];
  return (
    <SimpleTitlePage locale={locale} title={getLocaleMessages(locale).footer.legal[1]} image="/pages/railway-hero.webp">
      <div className={styles.board}>
        <aside className={styles.notice}>
          <strong>{labels.preview}</strong>{labels.note}
        </aside>
        <section>
          <div className={styles.heading}>
            <h2>{labels.overview}</h2>
            <div className={styles.legend}><span>{labels.ok}</span><span>{labels.slow}</span></div>
          </div>
          {examples.map(({ name, slowDaysAgo }) => (
            <div className={styles.service} key={name}>
              <h3>{name}</h3>
              <div className={styles.track} role="img" aria-label={slowDaysAgo ? labels.detail : labels.period + ": " + labels.ok}>
                {Array.from({ length: 30 }, (_, day) => (
                  <span key={day} className={29 - day === slowDaysAgo ? styles.slow : undefined} />
                ))}
              </div>
              <strong>{labels.ok}</strong>
            </div>
          ))}
          <div className={styles.axis}><span>{labels.period}</span><span>{labels.today}</span></div>
        </section>
        <div className={styles.events}>
          {[[labels.maintenance, labels.work, labels.impact], [labels.history, labels.incident, labels.detail]].map(([title, summary, detail]) => (
            <section key={title}>
              <h2>{title}</h2>
              <details>
                <summary>{summary}</summary>
                <p>{detail}</p>
              </details>
            </section>
          ))}
        </div>
      </div>
    </SimpleTitlePage>
  );
}
