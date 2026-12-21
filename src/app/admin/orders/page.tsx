"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";
import { EmptyState, PageTitle, Panel, StatusPill } from "@/components/admin/AdminShell";
import { useAdminData } from "@/components/admin/useAdminData";
import { ProductImage } from "@/components/shop/ProductImage";
import { useConfirm } from "@/components/ui/ConfirmDialog";
import { inputClass } from "@/components/ui/Field";
import { CopyIcon, PhoneIcon, TrashIcon, WhatsAppIcon } from "@/components/ui/Icons";
import { CloseButton, Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";
import { api } from "@/lib/api";
import { formatDate, friendlyError, STATUS_LABELS, taka, waLink } from "@/lib/format";
import type { Order, OrderStatus } from "@/lib/types";

const STATUSES: OrderStatus[] = ["placed", "confirmed", "making", "shipping", "delivered", "cancelled"];

export default function OrdersPage() {
  return (
    <Suspense>
      <Orders />
    </Suspense>
  );
}

function Orders() {
  const params = useSearchParams();
  const { data: orders, setData, error, loading, reload } = useAdminData(api.listOrders, 45000);
  const [filter, setFilter] = useState<"all" | OrderStatus>("all");
  const [q, setQ] = useState("");
  const [openId, setOpenId] = useState<string | null>(params.get("open"));

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: orders?.length ?? 0 };
    for (const s of STATUSES) c[s] = 0;
    for (const o of orders ?? []) c[o.status]++;
    return c;
  }, [orders]);

  const list = useMemo(() => {
    const t = q.trim().toLowerCase();
    const digits = t.replace(/\D/g, "");
    return (orders ?? []).filter(
      (o) =>
        (filter === "all" || o.status === filter) &&
        (!t || o.code.toLowerCase().includes(t) || o.customer_name.toLowerCase().includes(t) || (digits.length >= 3 && o.phone.includes(digits.replace(/^880/, "0")))),
    );
  }, [orders, filter, q]);

  const open = orders?.find((o) => o.id === openId) ?? null;
  const patch = (id: string, p: Partial<Order> | null) =>
    setData((l) => (l ? (p ? l.map((o) => (o.id === id ? { ...o, ...p } : o)) : l.filter((o) => o.id !== id)) : l));

  return (
    <>
      <PageTitle title="Orders" sub="little parcels of joy">
        <button type="button" onClick={() => reload()} className="min-h-11 rounded-full bg-white px-4 text-sm font-bold ring-1 ring-pink hover:bg-pink-soft">Refresh</button>
      </PageTitle>
      <p className="-mt-3 mb-4 text-xs text-plum-soft">Refreshes automatically every 45 seconds.</p>

      <div className="no-scrollbar -mx-3 mb-3 flex gap-2 overflow-x-auto px-3" role="radiogroup" aria-label="Filter by status">
        {(["all", ...STATUSES] as const).map((s) => (
          <button
            key={s}
            type="button"
            role="radio"
            aria-checked={filter === s}
            onClick={() => setFilter(s)}
            className={`min-h-11 shrink-0 rounded-full px-4 text-sm font-bold ring-1 ${filter === s ? "bg-pink ring-pink-deep" : "bg-white ring-pink hover:bg-pink-soft"}`}
          >
            {s === "all" ? "All" : STATUS_LABELS[s]} <span className="ml-1 rounded-full bg-white/70 px-1.5 text-xs">{counts[s]}</span>
          </button>
        ))}
      </div>
      <label className="mb-4 block">
        <span className="sr-only">Search orders</span>
        <input type="search" placeholder="Search by code, name or phone" value={q} onChange={(e) => setQ(e.target.value)} className={`${inputClass} max-w-md`} />
      </label>

      {error && <p role="alert" className="mb-4 rounded-2xl bg-[#ffe6ec] p-3 text-sm font-semibold text-danger">{error}</p>}

      <Panel className="p-2 sm:p-3">
        {loading && !orders ? (
          <div className="space-y-2 p-2">{Array.from({ length: 5 }).map((_, i) => <div key={i} className="skeleton h-14 rounded-2xl" />)}</div>
        ) : list.length === 0 ? (
          <EmptyState text={orders?.length ? "No orders match this filter." : "No orders yet."} />
        ) : (
          <ul className="divide-y divide-pink/60">
            {list.map((o) => (
              <li key={o.id}>
                <button type="button" onClick={() => setOpenId(o.id)} className="grid min-h-16 w-full grid-cols-[1fr_auto] items-center gap-x-3 gap-y-1 rounded-2xl px-3 py-2 text-left hover:bg-pink-soft/60 sm:grid-cols-[7rem_1fr_auto_6rem_7rem]">
                  <span className="font-mono text-sm font-bold">{o.code}</span>
                  <span className="justify-self-end sm:order-3"><StatusPill status={o.status} /></span>
                  <span className="min-w-0 truncate text-sm sm:order-2">{o.customer_name} <span className="text-plum-soft">· {o.phone}</span></span>
                  <span className="justify-self-end text-sm font-bold sm:order-4">{taka(o.total)}</span>
                  <span className="hidden text-right text-xs text-plum-soft sm:order-5 sm:block">{formatDate(o.created_at)}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </Panel>

      <OrderDetail order={open} onClose={() => setOpenId(null)} onChange={patch} />
    </>
  );
}

function OrderDetail({ order, onClose, onChange }: { order: Order | null; onClose: () => void; onChange: (id: string, p: Partial<Order> | null) => void }) {
  const toast = useToast();
  const confirm = useConfirm();
  const [saving, setSaving] = useState(false);
  const [last, setLast] = useState<Order | null>(order);
  useEffect(() => {
    if (order) setLast(order);
  }, [order]);
  const o = order ?? last;

  const setStatus = async (status: OrderStatus) => {
    if (!o || status === o.status) return;
    if (status === "cancelled" && !(await confirm({ title: "Cancel this order?", message: "Stock is not returned automatically — adjust it in Products if needed.", confirmText: "Cancel order", danger: true }))) return;
    setSaving(true);
    try {
      await api.updateOrderStatus(o.id, status);
      onChange(o.id, { status, updated_at: new Date().toISOString() });
      toast(`Marked as ${STATUS_LABELS[status]}`);
    } catch (e) {
      toast(friendlyError(e), "error");
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    if (!o) return;
    if (!(await confirm({ title: `Delete ${o.code}?`, message: "This permanently removes the order. It can't be undone.", confirmText: "Delete", danger: true }))) return;
    try {
      await api.deleteOrder(o.id);
      onChange(o.id, null);
      onClose();
      toast("Order deleted", "info");
    } catch (e) {
      toast(friendlyError(e), "error");
    }
  };

  const copyAddress = async () => {
    if (!o) return;
    const text = `${o.customer_name}\n${o.phone}\n${o.address}${o.area ? `, ${o.area}` : ""}`;
    try {
      await navigator.clipboard.writeText(text);
      toast("Address copied");
    } catch {
      toast("Couldn't copy — select the text instead", "error");
    }
  };

  return (
    <Modal open={!!order} onClose={onClose} labelledBy="od-title" className="w-full sm:max-w-xl">
      {o && (
        <div className="card-frame max-h-[94dvh] overflow-y-auto rounded-t-[2rem] p-5 sm:rounded-[2rem] sm:p-6">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 id="od-title" className="font-mono text-2xl not-italic">{o.code}</h2>
              <p className="text-xs text-plum-soft">Placed {formatDate(o.created_at)}</p>
            </div>
            <CloseButton onClick={onClose} />
          </div>

          <label className="mt-4 block">
            <span className="mb-1 block text-sm font-bold">Status</span>
            <select value={o.status} disabled={saving} onChange={(e) => setStatus(e.target.value as OrderStatus)} className={inputClass}>
              {STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
            </select>
          </label>

          <div className="mt-4 rounded-3xl bg-cream p-4 ring-1 ring-pink">
            <p className="font-bold">{o.customer_name}</p>
            <p className="text-sm">{o.phone}</p>
            <p className="mt-1 whitespace-pre-line text-sm">{o.address}{o.area ? `, ${o.area}` : ""}</p>
            <p className="mt-1 text-xs text-plum-soft">Zone: {o.zone === "inside" ? "Inside city" : "Outside city"}</p>
            {o.note && <p className="mt-2 rounded-2xl bg-white p-2 text-sm"><b>Note:</b> {o.note}</p>}
            <div className="mt-3 grid grid-cols-3 gap-2">
              <a href={`tel:${o.phone}`} className="inline-flex min-h-11 items-center justify-center gap-1 rounded-full bg-white text-sm font-bold ring-1 ring-pink hover:bg-pink-soft"><PhoneIcon size={18} /> Call</a>
              <a href={waLink(o.phone, `Hi ${o.customer_name}! This is nspxce_ about your order ${o.code} 🎀`)} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center justify-center gap-1 rounded-full bg-mint text-sm font-bold ring-1 ring-mint-deep"><WhatsAppIcon size={18} /> WhatsApp</a>
              <button type="button" onClick={copyAddress} className="inline-flex min-h-11 items-center justify-center gap-1 rounded-full bg-white text-sm font-bold ring-1 ring-pink hover:bg-pink-soft"><CopyIcon /> Address</button>
            </div>
          </div>

          <h3 className="mt-5 text-xl">Items</h3>
          <ul className="mt-2 space-y-2">
            {o.items.map((it, i) => (
              <li key={i} className="flex items-center gap-3 text-sm">
                <span className="h-11 w-11 shrink-0 overflow-hidden rounded-xl ring-1 ring-pink">
                  <ProductImage product={{ images: it.image ? [it.image] : [], art: it.art ?? null, category: "crochet", name: it.name }} />
                </span>
                <span className="min-w-0 flex-1">{it.name} <span className="text-plum-soft">× {it.qty} @ {taka(it.price)}</span></span>
                <span className="font-bold">{taka(it.price * it.qty)}</span>
              </li>
            ))}
          </ul>
          <div className="gold-rule my-3" />
          <dl className="space-y-1 text-sm">
            <div className="flex justify-between"><dt>Subtotal</dt><dd>{taka(o.subtotal)}</dd></div>
            <div className="flex justify-between"><dt>Delivery</dt><dd>{o.delivery ? taka(o.delivery) : "Free"}</dd></div>
            <div className="flex justify-between text-lg font-bold"><dt>Total (cash on delivery)</dt><dd>{taka(o.total)}</dd></div>
          </dl>

          <button type="button" onClick={remove} className="mt-5 inline-flex min-h-11 items-center gap-1 rounded-full px-4 text-sm font-bold text-danger ring-1 ring-danger/40 hover:bg-[#ffe6ec]">
            <TrashIcon /> Delete order
          </button>
        </div>
      )}
    </Modal>
  );
}
