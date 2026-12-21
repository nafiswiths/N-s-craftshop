"use client";

import Link from "next/link";
import { useMemo } from "react";
import { EmptyState, PageTitle, Panel, StatusPill } from "@/components/admin/AdminShell";
import { useAdminData } from "@/components/admin/useAdminData";
import { api } from "@/lib/api";
import { formatDate, num, taka } from "@/lib/format";

const OPEN = ["placed", "confirmed", "making", "shipping"];

export default function Dashboard() {
  const { data, error, loading, reload } = useAdminData(
    () => Promise.all([api.listOrders(), api.adminProducts(), api.listRequests()]),
    45000,
  );

  const stats = useMemo(() => {
    if (!data) return null;
    const [orders, products, requests] = data;
    const now = new Date();
    const startToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const startMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const days = Array.from({ length: 7 }).map((_, i) => {
      const d = new Date(startToday);
      d.setDate(d.getDate() - (6 - i));
      return { d, count: 0, revenue: 0 };
    });
    for (const o of orders) {
      const t = new Date(o.created_at);
      const day = days.find((x) => t >= x.d && t.getTime() < x.d.getTime() + 86400000);
      if (day) {
        day.count++;
        if (o.status !== "cancelled") day.revenue += o.total;
      }
    }
    return {
      today: orders.filter((o) => new Date(o.created_at) >= startToday).length,
      toProcess: orders.filter((o) => OPEN.includes(o.status)).length,
      revenue: orders.filter((o) => o.status !== "cancelled" && new Date(o.created_at) >= startMonth).reduce((s, o) => s + o.total, 0),
      lowStock: products.filter((p) => p.stock <= 3),
      newRequests: requests.filter((r) => !r.done).length,
      days,
      recent: orders.slice(0, 6),
    };
  }, [data]);

  return (
    <>
      <PageTitle title="Dashboard" sub="hello again">
        <button type="button" onClick={() => reload()} className="min-h-11 rounded-full bg-white px-4 text-sm font-bold ring-1 ring-pink hover:bg-pink-soft">Refresh</button>
      </PageTitle>
      {error && <p role="alert" className="mb-4 rounded-2xl bg-[#ffe6ec] p-3 text-sm font-semibold text-danger">{error}</p>}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        <Stat label="Orders today" value={stats ? num(stats.today) : null} tone="bg-pink" />
        <Stat label="To process" value={stats ? num(stats.toProcess) : null} tone="bg-peach" href="/admin/orders" />
        <Stat label="Revenue this month" value={stats ? taka(stats.revenue) : null} tone="bg-mint" small />
        <Stat label="Low-stock items" value={stats ? num(stats.lowStock.length) : null} tone="bg-lavender" href="/admin/products" />
        <Stat label="New custom requests" value={stats ? num(stats.newRequests) : null} tone="bg-pink-soft" href="/admin/requests" />
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-[1.3fr_1fr]">
        <Panel>
          <h2 className="text-2xl">Last 7 days</h2>
          {stats ? <BarChart days={stats.days} /> : <div className="skeleton mt-4 h-48 rounded-2xl" />}
        </Panel>
        <Panel>
          <h2 className="text-2xl">Low stock</h2>
          {!stats ? (
            <div className="skeleton mt-4 h-40 rounded-2xl" />
          ) : stats.lowStock.length === 0 ? (
            <p className="mt-3 text-sm text-plum-soft">Everything is well stocked ✿</p>
          ) : (
            <ul className="mt-3 space-y-2 text-sm">
              {stats.lowStock.map((p) => (
                <li key={p.id} className="flex justify-between gap-2">
                  <span className="truncate">{p.name}</span>
                  <span className={`font-bold ${p.stock === 0 ? "text-danger" : "text-rose"}`}>{p.stock === 0 ? "Sold out" : `${p.stock} left`}</span>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>

      <Panel className="mt-5">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl">Recent orders</h2>
          <Link href="/admin/orders" className="inline-flex min-h-11 items-center text-sm font-bold text-rose hover:underline">See all →</Link>
        </div>
        {loading && !stats ? (
          <div className="skeleton mt-3 h-40 rounded-2xl" />
        ) : !stats?.recent.length ? (
          <EmptyState text="No orders yet. They'll pop up here as soon as someone checks out." />
        ) : (
          <ul className="mt-2 divide-y divide-pink/60">
            {stats.recent.map((o) => (
              <li key={o.id}>
                <Link href={`/admin/orders?open=${o.id}`} className="flex min-h-14 flex-wrap items-center gap-x-3 gap-y-1 py-2 hover:bg-pink-soft/50">
                  <span className="font-mono text-sm font-bold">{o.code}</span>
                  <span className="min-w-0 flex-1 truncate text-sm">{o.customer_name}</span>
                  <StatusPill status={o.status} />
                  <span className="w-20 text-right text-sm font-bold">{taka(o.total)}</span>
                  <span className="hidden w-28 text-right text-xs text-plum-soft sm:block">{formatDate(o.created_at)}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </>
  );
}

function Stat({ label, value, tone, href, small }: { label: string; value: string | null; tone: string; href?: string; small?: boolean }) {
  const inner = (
    <div className={`h-full rounded-[1.5rem] p-4 ring-1 ring-gold/30 ${tone}`}>
      <p className="text-xs font-bold uppercase tracking-wide text-plum-soft">{label}</p>
      {value === null ? <div className="skeleton mt-2 h-8 w-16 rounded-full" /> : <p className={`mt-1 font-bold tabular-nums ${small ? "text-2xl" : "text-3xl"}`}>{value}</p>}
    </div>
  );
  return href ? <Link href={href} className="block transition hover:-translate-y-0.5">{inner}</Link> : inner;
}

function BarChart({ days }: { days: { d: Date; count: number; revenue: number }[] }) {
  const max = Math.max(1, ...days.map((d) => d.count));
  return (
    <figure className="mt-3">
      <div className="flex h-48 items-end gap-2 sm:gap-3" role="img" aria-label={`Orders over the last 7 days: ${days.map((d) => `${d.d.toLocaleDateString("en-GB", { weekday: "short" })} ${d.count}`).join(", ")}`}>
        {days.map((d, i) => (
          <div key={i} className="group relative flex h-full flex-1 flex-col items-center justify-end">
            <span className="mb-1 text-xs font-bold">{d.count}</span>
            <div
              className="w-full max-w-12 rounded-t-2xl bg-gradient-to-t from-pink-deep to-pink transition-all duration-700"
              style={{ height: `${Math.max(4, (d.count / max) * 80)}%` }}
              title={`${d.count} orders · ${taka(d.revenue)}`}
            />
          </div>
        ))}
      </div>
      <div className="mt-2 flex gap-2 sm:gap-3">
        {days.map((d, i) => (
          <span key={i} className="flex-1 text-center text-[11px] font-semibold text-plum-soft">
            {i === 6 ? "Today" : d.d.toLocaleDateString("en-GB", { weekday: "short" })}
          </span>
        ))}
      </div>
      <figcaption className="mt-2 text-xs text-plum-soft">Orders per day (hover a bar for revenue)</figcaption>
    </figure>
  );
}
