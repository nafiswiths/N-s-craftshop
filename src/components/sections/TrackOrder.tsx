"use client";

import { motion } from "framer-motion";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { api } from "@/lib/api";
import { formatDate, friendlyError, normalizePhone, STATUS_LABELS, STATUS_STEPS } from "@/lib/format";
import type { TrackResult } from "@/lib/types";
import { CatLogo, SleepingCat } from "../art/Cats";
import { GoldDivider } from "../art/Ornaments";
import { Field } from "../ui/Field";

const STEP_ICONS: Record<string, string> = { placed: "✿", confirmed: "♡", making: "🧶", shipping: "🚚", delivered: "🎀" };

export function TrackOrder() {
  const params = useSearchParams();
  const [code, setCode] = useState(params.get("code") ?? "");
  const [phone, setPhone] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [result, setResult] = useState<TrackResult | null | undefined>(undefined);
  const auto = useRef(false);

  const run = async () => {
    setErr("");
    const c = code.trim().toUpperCase();
    if (!/^NSP-[0-9A-F]{6}$/.test(c)) return setErr("Order codes look like NSP-4F7A2C.");
    if (!normalizePhone(phone)) return setErr("Enter the mobile number you used at checkout.");
    setBusy(true);
    try {
      setResult(await api.trackOrder(c, normalizePhone(phone)!));
    } catch (e) {
      setErr(friendlyError(e));
    } finally {
      setBusy(false);
    }
  };

  // the phone number is never put in the URL; prefill it from this browser's last order instead
  useEffect(() => {
    try {
      const last = JSON.parse(sessionStorage.getItem("nsp_last_order") ?? "null") as { code: string; phone: string } | null;
      const c = params.get("code")?.toUpperCase();
      if (last && c && last.code === c) {
        setPhone(last.phone);
        auto.current = true;
      }
    } catch {}
  }, [params]);

  useEffect(() => {
    if (auto.current && phone) {
      auto.current = false;
      void run();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phone]);

  const cancelled = result?.status === "cancelled";
  const current = result ? STATUS_STEPS.indexOf(result.status as (typeof STATUS_STEPS)[number]) : -1;

  return (
    <section aria-labelledby="track-title" className="relative z-10 mx-auto max-w-2xl px-4 py-10 sm:py-14">
      <div className="text-center">
        <p className="font-script text-3xl text-rose">where is my parcel?</p>
        <h1 id="track-title" className="text-5xl">Track your order</h1>
        <GoldDivider className="mt-2" />
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void run();
        }}
        noValidate
        className="card-frame mt-8 grid gap-3 rounded-[2rem] p-5 sm:grid-cols-[1fr_1fr_auto] sm:items-end"
      >
        <Field label="Order code" placeholder="NSP-4F7A2C" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} autoCapitalize="characters" maxLength={10} required />
        <Field label="Phone number" type="tel" inputMode="tel" placeholder="01XXXXXXXXX" value={phone} onChange={(e) => setPhone(e.target.value)} maxLength={20} required />
        <button type="submit" disabled={busy} className="btn-primary min-h-11 rounded-full px-6 font-bold disabled:opacity-70">
          {busy ? "Looking…" : "Track"}
        </button>
        {err && <p role="alert" className="text-sm font-semibold text-danger sm:col-span-3">{err}</p>}
      </form>

      <div aria-live="polite">
        {result === null && (
          <div className="mt-10 flex flex-col items-center gap-2 text-center">
            <SleepingCat size={180} />
            <p className="font-display text-2xl italic">We couldn&apos;t find that order</p>
            <p className="max-w-sm text-sm text-plum-soft">Please check the code and use the same phone number you used at checkout.</p>
          </div>
        )}

        {result && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="card-frame mt-8 rounded-[2rem] p-5 sm:p-7">
            <div className="flex items-center gap-3">
              <CatLogo size={44} />
              <div>
                <p className="font-mono text-lg font-bold">{code.trim().toUpperCase()}</p>
                <p className="text-xs text-plum-soft">Placed {formatDate(result.created_at)} · updated {formatDate(result.updated_at)}</p>
              </div>
            </div>

            {cancelled ? (
              <p className="mt-6 rounded-2xl bg-[#ffe6ec] p-4 text-center font-bold text-danger">This order was cancelled. Message us if you have any questions.</p>
            ) : (
              <ol className="mt-6 space-y-0">
                {STATUS_STEPS.map((s, i) => {
                  const done = i <= current;
                  const now = i === current;
                  return (
                    <li key={s} className="relative flex gap-4 pb-6 last:pb-0" aria-current={now ? "step" : undefined}>
                      {i < STATUS_STEPS.length - 1 && (
                        <span className={`absolute left-[21px] top-11 h-[calc(100%-2.75rem)] w-0.5 ${i < current ? "bg-pink-deep" : "bg-pink/50"}`} aria-hidden="true" />
                      )}
                      <motion.span
                        initial={false}
                        animate={now ? { scale: [1, 1.12, 1] } : {}}
                        transition={{ repeat: now ? Infinity : 0, duration: 2 }}
                        className={`relative z-10 flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-lg ring-2 ${done ? "bg-pink ring-pink-deep" : "bg-white ring-pink/60 grayscale"}`}
                        aria-hidden="true"
                      >
                        {STEP_ICONS[s]}
                      </motion.span>
                      <div className="pt-2">
                        <p className={`font-bold ${done ? "" : "text-plum-soft/70"}`}>{STATUS_LABELS[s]}</p>
                        {now && <p className="text-xs font-semibold text-rose">Current status</p>}
                        <span className="sr-only">{done ? "completed" : "not yet"}</span>
                      </div>
                    </li>
                  );
                })}
              </ol>
            )}

            <div className="gold-rule my-5" />
            <h2 className="text-xl">Items</h2>
            <ul className="mt-2 space-y-1 text-sm">
              {result.items.map((it, i) => (
                <li key={i} className="flex justify-between gap-2"><span>{it.name}</span><span className="text-plum-soft">× {it.qty}</span></li>
              ))}
            </ul>
          </motion.div>
        )}
      </div>
    </section>
  );
}
