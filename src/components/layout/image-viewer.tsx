"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useRouteLocale } from "./locale-context";
import styles from "./image-viewer.module.css";

const labels = {
  "zh-Hans": ["预览图片", "关闭", "原始尺寸", "适应屏幕", "图片加载失败"],
  "zh-Hant": ["預覽圖片", "關閉", "原始尺寸", "適應螢幕", "圖片載入失敗"],
  en: ["Image preview", "Close", "Actual size", "Fit to screen", "Image unavailable"],
  jp: ["画像プレビュー", "閉じる", "原寸大", "画面に合わせる", "画像を読み込めません"],
};

export function ImageViewer() {
  const path = usePathname();
  const [preview, close, expand, fit, error] = labels[useRouteLocale()];
  const viewer = useRef<HTMLDialogElement>(null);
  const [photo, setPhoto] = useState<{ src: string; alt: string }>();
  const [zoom, setZoom] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const dialog = viewer.current!;
    const controller = new AbortController();
    const { signal } = controller;
    const targets = document.querySelectorAll<HTMLAnchorElement | HTMLImageElement>("main a[href], main img");
    for (const target of targets) {
      const link = target instanceof HTMLAnchorElement;
      if (link && (target.hasAttribute("download") || !/\.(avif|gif|jpe?g|png|svg|webp)$/i.test(target.pathname))) continue;
      if (!link && target.closest("a, button, .status-page")) continue;
      const image = link ? target.querySelector("img") : target;
      const alt = image?.alt || target.textContent?.trim() || preview;
      const open = (event: Event) => {
        event.preventDefault();
        setPhoto({ src: link ? target.href : target.src, alt });
        setZoom(false);
        setFailed(false);
        dialog.showModal();
      };
      target.classList.add(styles.trigger);
      target.setAttribute("aria-haspopup", "dialog");
      target.addEventListener("click", open, { signal });
      if (!link) {
        target.tabIndex = 0;
        target.setAttribute("role", "button");
        target.setAttribute("aria-label", alt);
        target.addEventListener("keydown", (event) => {
          if (event.key === "Enter" || event.key === " ") open(event);
        }, { signal });
      }
    }
    return () => {
      controller.abort();
      dialog.close();
    };
  }, [path, preview]);

  return (
    <dialog ref={viewer} className={styles.viewer} aria-label={preview} onClose={() => setPhoto(undefined)}
      onClick={event => { if (event.target === event.currentTarget) viewer.current?.close(); }}>
      <div className={styles.tools}>
        {!failed && <button type="button" onClick={() => setZoom(!zoom)}>{zoom ? fit : expand}</button>}
        <button type="button" aria-label={close} onClick={() => viewer.current?.close()}>×</button>
      </div>
      {failed ? <p role="alert">{error}</p> : photo && (
        <div className={styles.frame} data-zoom={zoom}
          onClick={event => { if (event.target === event.currentTarget) viewer.current?.close(); }}>
          <picture><img src={photo.src} alt={photo.alt} onError={() => setFailed(true)} onClick={() => setZoom(!zoom)} /></picture>
        </div>
      )}
    </dialog>
  );
}
