"use client";

import { useState } from "react";
import { EmptyState, PageTitle, Panel } from "@/components/admin/AdminShell";
import { useAdminData } from "@/components/admin/useAdminData";
import { useConfirm } from "@/components/ui/ConfirmDialog";
import { CheckIcon, TrashIcon, WhatsAppIcon } from "@/components/ui/Icons";
import { useToast } from "@/components/ui/Toast";
import { api } from "@/lib/api";
import { formatDate, friendlyError, waLink } from "@/lib/format";

export default function RequestsPage() {
  const toast = useToast();
  const confirm = useConfirm();
  const { data, setData, error, loading } = useAdminData(api.listRequests, 45000);
  const [show, setShow] = useState<"open" | "done" | "all">("open");
  const list = (data ?? []).filter((r) => show === "all" || (show === "done" ? r.done : !r.done));

  const toggle = async (id: string, done: boolean) => {
    try {
      await api.setRequestDone(id, done);
      setData((l) => l?.map((r) => (r.id === id ? { ...r, done } : r)) ?? l);
      toast(done ? "Marked as done" : "Moved back to open");
    } catch (e) {
      toast(friendlyError(e), "error");
    }
  };
  const remove = async (id: string) => {
    if (!(await confirm({ title: "Delete this request?", message: "It will be removed permanently.", confirmText: "Delete", danger: true }))) return;
    try {
      await api.deleteRequest(id);
      setData((l) => l?.filter((r) => r.id !== id) ?? l);
      toast("Request deleted", "info");
    } catch (e) {
      toast(friendlyError(e), "error");
    }
  };

  return (
    <>
      <PageTitle title="Custom requests" sub="dreams to stitch" />
      <div className="mb-4 flex gap-2" role="radiogroup" aria-label="Show">
        {(["open", "done", "all"] as const).map((s) => (
          <button key={s} type="button" role="radio" aria-checked={show === s} onClick={() => setShow(s)} className={`min-h-11 rounded-full px-4 text-sm font-bold capitalize ring-1 ${show === s ? "bg-pink ring-pink-deep" : "bg-white ring-pink"}`}>
            {s} <span className="ml-1 text-xs">{(data ?? []).filter((r) => s === "all" || (s === "done" ? r.done : !r.done)).length}</span>
          </button>
        ))}
      </div>
      {error && <p role="alert" className="mb-4 rounded-2xl bg-[#ffe6ec] p-3 text-sm font-semibold text-danger">{error}</p>}
      {loading && !data ? (
        <div className="grid gap-3 md:grid-cols-2">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="skeleton h-40 rounded-[1.75rem]" />)}</div>
      ) : list.length === 0 ? (
        <Panel><EmptyState text={show === "open" ? "No open requests right now." : "Nothing here."} /></Panel>
      ) : (
        <ul className="grid gap-3 md:grid-cols-2">
          {list.map((r) => (
            <li key={r.id}>
              <Panel className={`h-full ${r.done ? "opacity-70" : ""}`}>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-bold">{r.name}</p>
                    <p className="text-sm">{r.phone}</p>
                  </div>
                  <div className="text-right">
                    <span className="rounded-full bg-peach px-2.5 py-1 text-xs font-bold">{r.budget || "No budget"}</span>
                    <p className="mt-1 text-xs text-plum-soft">{formatDate(r.created_at)}</p>
                  </div>
                </div>
                <p className="mt-3 whitespace-pre-line rounded-2xl bg-cream p-3 text-sm">{r.idea}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button type="button" onClick={() => toggle(r.id, !r.done)} className="inline-flex min-h-11 items-center gap-1 rounded-full bg-white px-4 text-sm font-bold ring-1 ring-pink hover:bg-pink-soft">
                    <CheckIcon /> {r.done ? "Reopen" : "Mark done"}
                  </button>
                  <a href={waLink(r.phone, `Hi ${r.name}! This is nspace_ about your custom order idea 🎀`)} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-1 rounded-full bg-mint px-4 text-sm font-bold ring-1 ring-mint-deep">
                    <WhatsAppIcon size={18} /> WhatsApp
                  </a>
                  <button type="button" onClick={() => remove(r.id)} aria-label={`Delete request from ${r.name}`} className="ml-auto inline-flex h-11 w-11 items-center justify-center rounded-full text-danger ring-1 ring-danger/30 hover:bg-[#ffe6ec]">
                    <TrashIcon />
                  </button>
                </div>
              </Panel>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
