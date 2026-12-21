"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { useShop } from "@/lib/store";
import { friendlyError, normalizePhone, taka } from "@/lib/format";
import type { CustomerInput, Zone } from "@/lib/types";
import { CatLogo } from "../art/Cats";
import { Bow, Sparkle } from "../art/Ornaments";
import { ProductImage } from "../shop/ProductImage";
import { Field } from "../ui/Field";
import { CheckIcon, CopyIcon } from "../ui/Icons";
import { CloseButton, Modal } from "../ui/Modal";
import { useToast } from "../ui/Toast";

type Errors = Partial<Record<keyof CustomerInput, string>>;

export function Checkout() {
  const s = useShop();
  const toast = useToast();
  const [f, setF] = useState<CustomerInput>({ name: "", phone: "", address: "", area: "", note: "", zone: "inside" });
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState("");
  const [done, setDone] = useState<{ code: string; total: number; phone: string } | null>(null);
  const [copied, setCopied] = useState(false);

  // prefill the name from the Google account (still editable)
  useEffect(() => {
    if (s.checkoutOpen && s.customer) setF((x) => (x.name ? x : { ...x, name: s.customer!.name }));
  }, [s.checkoutOpen, s.customer]);

  const d = s.settings.delivery;
  const freeDelivery = d.free_above > 0 && s.subtotal >= d.free_above;
  const delivery = freeDelivery ? 0 : f.zone === "inside" ? d.inside : d.outside;
  const total = s.subtotal + delivery;

  const set = <K extends keyof CustomerInput>(k: K, v: CustomerInput[K]) => {
    setF((x) => ({ ...x, [k]: v }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }));
  };

  const validate = (): Errors => {
    const e: Errors = {};
    if (f.name.trim().length < 2) e.name = "Please tell us your name.";
    if (!normalizePhone(f.phone)) e.phone = "Use a Bangladeshi mobile number like 01712345678 or +8801712345678.";
    if (f.address.trim().length < 8) e.address = "Please write your full address (house, road, area).";
    if (f.note.length > 500) e.note = "Max 500 characters.";
    return e;
  };

  const submit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    setFormError("");
    if (!s.customer) {
      s.setCheckoutOpen(false);
      s.startCheckout();
      return;
    }
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) {
      const first = Object.keys(e)[0];
      document.querySelector<HTMLElement>(`[data-field="${first}"] input, [data-field="${first}"] textarea`)?.focus();
      return;
    }
    setBusy(true);
    try {
      const res = await api.placeOrder({ ...f, phone: normalizePhone(f.phone)! }, s.cart);
      setDone({ ...res, phone: normalizePhone(f.phone)! });
      try {
        sessionStorage.setItem("nsp_last_order", JSON.stringify({ code: res.code, phone: normalizePhone(f.phone) }));
      } catch {}
      s.clearCart();
      s.closeDrawer();
      s.reloadProducts();
    } catch (err) {
      const msg = friendlyError(err);
      setFormError(msg);
      toast(msg, "error");
      s.reloadProducts();
    } finally {
      setBusy(false);
    }
  };

  const close = () => {
    s.setCheckoutOpen(false);
    if (done) {
      setDone(null);
      setF((x) => ({ ...x, note: "" }));
    }
  };

  const copy = async () => {
    if (!done) return;
    try {
      await navigator.clipboard.writeText(done.code);
    } catch {
      const t = document.createElement("textarea");
      t.value = done.code;
      document.body.appendChild(t);
      t.select();
      document.execCommand("copy");
      t.remove();
    }
    setCopied(true);
    toast("Order code copied");
    window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Modal open={s.checkoutOpen} onClose={close} labelledBy="co-title" className="w-full sm:max-w-2xl">
      <div className="card-frame max-h-[94dvh] overflow-y-auto rounded-t-[2rem] sm:rounded-[2rem]">
        <AnimatePresence mode="wait" initial={false}>
          {done ? (
            <motion.div key="ok" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="relative overflow-hidden p-6 text-center sm:p-10">
              <div className="absolute right-3 top-3"><CloseButton onClick={close} /></div>
              <div className="relative mx-auto mb-2 w-fit">
                <motion.div initial={{ rotate: -20, scale: 0 }} animate={{ rotate: 0, scale: 1 }} transition={{ type: "spring", stiffness: 260, damping: 14 }}>
                  <CatLogo size={96} />
                </motion.div>
                <Sparkle className="anim-twinkle absolute -left-4 top-0" size={18} />
                <Sparkle className="anim-twinkle absolute -right-3 top-6" size={14} style={{ animationDelay: "-1s" }} />
                <Bow size={40} className="absolute -bottom-2 left-1/2 -translate-x-1/2" />
              </div>
              <p className="font-script text-3xl text-rose">thank you!</p>
              <h2 id="co-title" className="text-4xl">Your order is placed</h2>
              <p className="mx-auto mt-2 max-w-sm text-sm text-plum-soft">
                We&apos;ll call or WhatsApp you soon to confirm. Pay <b>{taka(done.total)}</b> in cash when your parcel arrives.
              </p>
              <div className="mx-auto mt-5 flex max-w-xs items-center justify-between gap-2 rounded-full bg-pink-soft py-1.5 pl-5 pr-1.5 ring-1 ring-pink-deep">
                <span className="font-mono text-xl font-bold tracking-wider" aria-label={`Order code ${done.code.split("").join(" ")}`}>{done.code}</span>
                <button type="button" onClick={copy} className="btn-primary inline-flex min-h-11 items-center gap-1 rounded-full px-4 text-sm font-bold">
                  {copied ? <CheckIcon /> : <CopyIcon />} {copied ? "Copied" : "Copy"}
                </button>
              </div>
              <p className="mt-2 text-xs text-plum-soft">Save this code to track your order.</p>
              <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
                <a href={`/track?code=${encodeURIComponent(done.code)}`} className="inline-flex min-h-11 items-center justify-center rounded-full bg-white px-5 font-bold ring-2 ring-pink-deep hover:bg-pink-soft">
                  Track this order
                </a>
                <button type="button" onClick={close} className="btn-primary min-h-11 rounded-full px-5 font-bold">Keep shopping</button>
              </div>
            </motion.div>
          ) : (
            <motion.form key="form" onSubmit={submit} noValidate exit={{ opacity: 0 }} className="p-5 sm:p-7">
              <div className="mb-4 flex items-center justify-between">
                <div className="min-w-0">
                  <p className="font-script text-2xl text-rose">almost yours</p>
                  <h2 id="co-title" className="text-3xl">Checkout</h2>
                  {s.customer && <p className="truncate text-xs text-plum-soft">Ordering as {s.customer.email}</p>}
                </div>
                <CloseButton onClick={close} />
              </div>

              {s.cart.length === 0 ? (
                <p className="py-8 text-center text-plum-soft">Your bag is empty.</p>
              ) : (
                <div className="grid gap-6 md:grid-cols-[1fr_15rem]">
                  <div className="grid gap-3">
                    <div data-field="name"><Field label="Full name" required autoComplete="name" value={f.name} onChange={(e) => set("name", e.target.value)} error={errors.name} maxLength={80} /></div>
                    <div data-field="phone">
                      <Field label="Mobile number" required type="tel" inputMode="tel" autoComplete="tel" placeholder="01XXXXXXXXX" value={f.phone} onChange={(e) => set("phone", e.target.value)} error={errors.phone} hint="We'll call this number to confirm. +880 is fine too." maxLength={20} />
                    </div>
                    <div data-field="address"><Field label="Full address" required textarea rows={2} autoComplete="street-address" placeholder="House, road, area, landmark" value={f.address} onChange={(e) => set("address", e.target.value)} error={errors.address} maxLength={400} /></div>
                    <div data-field="area"><Field label="Area / Thana" placeholder="e.g. GEC, Halishahar" value={f.area} onChange={(e) => set("area", e.target.value)} maxLength={80} /></div>

                    <fieldset>
                      <legend className="mb-1 text-sm font-bold">Delivery zone <span className="text-rose" aria-hidden="true">*</span></legend>
                      <div className="grid grid-cols-2 gap-2">
                        {(["inside", "outside"] as Zone[]).map((z) => (
                          <label key={z} className={`flex min-h-14 cursor-pointer flex-col justify-center rounded-2xl px-3 py-2 ring-1 transition has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-rose ${f.zone === z ? "bg-pink-soft ring-2 ring-pink-deep" : "bg-white ring-pink"}`}>
                            <input type="radio" name="zone" value={z} checked={f.zone === z} onChange={() => set("zone", z)} className="sr-only" />
                            <span className="text-sm font-bold">{z === "inside" ? d.inside_label : d.outside_label}</span>
                            <span className="text-xs text-plum-soft">{freeDelivery ? "Free" : taka(z === "inside" ? d.inside : d.outside)}</span>
                          </label>
                        ))}
                      </div>
                    </fieldset>

                    <div data-field="note"><Field label="Note (optional)" textarea rows={2} placeholder="Gift message, colour wishes, best time to call…" value={f.note} onChange={(e) => set("note", e.target.value)} error={errors.note} maxLength={500} /></div>

                    <div className="rounded-2xl bg-mint/60 p-3 text-sm ring-1 ring-mint-deep">
                      <p className="font-bold">Payment: Cash on delivery</p>
                      <p className="text-xs text-plum-soft">Pay the delivery person when your parcel arrives. No advance needed.</p>
                    </div>
                  </div>

                  <aside aria-label="Order summary" className="h-fit rounded-3xl bg-cream p-4 ring-1 ring-pink">
                    <h3 className="mb-2 text-xl">Summary</h3>
                    <ul className="space-y-2">
                      {s.cart.map((l) => {
                        const p = s.byId.get(l.id);
                        if (!p) return null;
                        return (
                          <li key={l.id} className="flex items-center gap-2 text-sm">
                            <span className="h-10 w-10 shrink-0 overflow-hidden rounded-xl"><ProductImage product={p} /></span>
                            <span className="min-w-0 flex-1 truncate">{p.name} <span className="text-plum-soft">× {l.qty}</span></span>
                            <span className="font-semibold">{taka(p.price * l.qty)}</span>
                          </li>
                        );
                      })}
                    </ul>
                    <div className="gold-rule my-3" />
                    <dl className="space-y-1 text-sm">
                      <div className="flex justify-between"><dt>Subtotal</dt><dd>{taka(s.subtotal)}</dd></div>
                      <div className="flex justify-between"><dt>Delivery</dt><dd>{delivery === 0 ? "Free" : taka(delivery)}</dd></div>
                      <div className="flex justify-between pt-1 text-lg font-bold"><dt>Total</dt><dd>{taka(total)}</dd></div>
                    </dl>
                  </aside>
                </div>
              )}

              {formError && <p role="alert" className="mt-4 rounded-2xl bg-[#ffe6ec] p-3 text-sm font-semibold text-danger">{formError}</p>}

              {s.cart.length > 0 && (
                <button type="submit" disabled={busy} className="btn-primary mt-5 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full text-base font-bold disabled:opacity-70">
                  {busy ? <><span className="h-4 w-4 animate-spin rounded-full border-2 border-plum border-t-transparent" /> Placing order…</> : `Place order · ${taka(total)}`}
                </button>
              )}
            </motion.form>
          )}
        </AnimatePresence>
      </div>
    </Modal>
  );
}
