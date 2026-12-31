import { notFound } from "next/navigation";
import { isLocale } from "@/lib/i18n";
import { pageMetadata } from "@/lib/seo";
import { RailwayLinePage } from "../railway-line-page";
import { hoshino as line } from "@/data/railway";

import { hoshinoLabels } from "@/data/railway/HH/labels";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return pageMetadata(locale, line.href, line.stories[locale]);
}

export default async function LinePage({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return <RailwayLinePage locale={locale} line={line} diagramTitle={hoshinoLabels(locale).diagram} />;
}
