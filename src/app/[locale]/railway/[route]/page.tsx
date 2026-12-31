import { notFound } from "next/navigation";
import { networkLines } from "@/data/railway";
import { isLocale } from "@/lib/i18n";
import { pageMetadata } from "@/lib/seo";
import { RailwayLinePage } from "../railway-line-page";

type Props = { params: Promise<{ locale: string; route: string }> };

export function generateStaticParams() {
  return networkLines.map(line => ({ route: line.id.toLowerCase() }));
}

async function resolveLine({ params }: Props) {
  const { locale, route } = await params;
  if (!isLocale(locale)) notFound();
  const line = networkLines.find(item => item.id.toLowerCase() === route);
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
