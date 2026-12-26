import { notFound } from "next/navigation";
import { HttpStatusPage } from "@/components/status/http-status-page";
import { isLocale } from "@/lib/i18n";

export const metadata = { title: "404", robots: { index: false, follow: false } };

export default async function LocalizedNotFound({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return <HttpStatusPage code={404} />;
}
