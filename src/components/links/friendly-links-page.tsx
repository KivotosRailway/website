import Link from "next/link";
import links from "@/data/links.json";
import { PageTitleHero } from "@/components/layout/page-title-hero";
import { getLocaleMessages, withLocale, type Locale } from "@/lib/i18n";

type LocalizedText = Partial<Record<Locale, string>>;
type LinkEntry = {
  name: string;
  description: string;
  logo: string;
  url?: string;
  archived?: boolean;
  i18n?: { name?: LocalizedText; description?: LocalizedText };
};
type LinkSection = { id: string; title: Record<Locale, string>; links: LinkEntry[] };

const linkSections = links.sections as LinkSection[];

function localized(value: string, translations: LocalizedText | undefined, locale: Locale) {
  return translations?.[locale] ?? value;
}

function FriendlyLinkCard({ link, locale, visitLabel, archivedLabel }: { link: LinkEntry; locale: Locale; visitLabel: string; archivedLabel: string }) {
  const name = localized(link.name, link.i18n?.name, locale);
  const description = localized(link.description, link.i18n?.description, locale);
  const content = (
    <>
      <span className="friendly-link-card-content">
        <span className="friendly-link-card-heading">
          <span className="friendly-link-card-logo">
            {/* eslint-disable-next-line @next/next/no-img-element -- Static export has no Image Optimization API. */}
            <img src={link.logo} alt="" width={66} height={66} />
          </span>
          <span>{name}</span>
        </span>
        <span className="friendly-link-card-description">{description}</span>
      </span>
      {link.archived && <span className="friendly-link-card-archive">{archivedLabel}</span>}
    </>
  );

  return link.url ? (
    <a className="friendly-link-card" href={link.url} target="_blank" rel="noreferrer" aria-label={`${visitLabel} ${name}`}>
      {content}
    </a>
  ) : <article className="friendly-link-card">{content}</article>;
}

export function FriendlyLinksPage({ locale }: { locale: Locale }) {
  const messages = getLocaleMessages(locale);

  return (
    <main className="title-page friendly-links-page">
      <PageTitleHero locale={locale} title={messages.footer.legal[2]} />
      <div className="sidebar-layout">
        <nav className="side-links">
          <a href="https://wiki.kivotosrailway.com">{messages.footer.legal[0]} ↗</a>
          <Link href={withLocale("/status", locale)}>{messages.footer.legal[1]}</Link>
          <span aria-current="page">{messages.footer.legal[2]}</span>
        </nav>
        <div className="friendly-links-content">
          {linkSections.map((section) => (
            <section className="friendly-links-section" key={section.id} aria-labelledby={`friendly-links-${section.id}`}>
              <h2 id={`friendly-links-${section.id}`}>{section.title[locale]}</h2>
              <div className="friendly-links-grid">
                {section.links.map((link, index) => <FriendlyLinkCard key={`${section.id}-${link.name}-${index}`} link={link} locale={locale} visitLabel={messages.common.visit} archivedLabel={messages.common.archived} />)}
              </div>
            </section>
          ))}
        </div>
      </div>
    </main>
  );
}
