"use client";

import { useEffect } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { applyLocale, getInitialLocale } from "@/lib/i18n";
import { useRouteLocale } from "@/components/layout/locale-context";

export function LocaleUrlSync() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const routeLocale = useRouteLocale();

  useEffect(() => {
    const locale = getInitialLocale();
    const isNotFound = document.querySelector('[data-status="404"]') !== null;
    if (isNotFound && routeLocale !== locale) return;
    applyLocale(locale, { preserveUrl: isNotFound });
  }, [pathname, searchParams, routeLocale]);

  return null;
}
