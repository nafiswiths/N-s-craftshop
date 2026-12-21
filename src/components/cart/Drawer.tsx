"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useShop } from "@/lib/store";
import { taka } from "@/lib/format";
import { SleepingCat } from "../art/Cats";
import { ProductImage } from "../shop/ProductImage";
import { TrashIcon } from "../ui/Icons";
import { CloseButton, Modal } from "../ui/Modal";
import { QtyStepper } from "../ui/QtyStepper";

export function Drawer() {
  const s = useShop();
  const tab = s.drawer ?? "bag";
  const wished = s.wishlist.map((id) => s.byId.get(id)).filter(Boolean) as NonNullable<ReturnType<typeof s.byId.get>>[];
  const free = s.settings.delivery.free_above;

  return (
    <Modal open={!!s.drawer} onClose={s.closeDrawer} variant="right" label={tab === "bag" ? "Your bag" : "Your wishlist"} className="flex h-full w-[min(100vw,26rem)]">
      <div className="flex h-full w-full flex-col bg-cream shadow-[var(--shadow-lift)]">
        <div className="lace-bg flex items-center justify-between gap-2 px-4 pb-3 pt-4">
          <div role="tablist" aria-label="Bag and wishlist" className="flex rounded-full bg-white p-1 ring-1 ring-pink">
            {(["bag", "wishlist"] as const).map((t) => (
              <button
                key={t}
                type="button"
                role="tab"
                aria-selected={tab === t}
                onClick={() => s.openDrawer(t)}
                className={`relative min-h-10 rounded-full px-4 text-sm font-bold ${tab === t ? "" : "text-plum-soft"}`}
              >
                {tab === t && <motion.span layoutId="drawer-tab" className="absolute inset-0 rounded-full bg-pink" />}
                <span className="relative">{t === "bag" ? `Bag (${s.cartCount})` : `Wishlist (${wished.length})`}</span>
              </button>
            ))}
          </div>
          <CloseButton onClick={s.closeDrawer} />
        </div>
        <div className="pearl-trim" aria-hidden="true" />

        <div role="tabpanel" className="flex-1 overflow-y-auto px-4 py-3">
          {tab === "bag" ? (
            s.cart.length === 0 ? (
              <Empty title="Your bag is empty" text="The cat looked everywhere, but there's nothing here yet." action="Browse the shop" onAction={s.closeDrawer} />
            ) : (
              <ul className="space-y-3">
                <AnimatePresence initial={false}>
                  {s.cart.map((l) => {
                    const p = s.byId.get(l.id);
                    if (!p) return null;
                    return (
                      <motion.li key={l.id} layout initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30, height: 0 }} className="card-frame flex gap-3 rounded-3xl p-2.5">
                        <button type="button" onClick={() => s.setQuickView(p)} className="h-20 w-20 shrink-0 overflow-hidden rounded-2xl" aria-label={`View ${p.name}`}>
                          <ProductImage product={p} />
                        </button>
                        <div className="flex min-w-0 flex-1 flex-col">
                          <div className="flex items-start justify-between gap-1">
                            <p className="line-clamp-2 text-sm font-bold">{p.name}</p>
                            <button type="button" onClick={() => s.removeFromCart(p.id)} aria-label={`Remove ${p.name}`} className="-mr-1 -mt-1 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-plum-soft hover:bg-pink-soft hover:text-danger">
                              <TrashIcon />
                            </button>
                          </div>
                          <div className="mt-auto flex items-center justify-between gap-2">
                            <QtyStepper size="sm" value={l.qty} max={Math.min(p.stock, 20)} onChange={(n) => s.setQty(p.id, n)} label={`Quantity of ${p.name}`} />
                            <span className="font-bold">{taka(p.price * l.qty)}</span>
                          </div>
                        </div>
                      </motion.li>
                    );
                  })}
                </AnimatePresence>
              </ul>
            )
          ) : wished.length === 0 ? (
            <Empty title="No favourites yet" text="Tap the little heart on anything you love and it will wait for you here." action="Find something cute" onAction={s.closeDrawer} />
          ) : (
            <ul className="space-y-3">
              {wished.map((p) => (
                <li key={p.id} className="card-frame flex items-center gap-3 rounded-3xl p-2.5">
                  <button type="button" onClick={() => s.setQuickView(p)} className="h-16 w-16 shrink-0 overflow-hidden rounded-2xl" aria-label={`View ${p.name}`}>
                    <ProductImage product={p} />
                  </button>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold">{p.name}</p>
                    <p className="text-sm">{taka(p.price)}</p>
                  </div>
                  <button type="button" disabled={p.stock <= 0} onClick={() => s.addToCart(p, 1)} className="btn-primary min-h-11 rounded-full px-3 text-sm font-bold disabled:opacity-50">
                    {p.stock <= 0 ? "Sold out" : "Add"}
                  </button>
                  <button type="button" onClick={() => s.toggleWish(p.id)} aria-label={`Remove ${p.name} from wishlist`} className="inline-flex h-11 w-11 items-center justify-center rounded-full text-plum-soft hover:text-danger">
                    <TrashIcon />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {tab === "bag" && s.cart.length > 0 && (
          <div className="safe-bottom border-t border-gold/30 bg-white/80 p-4">
            {free > 0 && (
              <p className="mb-2 text-center text-xs font-semibold text-plum-soft">
                {s.subtotal >= free ? "Yay! You get free delivery 🎀" : `Add ${taka(free - s.subtotal)} more for free delivery`}
              </p>
            )}
            <div className="flex items-center justify-between text-lg font-bold">
              <span>Subtotal</span>
              <span>{taka(s.subtotal)}</span>
            </div>
            <p className="mb-3 text-xs text-plum-soft">Delivery is added at checkout. Cash on delivery.</p>
            <button type="button" onClick={() => s.startCheckout()} className="btn-primary min-h-12 w-full rounded-full text-base font-bold active:scale-[.98]">
              Checkout
            </button>
          </div>
        )}
      </div>
    </Modal>
  );
}

function Empty({ title, text, action, onAction }: { title: string; text: string; action: string; onAction: () => void }) {
  return (
    <div className="flex flex-col items-center gap-2 py-10 text-center">
      <div className="polka polka-soft flex h-52 w-52 items-center justify-center rounded-full ring-1 ring-pink">
        <SleepingCat size={170} />
      </div>
      <p className="font-display text-2xl italic">{title}</p>
      <p className="max-w-[16rem] text-sm text-plum-soft">{text}</p>
      <a href="/#shop" onClick={onAction} className="btn-primary mt-2 inline-flex min-h-11 items-center rounded-full px-5 font-bold">{action}</a>
    </div>
  );
}
