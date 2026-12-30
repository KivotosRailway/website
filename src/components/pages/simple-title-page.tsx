import { PageTitleHero } from "@/components/layout/page-title-hero";
import type { Locale } from "@/lib/i18n";

export function SimpleTitlePage({
  locale,
  title,
  image,
  imagePosition,
  description,
  variant,
  children,
}: {
  locale: Locale;
  title: string;
  variant: "railway" | "city" | "join" | "service";
  description?: React.ReactNode;
  image?: string;
  imagePosition?: string;
  children: React.ReactNode;
}) {
  return (
    <main className={`title-page ${variant}-page`}>
      <PageTitleHero locale={locale} title={title} image={image} imagePosition={imagePosition}>{description}</PageTitleHero>
      <div className="guide">{children}</div>
    </main>
  );
}
