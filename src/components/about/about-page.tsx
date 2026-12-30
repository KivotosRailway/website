import Link from "next/link";
import { PageTitleHero } from "@/components/layout/page-title-hero";
import { guides } from "@/data/guides";
import { getLocaleMessages, withLocale, type Locale } from "@/lib/i18n";

const introduction: Record<Locale, string> = {
  "zh-Hans": "铁道、建筑与生存，一个以开心为主的小服务器。",
  "zh-Hant": "鐵道、建築與生存，一個以開心為主的小伺服器。",
  en: "Railways, building and survival — a small server built for joy.",
  jp: "鉄道・建築・サバイバルを楽しむ小さなサーバーです。",
};

export function AboutPage({ locale }: { locale: Locale }) {
  const messages = getLocaleMessages(locale);
  const title = messages.footer.columns[1].links[0];
  const copy = introduction[locale];

  const [legal, team, contact] = messages.footer.columns;
  return (
    <main className="title-page about-page">
      <PageTitleHero locale={locale} title={team.title} image="/pages/about-hero.webp" imagePosition="center 52%" />
      <div className="about-introduction">
        <section>
          <h2>{title}</h2>
          <p>{copy}</p>
          <p>{messages.home.subtitle}</p>
          <Link className="guide-link" href={withLocale("/members", locale)}>{team.links[1]} →</Link>
        </section>
        <section>
          <h2>{team.links[2]}</h2>
          <p>{guides[locale].join.description}</p>
          <Link className="guide-link" href={withLocale("/join-us", locale)}>{guides[locale].join.group} →</Link>
        </section>
      </div>
      <div className="about-links">
        <a href="mailto:connect@kivotos.cc">{contact.title} <span>connect@kivotos.cc ↗</span></a>
        <Link href={withLocale("/policy/user-agreement", locale)}>{legal.title} <span>→</span></Link>
      </div>
    </main>
  );
}
