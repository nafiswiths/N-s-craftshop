"use client";

import { useEffect, useRef } from "react";
import { useShop } from "@/lib/store";

export function AnnouncementBar() {
  const { settings } = useShop();
  const text = settings.announcement?.trim();
  const ref = useRef<HTMLDivElement>(null);

  // tell the header how tall this bar is, so its dots carry on the same grid
  useEffect(() => {
    const root = document.documentElement.style;
    const el = ref.current;
    if (!el) {
      root.setProperty("--bar-h", "0px");
      return;
    }
    const set = () => root.setProperty("--bar-h", `${el.offsetHeight}px`);
    set();
    const ro = new ResizeObserver(set);
    ro.observe(el);
    return () => ro.disconnect();
  }, [text]);

  if (!text) return null;
  return (
    <div ref={ref} className="polka polka-white relative z-40 text-center text-[13px] font-semibold text-plum">
      <p className="mx-auto max-w-6xl px-4 py-2 leading-snug">
        <span aria-hidden="true">✿ </span>
        {text}
        <span aria-hidden="true"> ✿</span>
      </p>
    </div>
  );
}
