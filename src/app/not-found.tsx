"use client";

import { useSyncExternalStore } from "react";
import { SiteShell } from "@/components/layout/site-shell";
import { HttpStatusPage } from "@/components/status/http-status-page";
import { getInitialLocale, localeLanguageTags, locales } from "@/lib/i18n";

function subscribe(onChange: () => void) {
  window.addEventListener("kr-locale-change", onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener("kr-locale-change", onChange);
    window.removeEventListener("storage", onChange);
  };
}

export default function NotFound() {
  const selected = useSyncExternalStore(subscribe, getInitialLocale, () => null);
  return (selected ? [selected] : locales).map((locale) => (
    <div key={locale} className={selected ? undefined : "shared-404"} lang={localeLanguageTags[locale]}>
      <SiteShell locale={locale}><HttpStatusPage code={404} /></SiteShell>
    </div>
  ));
}
