"use client";

import { useRef } from "react";
import { useShop } from "@/lib/store";
import { taka } from "@/lib/format";
import type { Product } from "@/lib/types";
import { CatEars } from "../art/Cats";
import { BagIcon } from "../ui/Icons";
import { Badges } from "./Badges";
import { ProductImage } from "./ProductImage";
import { WishButton } from "./WishButton";

export function ProductCard({ p }: { p: Product }) {
  const { setQuickView, addToCart } = useShop();
  const imgRef = useRef<HTMLDivElement>(null);
  const soldOut = p.stock <= 0;

  return (
    <article className="group relative pt-5">
      <CatEars className="absolute left-1/2 top-1 z-0 w-28 -translate-x-1/2 translate-y-6 transition-transform duration-300 ease-out group-hover:translate-y-0 group-focus-within:translate-y-0 motion-reduce:hidden" />
      <div className="card-frame relative z-10 flex h-full flex-col overflow-hidden rounded-[1.75rem] transition duration-300 group-hover:-translate-y-1.5 group-hover:shadow-[var(--shadow-lift)] motion-reduce:transform-none">
        <div ref={imgRef} className="polka polka-soft relative aspect-square overflow-hidden rounded-t-[1.6rem]">
          <button
            type="button"
            onClick={() => setQuickView(p)}
            className="block h-full w-full focus-visible:outline-offset-[-4px]"
            aria-label={`Quick view ${p.name}`}
          >
            <ProductImage product={p} bare className={`transition duration-500 group-hover:scale-[1.04] ${soldOut ? "opacity-60 grayscale-[40%]" : ""}`} />
          </button>
          <Badges p={p} className="pointer-events-none absolute left-2 top-2 max-w-[70%]" />
          <WishButton id={p.id} name={p.name} className="absolute right-2 top-2" />
        </div>
        <div className="flex flex-1 flex-col gap-1 p-3 sm:p-4">
          <h3 className="line-clamp-2 font-sans text-sm font-bold not-italic leading-snug sm:text-base">
            <button type="button" onClick={() => setQuickView(p)} className="text-left hover:underline">{p.name}</button>
          </h3>
          <div className="mt-auto flex items-end justify-between gap-2 pt-1">
            <p className="leading-tight">
              <span className="block text-base font-bold sm:text-lg">{taka(p.price)}</span>
              {p.old_price && p.old_price > p.price && (
                <span className="text-xs text-plum-soft line-through" aria-label={`was ${taka(p.old_price)}`}>{taka(p.old_price)}</span>
              )}
            </p>
            <button
              type="button"
              disabled={soldOut}
              onClick={() => addToCart(p, 1, imgRef.current)}
              aria-label={soldOut ? `${p.name} is sold out` : `Add ${p.name} to bag`}
              className="btn-primary inline-flex h-11 min-w-11 items-center justify-center gap-1 rounded-full px-3 text-sm font-bold transition active:scale-95 disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none"
            >
              <BagIcon size={18} />
              <span className="hidden sm:inline">{soldOut ? "Sold out" : "Add"}</span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="pt-5" aria-hidden="true">
      <div className="card-frame overflow-hidden rounded-[1.75rem]">
        <div className="skeleton aspect-square" />
        <div className="space-y-2 p-4">
          <div className="skeleton h-4 w-3/4 rounded-full" />
          <div className="skeleton h-5 w-1/3 rounded-full" />
        </div>
      </div>
    </div>
  );
}
