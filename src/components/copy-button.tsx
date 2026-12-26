"use client";

import { useEffect, useRef, useState } from "react";

async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.readOnly = true;
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    const previous = document.activeElement;
    document.body.appendChild(textarea);
    textarea.select();
    try {
      return document.execCommand("copy");
    } catch {
      return false;
    } finally {
      textarea.remove();
      if (previous instanceof HTMLElement) previous.focus({ preventScroll: true });
    }
  }
}

export function CopyButton({ className, value, label, copied, failed }: {
  className: string;
  value?: string;
  label: string;
  copied: string;
  failed: string;
}) {
  const [status, setStatus] = useState<"copied" | "failed" | null>(null);
  const resetTimer = useRef<number | null>(null);

  useEffect(() => () => {
    if (resetTimer.current !== null) window.clearTimeout(resetTimer.current);
  }, []);

  const copy = async () => {
    const success = await copyText(value ?? window.location.href);
    if (resetTimer.current !== null) window.clearTimeout(resetTimer.current);
    setStatus(success ? "copied" : "failed");
    resetTimer.current = window.setTimeout(() => setStatus(null), 2000);
  };

  return (
    <button type="button" className={className} onClick={copy} aria-live="polite">
      {status === "copied" ? copied : status === "failed" ? failed : label}
    </button>
  );
}
