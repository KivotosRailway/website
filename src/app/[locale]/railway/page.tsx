import { Badge } from "./signage";
import { networkMap, railwayArticles, railwayDirectory } from "@/data/railway";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SimpleTitlePage } from "@/components/pages/simple-title-page";
import { guides } from "@/data/guides";
import { getLocaleMessages, isLocale, withLocale } from "@/lib/i18n";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return pageMetadata(locale, "/railway", {
    title: getLocaleMessages(locale).header.nav[2], description: guides[locale].railway.description,
  });
}

export default async function RailwayPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const messages = getLocaleMessages(locale);
  const railway = guides[locale].railway;
  return (
    <SimpleTitlePage variant="railway" locale={locale} title={messages.header.nav[2]} image="/pages/railway-hero.webp" imagePosition="center 50%">
      <a id="network-map" className="guide-feature railway-map" href={networkMap} target="_blank" rel="noreferrer" aria-label={railway.openMap}>
        <div className="guide-copy">
          <h2>{railway.title}</h2>
          <p>{railway.description}</p>
          <span className="guide-link">{railway.openMap} <span aria-hidden="true">↗</span></span>
        </div>
        <Image src="/pages/railway-map.webp" alt={railway.title} width={1500} height={1000} unoptimized />
      </a>
      <section aria-labelledby="railway-lines">
        <div className="guide-heading">
          <h2 id="railway-lines">{railway.stories}</h2>
          <Link className="guide-link" href={withLocale("/news", locale)}>{messages.common.news} <span aria-hidden="true">→</span></Link>
        </div>
        <div className="railway-lines">
          {railwayDirectory.map(({ id: code, href, stories }) => (
            <Link key={code} className="railway-line" href={withLocale(href, locale)} prefetch={false}>
              <Badge code={code} size={40} />
              <h3>{stories[locale].title} <span aria-hidden="true">→</span></h3>
              <p>{stories[locale].description}</p>
            </Link>
          ))}
        </div>
      </section>
      <section aria-labelledby="railway-articles">
        <div className="guide-heading"><h2 id="railway-articles">{railway.articles}</h2></div>
        {railwayArticles.map(({ id, href, stories }) => (
          <p key={id}><Link className="guide-link" href={withLocale(href, locale)}>{stories[locale].title} →</Link></p>
        ))}
      </section>
    </SimpleTitlePage>
  );
}
