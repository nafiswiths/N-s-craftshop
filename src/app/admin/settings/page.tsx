"use client";

import { useEffect, useState } from "react";
import { PageTitle, Panel } from "@/components/admin/AdminShell";
import { Field } from "@/components/ui/Field";
import { TrashIcon } from "@/components/ui/Icons";
import { useToast } from "@/components/ui/Toast";
import { api } from "@/lib/api";
import { friendlyError } from "@/lib/format";
import type { Settings } from "@/lib/types";

export default function SettingsPage() {
  const toast = useToast();
  const [s, setS] = useState<Settings | null>(null);
  const [busy, setBusy] = useState(false);
  const [loadErr, setLoadErr] = useState("");

  useEffect(() => {
    api.getSettings().then(setS).catch((e) => setLoadErr(friendlyError(e)));
  }, []);

  if (loadErr) return <p role="alert" className="rounded-2xl bg-[#ffe6ec] p-3 text-sm font-semibold text-danger">{loadErr}</p>;
  if (!s) return <div className="space-y-3"><div className="skeleton h-10 w-48 rounded-full" /><div className="skeleton h-64 rounded-[1.75rem]" /></div>;

  const d = s.delivery;
  const c = s.contact;
  const setD = (k: keyof Settings["delivery"], v: string | number) => setS({ ...s, delivery: { ...d, [k]: v } });
  const setC = (k: keyof Settings["contact"], v: string) => setS({ ...s, contact: { ...c, [k]: v } });
  const intVal = (v: string) => Math.max(0, Math.round(Number(v) || 0));

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await api.saveSettings({ ...s, faq: s.faq.filter((f) => f.q.trim() && f.a.trim()) });
      toast("Settings saved");
    } catch (err) {
      toast(friendlyError(err), "error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={save} className="space-y-5 pb-24">
      <PageTitle title="Settings" sub="make it yours">
        <button type="submit" disabled={busy} className="btn-primary min-h-11 rounded-full px-6 font-bold disabled:opacity-70">{busy ? "Saving…" : "Save"}</button>
      </PageTitle>

      <Panel>
        <h2 className="mb-3 text-2xl">Announcement bar</h2>
        <Field label="Text" hint="Leave empty to hide the bar." value={s.announcement} onChange={(e) => setS({ ...s, announcement: e.target.value })} maxLength={200} />
      </Panel>

      <Panel>
        <h2 className="mb-3 text-2xl">Delivery</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Inside label" value={d.inside_label} onChange={(e) => setD("inside_label", e.target.value)} maxLength={40} />
          <Field label="Inside charge (৳)" type="number" inputMode="numeric" min={0} value={d.inside} onChange={(e) => setD("inside", intVal(e.target.value))} />
          <Field label="Outside label" value={d.outside_label} onChange={(e) => setD("outside_label", e.target.value)} maxLength={40} />
          <Field label="Outside charge (৳)" type="number" inputMode="numeric" min={0} value={d.outside} onChange={(e) => setD("outside", intVal(e.target.value))} />
          <Field label="Free delivery above (৳)" type="number" inputMode="numeric" min={0} hint="0 turns free delivery off." value={d.free_above} onChange={(e) => setD("free_above", intVal(e.target.value))} />
        </div>
      </Panel>

      <Panel>
        <h2 className="mb-3 text-2xl">Contact links</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Phone" type="tel" value={c.phone} onChange={(e) => setC("phone", e.target.value)} />
          <Field label="WhatsApp number" type="tel" hint="01XXXXXXXXX" value={c.whatsapp} onChange={(e) => setC("whatsapp", e.target.value)} />
          <Field label="Email" type="email" value={c.email} onChange={(e) => setC("email", e.target.value)} />
          <Field label="Instagram link" type="url" placeholder="https://instagram.com/…" value={c.instagram} onChange={(e) => setC("instagram", e.target.value)} />
          <Field label="Facebook link" type="url" placeholder="https://facebook.com/…" value={c.facebook} onChange={(e) => setC("facebook", e.target.value)} />
        </div>
      </Panel>

      <Panel>
        <h2 className="mb-3 text-2xl">About</h2>
        <Field label="About text" textarea rows={7} hint="Leave a blank line between paragraphs." value={s.about} onChange={(e) => setS({ ...s, about: e.target.value })} maxLength={4000} />
      </Panel>

      <Panel>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-2xl">FAQ</h2>
          <button type="button" onClick={() => setS({ ...s, faq: [...s.faq, { q: "", a: "" }] })} className="min-h-11 rounded-full bg-white px-4 text-sm font-bold ring-1 ring-pink hover:bg-pink-soft">+ Add question</button>
        </div>
        <ol className="space-y-3">
          {s.faq.map((f, i) => (
            <li key={i} className="rounded-3xl bg-cream p-3 ring-1 ring-pink">
              <div className="grid gap-2">
                <Field label={`Question ${i + 1}`} value={f.q} onChange={(e) => setS({ ...s, faq: s.faq.map((x, j) => (j === i ? { ...x, q: e.target.value } : x)) })} maxLength={200} />
                <Field label="Answer" textarea rows={2} value={f.a} onChange={(e) => setS({ ...s, faq: s.faq.map((x, j) => (j === i ? { ...x, a: e.target.value } : x)) })} maxLength={1500} />
              </div>
              <div className="mt-2 flex gap-1">
                <button type="button" disabled={i === 0} onClick={() => { const n = [...s.faq]; [n[i - 1], n[i]] = [n[i], n[i - 1]]; setS({ ...s, faq: n }); }} aria-label={`Move question ${i + 1} up`} className="h-11 w-11 rounded-full ring-1 ring-pink disabled:opacity-30">↑</button>
                <button type="button" disabled={i === s.faq.length - 1} onClick={() => { const n = [...s.faq]; [n[i + 1], n[i]] = [n[i], n[i + 1]]; setS({ ...s, faq: n }); }} aria-label={`Move question ${i + 1} down`} className="h-11 w-11 rounded-full ring-1 ring-pink disabled:opacity-30">↓</button>
                <button type="button" onClick={() => setS({ ...s, faq: s.faq.filter((_, j) => j !== i) })} aria-label={`Remove question ${i + 1}`} className="ml-auto inline-flex h-11 w-11 items-center justify-center rounded-full text-danger ring-1 ring-danger/30"><TrashIcon /></button>
              </div>
            </li>
          ))}
        </ol>
      </Panel>

      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-gold/30 bg-cream/95 p-3 backdrop-blur md:left-60">
        <button type="submit" disabled={busy} className="btn-primary mx-auto block min-h-12 w-full max-w-md rounded-full font-bold disabled:opacity-70">{busy ? "Saving…" : "Save settings"}</button>
      </div>
    </form>
  );
}
