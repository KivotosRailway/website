import { pageMetadata } from "@/lib/seo";
import { notFound } from "next/navigation";
import { getNewsList } from "@/data/news";
import { PageTitleHero } from "@/components/layout/page-title-hero";
import { NewsList } from "@/components/news/news-list";
import { getLocaleMessages, isLocale } from "@/lib/i18n";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return pageMetadata(locale, "/news", { title: getLocaleMessages(locale).common.news });
}

export default async function NewsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const messages = getLocaleMessages(locale);

  return (
    <main className="news-page">
      <div className="news-page-inner">
        <PageTitleHero locale={locale} title={messages.common.news} />
        <NewsList news={await getNewsList(locale)} />
      </div>
    </main>
  );
}
