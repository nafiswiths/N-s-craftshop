"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { formatDate, STATUS_LABELS, taka } from "@/lib/format";
import { useShop } from "@/lib/store";
import type { Order } from "@/lib/types";
import { CloseButton, Modal } from "../ui/Modal";

const PILL: Record<string, string> = {
  placed: "bg-peach",
  confirmed: "bg-lavender",
  making: "bg-pink",
  shipping: "bg-mint",
  delivered: "bg-mint-deep/60",
  cancelled: "bg-plum/15 text-plum-soft line-through",
};

export function Avatar({ name, src, size = 36 }: { name: string; src?: string; size?: number }) {
  const [broken, setBroken] = useState(false);
  if (src && !broken) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt="" width={size} height={size} referrerPolicy="no-referrer" onError={() => setBroken(true)} className="rounded-full object-cover ring-2 ring-pink" style={{ width: size, height: size }} />;
  }
  return (
    <span aria-hidden="true" className="inline-flex items-center justify-center rounded-full bg-pink font-display text-lg italic text-plum ring-2 ring-white" style={{ width: size, height: size }}>
      {(name.trim()[0] ?? "?").toUpperCase()}
    </span>
  );
}

/** Signed-in shopper: who you are, your orders, sign out. */
export function AccountModal() {
  const { accountOpen, setAccountOpen, customer, signOut } = useShop();
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!accountOpen || !customer) return;
    let alive = true;
    setOrders(null);
    setError(false);
    api
      .myOrders()
      .then((o) => alive && setOrders(o))
      .catch(() => alive && setError(true));
    return () => {
      alive = false;
    };
  }, [accountOpen, customer]);

  const close = () => setAccountOpen(false);

  return (
    <Modal open={accountOpen && !!customer} onClose={close} labelledBy="acct-title" className="w-full sm:max-w-lg">
      {customer && (
        <div className="card-frame max-h-[90dvh] overflow-y-auto rounded-t-[2rem] p-5 sm:rounded-[2rem] sm:p-7">
          <div className="mb-5 flex items-center gap-3">
            <Avatar name={customer.name} src={customer.avatar} size={48} />
            <div className="min-w-0 flex-1">
              <h2 id="acct-title" className="truncate text-2xl">{customer.name}</h2>
              <p className="truncate text-sm text-plum-soft">{customer.email}</p>
            </div>
            <CloseButton onClick={close} />
          </div>

          <h3 className="mb-2 text-xl">My orders</h3>
          {error ? (
            <p className="rounded-2xl bg-pink-soft p-4 text-sm">We couldn&apos;t load your orders right now. Please try again.</p>
          ) : orders === null ? (
            <div className="grid gap-2" aria-busy="true">
              {[0, 1].map((i) => <div key={i} className="skeleton h-16 rounded-2xl" />)}
            </div>
          ) : orders.length === 0 ? (
            <p className="rounded-2xl bg-pink-soft p-4 text-sm text-plum-soft">No orders yet. Your future treasures will show up here.</p>
          ) : (
            <ul className="grid gap-2">
              {orders.map((o) => (
                <li key={o.id} className="rounded-2xl bg-white p-3 ring-1 ring-pink">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono font-bold tracking-wider">{o.code}</span>
                    <span className={`whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-bold ${PILL[o.status] ?? "bg-white"}`}>{STATUS_LABELS[o.status] ?? o.status}</span>
                  </div>
                  <p className="mt-1 truncate text-sm text-plum-soft">{o.items.map((i) => `${i.name} × ${i.qty}`).join(", ")}</p>
                  <div className="mt-1 flex items-center justify-between text-sm">
                    <span className="text-plum-soft">{formatDate(o.created_at)}</span>
                    <span className="font-bold">{taka(o.total)}</span>
                  </div>
                  <Link href={`/track?code=${encodeURIComponent(o.code)}`} onClick={close} className="mt-1 inline-flex min-h-11 items-center text-sm font-semibold text-rose underline-offset-4 hover:underline">
                    Track this order →
                  </Link>
                </li>
              ))}
            </ul>
          )}

          <button type="button" onClick={signOut} className="mt-6 min-h-12 w-full rounded-full bg-white font-semibold ring-2 ring-pink-deep transition hover:bg-pink-soft">
            Sign out
          </button>
        </div>
      )}
    </Modal>
  );
}
