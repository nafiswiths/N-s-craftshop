"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { useShop } from "@/lib/store";
import { HeartIcon } from "../ui/Icons";

export function WishButton({ id, name, className = "" }: { id: string; name: string; className?: string }) {
  const { wishlist, toggleWish } = useShop();
  const on = wishlist.includes(id);
  const [burst, setBurst] = useState(0);
  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={on ? `Remove ${name} from wishlist` : `Save ${name} to wishlist`}
      onClick={(e) => {
        e.stopPropagation();
        if (toggleWish(id)) setBurst((b) => b + 1);
      }}
      className={`relative inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/90 shadow-sm ring-1 ring-pink transition hover:bg-pink-soft ${on ? "text-rose" : "text-plum"} ${className}`}
    >
      <motion.span key={on ? `on${burst}` : "off"} initial={{ scale: on ? 0.4 : 1 }} animate={{ scale: [on ? 0.4 : 1, 1.35, 1] }} transition={{ duration: 0.45, ease: "easeOut" }} className="flex">
        <HeartIcon filled={on} />
      </motion.span>
      <AnimatePresence>
        {burst > 0 && on && (
          <motion.span key={burst} className="pointer-events-none absolute inset-0" initial={{ opacity: 1 }} animate={{ opacity: 0 }} transition={{ duration: 0.7 }} aria-hidden="true">
            {Array.from({ length: 6 }).map((_, i) => {
              const a = (i / 6) * Math.PI * 2;
              return (
                <motion.span
                  key={i}
                  className="absolute left-1/2 top-1/2 h-1.5 w-1.5 rounded-full bg-rose"
                  initial={{ x: -3, y: -3, scale: 1 }}
                  animate={{ x: Math.cos(a) * 22 - 3, y: Math.sin(a) * 22 - 3, scale: 0 }}
                  transition={{ duration: 0.6, ease: "easeOut" }}
                />
              );
            })}
          </motion.span>
        )}
      </AnimatePresence>
    </button>
  );
}
