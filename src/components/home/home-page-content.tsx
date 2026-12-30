import Link from "next/link";
import Image from "next/image";
import type { NewsSummary } from "@/data/news";
import { guides, greenBridgePhoto } from "@/data/guides";
import { toDateTimeAttribute } from "@/lib/format";
import { withLocale, getLocaleMessages, type Locale } from "@/lib/i18n";

function ShortcutIcon({ path }: { path: string }) {
  return (
    <svg aria-hidden="true" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round">
      <path d={path} />
    </svg>
  );
}

export function HomePageContent({ news, locale }: { news: NewsSummary[]; locale: Locale }) {
  const { home, header, footer } = getLocaleMessages(locale);
  const { railway, city } = guides[locale];
  const features = [
    { href: "/railway", title: header.nav[2], caption: railway.stories, image: "/pages/railway-hero.webp" },
    { href: "/city", title: header.nav[3], caption: city.title, image: greenBridgePhoto },
  ];

  return (
    <main className="home-page">
      <section className="masthead home-hero" aria-labelledby="hero-title">
        <div className="masthead-media"><Image src="/home/collage-5.webp" alt="" fill preload unoptimized /></div>
        <div className="masthead-copy">
          <h1 id="hero-title">{home.title[0]} <span>{home.title[1]}</span></h1>
          <p>{home.subtitle}</p>
        </div>
      </section>
      <div className="home-shortcuts">
        <Link href={withLocale("/railway", locale) + "#network-map"}>
          <ShortcutIcon path="M3 5L9 3L15 6L21 4V19L15 21L9 18L3 20ZM9 3V18M15 6V21" />
          {railway.title}<span aria-hidden="true">→</span>
        </Link>
        <Link href={withLocale("/join-us", locale)}>
          <ShortcutIcon path="M2 6H22V10Q18 12 22 14V19H2V14Q6 12 2 10ZM15 6V9M15 11V14M15 16V19" />
          {footer.columns[1].links[2]}<span aria-hidden="true">→</span>
        </Link>
        <a href="https://wiki.kivotosrailway.com">
          <ShortcutIcon path="M3 4Q7 3 12 6Q17 3 21 4V19Q17 18 12 21Q7 18 3 19ZM12 6V21" />
          {footer.legal[0]}<span aria-hidden="true">↗</span>
        </a>
      </div>
      <section className="home-news" id="latest" aria-labelledby="latest-news-title">
        <div className="news-header">
          <h2 id="latest-news-title">{home.latest}</h2>
          <Link className="guide-link" href={withLocale("/news", locale)}>{home.more} →</Link>
        </div>
        <div>
          {news.map((post) => (
            <Link key={post.id} href={withLocale(post.href, locale)} className="news-row" prefetch={false}>
              <time dateTime={toDateTimeAttribute(post.date)}>{post.date.split(" ")[0]}</time>
              <span>{post.title}</span><span aria-hidden="true">›</span>
            </Link>
          ))}
        </div>
      </section>
      <div className="home-features">
        {features.map((feature) => (
          <Link href={withLocale(feature.href, locale)} key={feature.href}>
            <Image src={feature.image} width={600} height={240} alt="" unoptimized />
            <h2 className="section-heading">{feature.title}<span aria-hidden="true">→</span></h2>
            <p>{feature.caption}</p>
          </Link>
        ))}
      </div>
    </main>
  );
}
