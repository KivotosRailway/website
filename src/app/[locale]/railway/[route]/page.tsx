import { notFound } from "next/navigation";
import { lines } from "@/lib/railway";
import { isLocale } from "@/lib/i18n";
import { pageMetadata } from "@/lib/seo";
import { RailwayLinePage } from "../railway-line-page";

type Props = { params: Promise<{ locale: string; route: string }> };

export function generateStaticParams() {
  return lines.map(line => ({ route: line.slug }));
}

async function resolveLine({ params }: Props) {
  const { locale, route } = await params;
  if (!isLocale(locale)) notFound();
  const line = lines.find(item => item.slug === route);
  if (!line) notFound();
  return { locale, line };
}

export async function generateMetadata(props: Props) {
  const { locale, line } = await resolveLine(props);
  return pageMetadata(locale, line.href, line.stories[locale]);
}

export default async function LinePage(props: Props) {
  return <RailwayLinePage {...await resolveLine(props)} />;
}
