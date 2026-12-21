"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { api, isDemo } from "@/lib/api";
import { Wordmark } from "../layout/Header";

const NAV = [
  { href: "/admin", label: "Dashboard", icon: "✿" },
  { href: "/admin/orders", label: "Orders", icon: "🧾" },
  { href: "/admin/products", label: "Products", icon: "🧶" },
  { href: "/admin/requests", label: "Custom requests", icon: "💌" },
  { href: "/admin/settings", label: "Settings", icon: "⚙︎" },
];

const AdminCtx = createContext<{ email: string } | null>(null);
export const useAdmin = () => useContext(AdminCtx);

export function AdminShell({ children }: { children: ReactNode }) {
  const path = usePathname();
  const router = useRouter();
  const [admin, setAdmin] = useState<{ email: string } | null | undefined>(undefined);
  const isLogin = path === "/admin/login";

  useEffect(() => {
    let alive = true;
    api
      .getAdmin()
      .then((a) => alive && setAdmin(a))
      .catch(() => alive && setAdmin(null));
    return () => {
      alive = false;
    };
  }, [path]);

  useEffect(() => {
    if (admin === null && !isLogin) router.replace("/admin/login");
    if (admin && isLogin) router.replace("/admin");
  }, [admin, isLogin, router]);

  if (isLogin) return <>{children}</>;

  if (!admin) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-2" aria-busy="true">
        <span className="h-8 w-8 animate-spin rounded-full border-4 border-pink border-t-rose" aria-hidden="true" />
        <p className="text-sm text-plum-soft">Checking your login…</p>
      </div>
    );
  }

  const signOut = async () => {
    await api.signOut();
    setAdmin(null);
    router.replace("/admin/login");
  };

  return (
    <AdminCtx.Provider value={admin}>
      <div className="min-h-dvh bg-cream md:grid md:grid-cols-[15rem_1fr]">
        <aside className="polka polka-white sticky top-0 z-30 border-b border-gold/30 md:h-dvh md:border-b-0 md:border-r">
          <div className="flex items-center justify-between gap-2 px-4 py-3 md:block md:px-5 md:py-6">
            <Link href="/admin" className="flex items-center gap-2">
              <Wordmark className="text-[1.65rem]" />
              <span className="font-script text-xl text-rose">admin</span>
            </Link>
            <div className="flex items-center gap-1 md:mt-4 md:flex-col md:items-start">
              <Link href="/" className="inline-flex min-h-11 items-center rounded-full px-3 text-xs font-bold hover:bg-white/70" target="_blank">View shop ↗</Link>
              <button type="button" onClick={signOut} className="inline-flex min-h-11 items-center rounded-full px-3 text-xs font-bold hover:bg-white/70">Sign out</button>
            </div>
          </div>
          <nav aria-label="Admin" className="no-scrollbar overflow-x-auto px-2 pb-2 md:px-3">
            <ul className="flex gap-1 md:flex-col">
              {NAV.map((n) => {
                const on = n.href === "/admin" ? path === "/admin" : path.startsWith(n.href);
                return (
                  <li key={n.href} className="shrink-0">
                    <Link href={n.href} aria-current={on ? "page" : undefined} className={`flex min-h-11 items-center gap-2 rounded-full px-4 text-sm font-bold transition ${on ? "bg-white shadow-sm ring-1 ring-pink-deep" : "hover:bg-white/60"}`}>
                      <span aria-hidden="true">{n.icon}</span>
                      {n.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
          <p className="hidden px-5 pt-6 text-xs text-plum-soft md:block">Signed in as<br /><b className="break-all">{admin.email}</b></p>
        </aside>
        <main className="min-w-0 px-3 py-5 sm:px-6 md:py-8">
          {isDemo && <p className="mb-4 rounded-2xl bg-lavender px-4 py-2 text-xs font-semibold">Demo mode — data lives in this browser only.</p>}
          {children}
        </main>
      </div>
    </AdminCtx.Provider>
  );
}

export function PageTitle({ title, sub, children }: { title: string; sub?: string; children?: ReactNode }) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div>
        {sub && <p className="font-script text-2xl text-rose">{sub}</p>}
        <h1 className="text-4xl">{title}</h1>
      </div>
      {children}
    </div>
  );
}

export function Panel({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`card-frame rounded-[1.75rem] p-4 sm:p-5 ${className}`}>{children}</div>;
}

export function EmptyState({ text }: { text: string }) {
  return (
    <div className="flex flex-col items-center gap-2 py-10 text-center">
      <p className="text-sm text-plum-soft">{text}</p>
    </div>
  );
}

export function StatusPill({ status }: { status: string }) {
  const cls: Record<string, string> = {
    placed: "bg-peach",
    confirmed: "bg-lavender",
    making: "bg-pink",
    shipping: "bg-mint",
    delivered: "bg-mint-deep/60",
    cancelled: "bg-plum/15 text-plum-soft line-through",
  };
  const label: Record<string, string> = { placed: "Placed", confirmed: "Confirmed", making: "Being made", shipping: "On the way", delivered: "Delivered", cancelled: "Cancelled" };
  return <span className={`inline-block whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-bold ${cls[status] ?? "bg-white"}`}>{label[status] ?? status}</span>;
}
