import Link from "next/link";
import { notFound } from "next/navigation";
import { CopyButton } from "@/components/copy-button";
import { SimpleTitlePage } from "@/components/pages/simple-title-page";
import { guides } from "@/data/guides";
import { policySlugs } from "@/data/policy";
import { getLocaleMessages, isLocale, withLocale } from "@/lib/i18n";
import { pageMetadata } from "@/lib/seo";

const reviewGroup = "781202356";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return pageMetadata(locale, "/join-us", {
    title: getLocaleMessages(locale).footer.columns[1].links[2], description: guides[locale].join.description,
  });
}

export default async function JoinUsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const messages = getLocaleMessages(locale);
  const { join, serverTour } = guides[locale];
  return (
    <SimpleTitlePage locale={locale} title={messages.footer.columns[1].links[2]} image="/pages/join-hero.webp">
      <section className="guide-feature" aria-labelledby="join-title">
        <div className="guide-copy">
          <h2 id="join-title">{join.title}</h2>
          <p>{join.description}</p>
          <Link className="guide-link" href={withLocale("/news/mc-intro", locale)}>{serverTour} <span aria-hidden="true">→</span></Link>
        </div>
        <div className="join-group">
          <h3>{join.group}</h3>
          <strong>{reviewGroup}</strong>
          <p>{join.instructions}</p>
          <CopyButton className="join-copy" value={reviewGroup} label={join.copy} copied={messages.common.copied} failed={join.copyFailed} />
        </div>
      </section>
      <section aria-labelledby="join-policies">
        <div className="guide-heading">
          <h2 id="join-policies">{join.policies}</h2>
          <a className="guide-link" href="mailto:connect@kivotos.cc">connect@kivotos.cc <span aria-hidden="true">↗</span></a>
        </div>
        <div className="join-policies">
          {policySlugs.map((slug, index) => (
            <Link key={slug} href={withLocale(`/policy/${slug}`, locale)}>
              {messages.footer.columns[0].links[index]} <span aria-hidden="true">→</span>
            </Link>
          ))}
        </div>
      </section>
    </SimpleTitlePage>
  );
}
