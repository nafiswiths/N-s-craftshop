"use client";

import { useShop } from "@/lib/store";

export function AnnouncementBar() {
  const { settings } = useShop();
  const text = settings.announcement?.trim();
  if (!text) return null;
  return (
    <div className="relative z-40 bg-plum text-center text-[13px] font-semibold text-pink-soft">
      <p className="mx-auto max-w-6xl px-4 py-2 leading-snug">
        <span aria-hidden="true">✿ </span>
        {text}
        <span aria-hidden="true"> ✿</span>
      </p>
    </div>
  );
}
