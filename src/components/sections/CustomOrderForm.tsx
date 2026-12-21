"use client";

import { useState } from "react";
import { api } from "@/lib/api";
import { friendlyError, normalizePhone } from "@/lib/format";
import { CatLogo } from "../art/Cats";
import { GoldDivider } from "../art/Ornaments";
import { FadeUp } from "../fx/FadeUp";
import { Field, inputClass } from "../ui/Field";
import { useToast } from "../ui/Toast";

const BUDGETS = ["Under ৳500", "৳500 – ৳1,000", "৳1,000 – ৳2,000", "৳2,000 – ৳5,000", "৳5,000+", "Not sure yet"];

export function CustomOrderForm() {
  const toast = useToast();
  const [f, setF] = useState({ name: "", phone: "", idea: "", budget: BUDGETS[2] });
  const [err, setErr] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const x: Record<string, string> = {};
    if (f.name.trim().length < 1) x.name = "Please tell us your name.";
    if (!normalizePhone(f.phone)) x.phone = "Use a Bangladeshi mobile number like 01712345678.";
    if (f.idea.trim().length < 5) x.idea = "Tell us a little more about your idea.";
    setErr(x);
    if (Object.keys(x).length) return;
    setBusy(true);
    try {
      await api.addRequest({ name: f.name.trim(), phone: normalizePhone(f.phone)!, idea: f.idea.trim(), budget: f.budget });
      setSent(true);
      toast("Request sent! We'll message you soon");
    } catch (e2) {
      toast(friendlyError(e2), "error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <section id="custom" aria-labelledby="custom-title" className="polka polka-plum relative z-10 my-10 scroll-mt-24 py-12 sm:py-16">
      <div className="mx-auto max-w-6xl px-3 sm:px-5">
      <FadeUp className="relative overflow-hidden rounded-[2.5rem] bg-white p-1.5 shadow-[var(--shadow-lift)]">
        <div className="grid gap-6 rounded-[2.2rem] bg-white p-5 ring-1 ring-gold/40 sm:p-8 md:grid-cols-[1fr_1.2fr]">
          <div className="text-center md:text-left">
            <p className="font-script text-3xl text-rose">dream it with me</p>
            <h2 id="custom-title" className="text-4xl sm:text-5xl">Custom order</h2>
            <GoldDivider className="mt-2 md:justify-start" />
            <p className="mt-4 text-plum-soft">
              A plushie of your cat, a bouquet in your wedding colours, a painting of your favourite place, or a gift set for someone special. Tell me what you&apos;re imagining and I&apos;ll reply on WhatsApp with ideas and a price.
            </p>
            <ul className="mt-4 space-y-1 text-sm font-semibold">
              <li>✿ Usually ready in 5–14 days</li>
              <li>✿ Colours and sizes your way</li>
              <li>✿ No payment until we agree on everything</li>
            </ul>
          </div>
          {sent ? (
            <div className="flex flex-col items-center justify-center gap-2 rounded-3xl bg-white p-6 text-center ring-1 ring-pink" role="status">
              <CatLogo size={72} />
              <p className="font-display text-3xl italic">Thank you!</p>
              <p className="text-sm text-plum-soft">Your idea is safe with us. We&apos;ll reach out on WhatsApp soon.</p>
              <button type="button" onClick={() => { setSent(false); setF({ ...f, idea: "" }); }} className="mt-2 min-h-11 rounded-full px-5 font-bold ring-1 ring-pink hover:bg-pink-soft">Send another idea</button>
            </div>
          ) : (
            <form onSubmit={submit} noValidate className="grid gap-3 rounded-3xl bg-pink-soft/50 p-4 ring-1 ring-pink sm:p-5">
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Your name" required autoComplete="name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} error={err.name} maxLength={80} />
                <Field label="Mobile / WhatsApp" required type="tel" inputMode="tel" autoComplete="tel" placeholder="01XXXXXXXXX" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} error={err.phone} maxLength={20} />
              </div>
              <Field label="Your idea" required textarea rows={4} placeholder="What would you like? Colours, size, who it's for, when you need it…" value={f.idea} onChange={(e) => setF({ ...f, idea: e.target.value })} error={err.idea} maxLength={2000} />
              <div>
                <label htmlFor="budget" className="mb-1 block text-sm font-bold">Budget range</label>
                <select id="budget" value={f.budget} onChange={(e) => setF({ ...f, budget: e.target.value })} className={inputClass}>
                  {BUDGETS.map((b) => <option key={b}>{b}</option>)}
                </select>
              </div>
              <button type="submit" disabled={busy} className="btn-primary mt-1 min-h-12 rounded-full font-bold disabled:opacity-70">
                {busy ? "Sending…" : "Send my idea ✿"}
              </button>
            </form>
          )}
        </div>
      </FadeUp>
      </div>
    </section>
  );
}
