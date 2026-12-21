"use client";

import { LayoutGroup, motion } from "framer-motion";
import { useMemo, useState } from "react";
import { useShop } from "@/lib/store";
import { categoryLabel, sortCategories } from "@/lib/format";
import type { Product } from "@/lib/types";
import { Yarn } from "../mochi/MochiArt";
import { MochiCat } from "../mochi/MochiCat";
import { GoldDivider } from "../art/Ornaments";
import { FadeUp } from "../fx/FadeUp";
import { ProductCard, ProductCardSkeleton } from "./ProductCard";

const SORTS = {
  featured: { label: "Featured", fn: (a: Product, b: Product) => Number(b.featured) - Number(a.featured) || a.sort - b.sort },
  newest: { label: "Newest", fn: (a: Product, b: Product) => b.created_at.localeCompare(a.created_at) },
  "price-asc": { label: "Price: low → high", fn: (a: Product, b: Product) => a.price - b.price },
  "price-desc": { label: "Price: high → low", fn: (a: Product, b: Product) => b.price - a.price },
  best: { label: "Best selling", fn: (a: Product, b: Product) => b.sold - a.sold },
} as const;
type SortKey = keyof typeof SORTS;

export function Shop() {
  const { products, productsError, reloadProducts } = useShop();
  const [cat, setCat] = useState("all");
  const [sort, setSort] = useState<SortKey>("featured");

  const cats = useMemo(() => sortCategories((products ?? []).map((p) => p.category)), [products]);
  const list = useMemo(() => {
    const l = (products ?? []).filter((p) => cat === "all" || p.category === cat);
    // keep sold-out items at the end
    return [...l].sort((a, b) => Number(a.stock <= 0) - Number(b.stock <= 0) || SORTS[sort].fn(a, b));
  }, [products, cat, sort]);

  return (
    <section id="shop" aria-labelledby="shop-title" className="relative z-10 mx-auto max-w-6xl scroll-mt-24 px-3 py-14 sm:px-5">
      <FadeUp className="text-center">
        <div className="flex justify-center">
          <MochiCat pose="peek" size={84} className="-mb-1" label="Mochi the cat, peeking at the collection" />
        </div>
        <p className="font-script text-3xl text-rose">little handmade things</p>
        <h2 id="shop-title" className="text-4xl sm:text-5xl">The Collection</h2>
        <GoldDivider className="mt-3" />
      </FadeUp>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <LayoutGroup>
          <div role="radiogroup" aria-label="Category" className="no-scrollbar -mx-3 flex gap-2 overflow-x-auto px-3 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
            {["all", ...cats].map((c) => {
              const on = cat === c;
              return (
                <button
                  key={c}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => setCat(c)}
                  className={`relative min-h-11 shrink-0 rounded-full px-4 text-sm font-bold ring-1 transition ${on ? "text-plum ring-pink-deep" : "bg-white/80 ring-pink hover:bg-pink-soft"}`}
                >
                  {on && <motion.span layoutId="chip" className="absolute inset-0 rounded-full bg-pink" transition={{ type: "spring", stiffness: 400, damping: 32 }} />}
                  <span className="relative">{c === "all" ? "All" : categoryLabel(c)}</span>
                </button>
              );
            })}
          </div>
        </LayoutGroup>
        <label className="flex items-center gap-2 self-end text-sm font-semibold sm:self-auto">
          <span>Sort by</span>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as SortKey)}
            className="min-h-11 rounded-full bg-white px-4 pr-8 text-sm font-semibold ring-1 ring-pink focus:outline-none focus:ring-2 focus:ring-rose"
          >
            {Object.entries(SORTS).map(([k, v]) => (
              <option key={k} value={k}>{v.label}</option>
            ))}
          </select>
        </label>
      </div>

      {productsError ? (
        <div className="mt-10 flex flex-col items-center gap-3 text-center">
          <YarnArt />
          <p className="font-semibold">{productsError}</p>
          <button type="button" onClick={reloadProducts} className="btn-primary min-h-11 rounded-full px-6 font-bold">Try again</button>
        </div>
      ) : !products ? (
        <div className="mt-4 grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4" aria-busy="true" aria-label="Loading products">
          {Array.from({ length: 8 }).map((_, i) => <ProductCardSkeleton key={i} />)}
        </div>
      ) : list.length === 0 ? (
        <div className="mt-10 flex flex-col items-center gap-2 text-center">
          <YarnArt />
          <p className="font-display text-2xl italic">Nothing here yet…</p>
          <p className="text-sm text-plum-soft">New pieces are on the way. Check back soon!</p>
        </div>
      ) : (
        <ul className="mt-4 grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
          {list.map((p, i) => (
            <FadeUp key={p.id} as="li" delay={Math.min(i, 8) * 0.04}>
              <ProductCard p={p} />
            </FadeUp>
          ))}
        </ul>
      )}
    </section>
  );
}

/** Non-cat empty-state picture: a pink yarn ball with sparkles. */
function YarnArt() {
  return (
    <svg viewBox="0 0 60 50" width={150} height={125} aria-hidden="true" overflow="visible">
      <Yarn x={30} y={26} r={16} />
    </svg>
  );
}
