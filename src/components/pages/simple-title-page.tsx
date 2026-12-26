import { PageLocation } from "@/components/layout/page-location";
import { PageTitleHero } from "@/components/layout/page-title-hero";
import { getLocaleMessages, type Locale } from "@/lib/i18n";

export function SimpleTitlePage({
  locale,
  title,
  image,
  imagePosition,
  children,
}: {
  locale: Locale;
  title: string;
  image: string;
  imagePosition?: string;
  children: React.ReactNode;
}) {
  const messages = getLocaleMessages(locale);

  return (
    <>
      <main className="title-page">
        <PageTitleHero title={title} image={image} imagePosition={imagePosition} />
        <div className="guide">{children}</div>
      </main>
      <PageLocation ariaLabel={messages.common.pagePosition} items={[{ label: messages.common.home, href: "/" }, { label: title }]} />
    </>
  );
}
