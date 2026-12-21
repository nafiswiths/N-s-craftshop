"use client";

/* Featured products crossfading inside the hero cameo: every 4 s, pauses on hover/focus,
   click opens quick view. With reduced motion it does not auto-advance (use the dots). */
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import { taka } from "@/lib/format";
import { useShop } from "@/lib/store";
import { ProductImage } from "../shop/ProductImage";

export function HeroSlideshow() {
  const { products, setQuickView } = useShop();
  const reduce = useReducedMotion();
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);

  const slides = useMemo(() => {
    const visible = (products ?? []).filter((p) => p.stock > 0);
    const featured = visible.filter((p) => p.featured);
    return (featured.length >= 2 ? featured : visible).slice(0, 6);
  }, [products]);

  useEffect(() => {
    if (reduce || paused || slides.length < 2) return;
    const id = window.setInterval(() => setI((n) => (n + 1) % slides.length), 4000);
    return () => window.clearInterval(id);
  }, [reduce, paused, slides.length]);

  if (!products) return <div className="skeleton absolute inset-0" aria-hidden="true" />;
  if (!slides.length) return null;
  const p = slides[i % slides.length];

  return (
    <div
      className="absolute inset-0"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <AnimatePresence initial={false}>
        <motion.button
          key={p.id}
          type="button"
          onClick={() => setQuickView(p)}
          aria-label={`${p.name}, ${taka(p.price)}. Open quick view`}
          className="absolute inset-0 block h-full w-full focus-visible:outline-offset-[-6px]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduce ? 0 : 0.9, ease: "easeInOut" }}
        >
          <ProductImage product={p} className="h-full w-full" />
          <span className="pointer-events-none absolute inset-x-0 bottom-[8%] mx-auto w-fit max-w-[80%] truncate rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-plum shadow-soft sm:text-sm">
            {p.name} · {taka(p.price)}
          </span>
        </motion.button>
      </AnimatePresence>
      {slides.length > 1 && (
        <div className="absolute inset-x-0 top-[3%] flex justify-center" role="group" aria-label="Featured pieces">
          {slides.map((s, n) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setI(n)}
              aria-label={`Show ${s.name}`}
              aria-current={n === i % slides.length}
              className="flex h-11 w-8 items-center justify-center rounded-full"
            >
              <span className={`block h-1.5 rounded-full transition-all ${n === i % slides.length ? "w-4 bg-rose" : "w-1.5 bg-white/90 ring-1 ring-pink-deep/50"}`} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
