import Link from "next/link";
import Image from "next/image";
import type { ArticleHeading } from "@/lib/markdown";
import type { NewsItem, NewsSummary } from "@/data/news";
import { getAiTranslationNotice, getFallbackNotice, getLocaleMessages, withLocale, type Locale } from "@/lib/i18n";
import { toDateTimeAttribute } from "@/lib/format";
import { PageTitleHero } from "@/components/layout/page-title-hero";
import { NewsShare } from "@/components/news/news-share";

const readerLabels = {
  "zh-Hans": ["文章目录", "相关阅读"], "zh-Hant": ["文章目錄", "延伸閱讀"],
  en: ["Contents", "Related reading"], jp: ["目次", "関連記事"],
};

export function NewsDetailClient({ item, locale, html, headings, related }: {
  item: NewsItem;
  locale: Locale;
  html: string;
  headings: ArticleHeading[];
  related: NewsSummary[];
}) {
  const [contents, more] = readerLabels[locale];
  const messages = getLocaleMessages(locale);
  const isFallbackOriginal = locale !== "zh-Hans" && item.contentLocale === "zh-Hans";
  const isAiTranslated = locale !== "zh-Hans" && item.contentLocale !== "zh-Hans";
  const notice = isFallbackOriginal ? getFallbackNotice(locale) : isAiTranslated ? getAiTranslationNotice(locale) : null;

  return (
    <main className="news-detail-page">
      <PageTitleHero locale={locale} title={item.title} />
      <div className="news-detail-inner">
        <nav className="side-links article-index" aria-label={contents}>
          <Link href={withLocale("/news", locale)}>← {messages.common.backToNews}</Link>
          {headings.length > 1 && headings.map(({ id, label }) => <a key={id} href={"#" + id}>{label}</a>)}
        </nav>
        <article className="news-detail-card">
          <p className="news-detail-tag">{item.category}</p>
          <time dateTime={toDateTimeAttribute(item.date)}>{item.date}</time>
          {notice && (
            <div
              className="news-detail-ai-banner"
              aria-label={isFallbackOriginal ? messages.common.originalContent : messages.common.aiTranslatedContent}
            >
              {notice}
            </div>
          )}
          <div className="news-detail-cover"><Image src={item.cover} alt="" fill sizes="(max-width: 768px) 100vw, 900px" loading="eager" unoptimized /></div>
          <div className="news-detail-body" dangerouslySetInnerHTML={{ __html: html }} />
          <NewsShare title={item.title} />
        </article>
        <aside className="side-links related-reading">
          <h2>{more}</h2>
          {related.map((post) => (
            <Link key={post.slug} href={withLocale(post.href, locale)} prefetch={false}>{post.title}</Link>
          ))}
          <Link href={withLocale("/railway", locale)}>{messages.header.nav[2]} →</Link>
        </aside>
      </div>
    </main>
  );
}
