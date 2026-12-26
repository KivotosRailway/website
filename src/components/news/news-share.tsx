"use client";

import { useRouteLocale } from "@/components/layout/locale-context";

import { useEffect, useRef, useState } from "react";
import { getInitialLocale, getLocaleMessages, type Locale } from "@/lib/i18n";

export function NewsShare({ title }: { title: string }) {
  const [copied, setCopied] = useState(false);
  const [failed, setFailed] = useState(false);
  const [locale, setLocale] = useState<Locale>(useRouteLocale());
  const resetTimer = useRef<number | null>(null);
  const messages = getLocaleMessages(locale);

  useEffect(() => {
    const syncLocale = () => setLocale(getInitialLocale());
    syncLocale();
    window.addEventListener("kr-locale-change", syncLocale);
    window.addEventListener("storage", syncLocale);
    return () => {
      window.removeEventListener("kr-locale-change", syncLocale);
      window.removeEventListener("storage", syncLocale);
      if (resetTimer.current !== null) window.clearTimeout(resetTimer.current);
    };
  }, []);

  const getPageUrl = () => window.location.href;

  const fallbackCopy = (text: string) => {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    try {
      return document.execCommand("copy");
    } catch {
      return false;
    } finally {
      textarea.remove();
    }
  };

  const showStatus = (next: "copied" | "failed") => {
    if (resetTimer.current !== null) window.clearTimeout(resetTimer.current);
    setCopied(next === "copied");
    setFailed(next === "failed");
    resetTimer.current = window.setTimeout(() => {
      setCopied(false);
      setFailed(false);
      resetTimer.current = null;
    }, 1600);
  };

  const copyLink = async () => {
    const url = getPageUrl();
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
        showStatus("copied");
        return;
      }
    } catch { /* Fall back to a selection-based copy below. */ }
    showStatus(fallbackCopy(url) ? "copied" : "failed");
  };

  const shareOnX = () => {
    const url = encodeURIComponent(getPageUrl());
    const text = encodeURIComponent(title);
    window.open(`https://twitter.com/intent/tweet?url=${url}&text=${text}`, "_blank", "noopener,noreferrer");
  };

  const shareOnQq = () => {
    const url = encodeURIComponent(getPageUrl());
    const text = encodeURIComponent(title);
    window.open(`https://connect.qq.com/widget/shareqq/index.html?url=${url}&title=${text}`, "_blank", "noopener,noreferrer");
  };

  return (
    <section className="news-share" aria-labelledby="news-share-title">
      <h2 id="news-share-title">{messages.common.share}</h2>
      <div className="news-share-actions">
        <button type="button" className="news-share-button" onClick={copyLink} aria-label={messages.common.copyLink}>
          {failed ? messages.common.copyFailed : copied ? messages.common.copied : messages.common.copyLink}
        </button>
        <button type="button" className="news-share-button news-share-x" onClick={shareOnX} aria-label={messages.common.shareX}>X</button>
        <button type="button" className="news-share-button news-share-qq" onClick={shareOnQq} aria-label={messages.common.shareQq}>QQ</button>
      </div>
    </section>
  );
}
