"use client";

import { useShop } from "@/lib/store";

/** Top strip: white polka on pink, with the admin-set text on a white pill so it stays readable. */
export function AnnouncementBar() {
  const { settings } = useShop();
  const text = settings.announcement?.trim();
  if (!text) return null;
  return (
    <div className="announce-dots relative z-40 px-3 py-1.5 text-center">
      <p className="mx-auto inline-block max-w-full rounded-full bg-white/85 px-3 py-0.5 text-xs font-bold leading-snug text-[#4a2140]">
        {text}
      </p>
    </div>
  );
}
