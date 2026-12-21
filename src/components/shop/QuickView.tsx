"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { useShop } from "@/lib/store";
import { categoryLabel, taka } from "@/lib/format";
import { CloseButton, Modal } from "../ui/Modal";
import { QtyStepper } from "../ui/QtyStepper";
import { Badges } from "./Badges";
import { ProductImage } from "./ProductImage";
import { WishButton } from "./WishButton";

export function QuickView() {
  const { quickView: qv, setQuickView, addToCart, byId, openDrawer, setCheckoutOpen } = useShop();
  // always show the freshest copy of the product (stock may have changed)
  const p = qv ? byId.get(qv.id) ?? qv : null;
  const [img, setImg] = useState(0);
  const [qty, setQty] = useState(1);
  const imgRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setImg(0);
    setQty(1);
  }, [qv?.id]);

  const close = () => setQuickView(null);
  const count = Math.max(1, p?.images.length ?? 0);
  const soldOut = !p || p.stock <= 0;
  const max = Math.max(1, Math.min(p?.stock ?? 1, 20));

  return (
    <Modal open={!!qv} onClose={close} labelledBy="qv-title" className="w-full sm:max-w-3xl">
      {p && (
        <div className="card-frame max-h-[92dvh] overflow-y-auto rounded-t-[2rem] sm:rounded-[2rem]">
          <div className="grid sm:grid-cols-2">
            <div className="relative bg-pink-soft p-3 sm:rounded-l-[2rem]">
              <div ref={imgRef} className="relative aspect-square overflow-hidden rounded-[1.5rem]">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div key={img} className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
                    <ProductImage product={p} index={img} />
                  </motion.div>
                </AnimatePresence>
                <Badges p={p} className="absolute left-2 top-2" />
                {count > 1 && (
                  <>
                    <button type="button" aria-label="Previous photo" onClick={() => setImg((i) => (i - 1 + count) % count)} className="absolute left-2 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/85 text-xl shadow">‹</button>
                    <button type="button" aria-label="Next photo" onClick={() => setImg((i) => (i + 1) % count)} className="absolute right-2 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/85 text-xl shadow">›</button>
                  </>
                )}
              </div>
              {count > 1 && (
                <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto" role="group" aria-label="Photos">
                  {p.images.map((_, i) => (
                    <button key={i} type="button" onClick={() => setImg(i)} aria-label={`Photo ${i + 1}`} aria-current={i === img} className={`h-14 w-14 shrink-0 overflow-hidden rounded-xl ring-2 ${i === img ? "ring-rose" : "ring-transparent"}`}>
                      <ProductImage product={p} index={i} />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="flex flex-col gap-3 p-5 sm:p-6">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-script text-xl text-rose">{categoryLabel(p.category)}</p>
                  <h2 id="qv-title" className="text-3xl leading-tight">{p.name}</h2>
                </div>
                <CloseButton onClick={close} />
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-bold">{taka(p.price)}</span>
                {p.old_price && p.old_price > p.price && <span className="text-plum-soft line-through" aria-label={`was ${taka(p.old_price)}`}>{taka(p.old_price)}</span>}
              </div>
              <p className={`text-sm font-semibold ${soldOut ? "text-danger" : p.stock <= 3 ? "text-rose" : "text-plum-soft"}`}>
                {soldOut ? "Sold out — message us to request one" : p.stock <= 3 ? `Only ${p.stock} left in stock` : "In stock, ready to ship"}
              </p>
              <p className="text-sm leading-relaxed">{p.description}</p>
              {p.details && (
                <details className="rounded-2xl bg-cream p-3 text-sm ring-1 ring-pink" open>
                  <summary className="min-h-8 cursor-pointer font-bold">Details</summary>
                  <ul className="mt-2 list-inside list-['✿_'] space-y-1 text-plum-soft">
                    {p.details.split("\n").filter(Boolean).map((l, i) => <li key={i}>{l}</li>)}
                  </ul>
                </details>
              )}
              <div className="mt-auto flex flex-wrap items-center gap-3 pt-2">
                {!soldOut && <QtyStepper value={Math.min(qty, max)} onChange={setQty} max={max} />}
                <WishButton id={p.id} name={p.name} />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button type="button" disabled={soldOut} onClick={() => addToCart(p, Math.min(qty, max), imgRef.current)} className="min-h-12 rounded-full bg-white font-bold ring-2 ring-pink-deep transition hover:bg-pink-soft active:scale-95 disabled:opacity-50">
                  Add to bag
                </button>
                <button
                  type="button"
                  disabled={soldOut}
                  onClick={() => {
                    if (addToCart(p, Math.min(qty, max))) {
                      close();
                      openDrawer("bag");
                      setCheckoutOpen(true);
                    }
                  }}
                  className="btn-primary min-h-12 rounded-full font-bold transition active:scale-95 disabled:opacity-50"
                >
                  Buy now
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </Modal>
  );
}
