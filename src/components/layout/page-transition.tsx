"use client";

import { usePathname } from "next/navigation";
import { useLayoutEffect, useRef } from "react";

export function PageTransition() {
  const pathname = usePathname();
  const previous = useRef(pathname);

  useLayoutEffect(() => {
    if (previous.current === pathname) return;
    previous.current = pathname;
    if (window.location.hash || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const animation = document.querySelector("main")?.animate?.(
      [{ opacity: 0.55, translate: "0 6px" }, { opacity: 1, translate: "0 0" }],
      { id: "page-enter", duration: 230, easing: "cubic-bezier(.22, 1, .36, 1)" },
    );
    return () => animation?.cancel();
  }, [pathname]);

  return null;
}
