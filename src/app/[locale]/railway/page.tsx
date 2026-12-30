import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SimpleTitlePage } from "@/components/pages/simple-title-page";
import { guides, lineCodes } from "@/data/guides";
import { getLocaleMessages, isLocale, withLocale } from "@/lib/i18n";
import { imageMap } from "@/lib/image-map.generated";
import { pageMetadata } from "@/lib/seo";

const networkMap = imageMap["https://assets.kivotos.cc/image/2025/05/01/681397eba60b8.png"];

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
        <Image src="/pages/railway-map-2025-04-28.webp" alt="" width={880} height={880} unoptimized />
      </a>
      <section aria-labelledby="railway-lines">
        <div className="guide-heading">
          <h2 id="railway-lines">{railway.stories}</h2>
          <Link className="guide-link" href={withLocale("/news", locale)}>{messages.common.news} <span aria-hidden="true">→</span></Link>
        </div>
        <div className="railway-lines">
          {lineCodes.map((code) => (
            <Link key={code} className="railway-line" href={withLocale(`/news/Line-${code}`, locale)} prefetch={false}>
              <span className={`line-symbol line-${code}`}>{code}</span>
              <h3>{railway.lines[code].title} <span aria-hidden="true">→</span></h3>
              <p>{railway.lines[code].description}</p>
            </Link>
          ))}
        </div>
      </section>
    </SimpleTitlePage>
  );
}
