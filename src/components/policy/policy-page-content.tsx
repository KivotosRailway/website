import Link from "next/link";
import { getAiTranslationNotice, getFallbackNotice, getLocaleMessages, withLocale, type Locale } from "@/lib/i18n";
import { policySlugs, type PolicyDocument } from "@/data/policy";
import { PageTitleHero } from "@/components/layout/page-title-hero";

export function PolicyPageContent({ document, locale }: { document: PolicyDocument; locale: Locale }) {
  const isFallbackOriginal = locale !== "zh-Hans" && document.contentLocale === "zh-Hans";
  const isAiTranslated = locale !== "zh-Hans" && document.contentLocale !== "zh-Hans";
  const notice = isFallbackOriginal ? getFallbackNotice(locale) : isAiTranslated ? getAiTranslationNotice(locale) : null;
  const messages = getLocaleMessages(locale);

  return (
    <main className="title-page policy-page">
      <PageTitleHero locale={locale} title={document.title} />
      <div className="sidebar-layout">
        <nav className="side-links" aria-label={messages.footer.columns[0].title}>
          {policySlugs.map((slug, index) => (
            <Link key={slug} href={withLocale(`/policy/${slug}`, locale)} aria-current={slug === document.slug ? "page" : undefined}>
              {messages.footer.columns[0].links[index]}
            </Link>
          ))}
        </nav>
        <article className="policy-card">
          {notice && (
            <div
              className="news-detail-ai-banner"
              aria-label={isFallbackOriginal ? messages.common.originalContent : messages.common.aiTranslatedContent}
            >
              {notice}
            </div>
          )}
          <div className="policy-body" dangerouslySetInnerHTML={{ __html: document.html }} />
        </article>
      </div>
    </main>
  );
}
