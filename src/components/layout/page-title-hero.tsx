import type { ReactNode } from "react";
import { getLocaleMessages, type Locale } from "@/lib/i18n";
import { PageBreadcrumb } from "./page-breadcrumb";

export function PageTitleHero({ locale, title, image, imagePosition = "center", children }: {
  locale: Locale;
  title: string;
  image?: string;
  imagePosition?: string;
  children?: ReactNode;
}) {
  const { common } = getLocaleMessages(locale);
  return (
    <div className={image ? "masthead" : "page-heading"}>
      {image && <div className="masthead-media" aria-hidden="true" style={{ backgroundImage: `url("${image}")`, backgroundPosition: imagePosition }} />}
      <div className="masthead-copy">
        <PageBreadcrumb ariaLabel={common.pagePosition} items={[{ label: common.home, href: "/" }, { label: title }]} />
        <h1 id="page-title">{title}</h1>
        {children}
      </div>
    </div>
  );
}
