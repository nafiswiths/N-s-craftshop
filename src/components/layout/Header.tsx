"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { useState } from "react";
import { useShop } from "@/lib/store";
import { BagIcon, HeartIcon, LockIcon, MenuIcon, SearchIcon, UserIcon } from "../ui/Icons";
import { Avatar } from "../auth/AccountModal";
import { CloseButton, Modal } from "../ui/Modal";
import { SearchBox } from "./SearchBox";

export const NAV = [
  { href: "/#shop", label: "Shop" },
  { href: "/#custom", label: "Custom order" },
  { href: "/track", label: "Track order" },
  { href: "/#about", label: "About" },
  { href: "/#faq", label: "FAQ" },
];

export function Logo({ className = "" }: { className?: string }) {
  return (
    <Link href="/" className={`flex items-center rounded-full ${className}`} aria-label="nspxce_ home">
      <Wordmark className="text-[1.75rem]" />
    </Link>
  );
}

/** Text-only logo: refined italic serif with a rose underscore. */
export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span className={`font-display font-medium italic leading-none tracking-[-0.02em] ${className}`}>
      nspxce<span className="text-rose">_</span>
    </span>
  );
}

export function CountBadge({ n, bump = 0 }: { n: number; bump?: number }) {
  if (n <= 0) return null;
  return (
    <motion.span
      key={bump}
      initial={{ scale: 1 }}
      animate={{ scale: [1, 1.45, 0.9, 1.1, 1] }}
      transition={{ duration: 0.55 }}
      className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-rose px-1 text-[11px] font-bold text-white ring-2 ring-cream"
    >
      {n > 99 ? "99+" : n}
    </motion.span>
  );
}

const iconBtn = "relative inline-flex h-11 w-11 items-center justify-center rounded-full text-plum transition hover:bg-pink-soft";

export function Header() {
  const { cartCount, wishlist, openDrawer, bump, setSearchOpen, searchOpen, customer, authReady, setLoginOpen, setAccountOpen } = useShop();
  const openAccount = () => (customer ? setAccountOpen(true) : setLoginOpen(true));
  const [menu, setMenu] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-30">
        <div className="scallop-bottom bg-cream/90 pb-3 backdrop-blur-md">
          <div className="mx-auto flex max-w-6xl items-center gap-2 px-3 py-2 sm:px-5">
            <button type="button" className={`${iconBtn} md:hidden`} aria-label="Open menu" onClick={() => setMenu(true)}>
              <MenuIcon />
            </button>
            <Logo className="mx-auto md:mx-0" />
            <nav aria-label="Main" className="ml-6 hidden md:block">
              <ul className="flex items-center gap-1">
                {NAV.map((n) => (
                  <li key={n.href}>
                    <Link href={n.href} className="inline-flex min-h-11 items-center rounded-full px-3 text-sm font-semibold transition hover:bg-pink-soft">
                      {n.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
            <div className="ml-auto hidden w-64 lg:block">
              <SearchBox />
            </div>
            <div className="flex items-center md:ml-2">
              <button type="button" className={`${iconBtn} hidden md:inline-flex lg:hidden`} aria-label="Search" onClick={() => setSearchOpen(true)}>
                <SearchIcon />
              </button>
              <button type="button" className={`${iconBtn} hidden md:inline-flex`} aria-label={`Wishlist, ${wishlist.length} items`} onClick={() => openDrawer("wishlist")}>
                <HeartIcon />
                <CountBadge n={wishlist.length} />
              </button>
              <button
                type="button"
                className={iconBtn}
                aria-label={customer ? `My account (${customer.name})` : "Sign in"}
                onClick={openAccount}
                disabled={!authReady}
              >
                {customer ? <Avatar name={customer.name} src={customer.avatar} size={30} /> : <UserIcon />}
              </button>
              <button type="button" data-cart-target className={iconBtn} aria-label={`Bag, ${cartCount} items`} onClick={() => openDrawer("bag")}>
                <BagIcon />
                <CountBadge n={cartCount} bump={bump} />
              </button>
            </div>
          </div>
        </div>
        <div className="pearl-trim -mt-3 opacity-70" aria-hidden="true" />
      </header>

      {/* mobile menu */}
      <Modal open={menu} onClose={() => setMenu(false)} variant="sheet" label="Menu" className="w-full">
        <div className="card-frame safe-bottom rounded-t-[2rem] p-5">
          <div className="mb-3 flex items-center justify-between">
            <Logo />
            <CloseButton onClick={() => setMenu(false)} />
          </div>
          <nav aria-label="Mobile">
            <ul className="grid gap-1">
              {NAV.map((n) => (
                <li key={n.href}>
                  <Link href={n.href} onClick={() => setMenu(false)} className="flex min-h-12 items-center rounded-2xl px-4 font-display text-2xl italic hover:bg-pink-soft">
                    {n.label}
                  </Link>
                </li>
              ))}
              <li>
                <button
                  type="button"
                  onClick={() => {
                    setMenu(false);
                    openAccount();
                  }}
                  className="flex min-h-12 w-full items-center rounded-2xl px-4 text-left font-display text-2xl italic hover:bg-pink-soft"
                >
                  {customer ? "My account" : "Sign in"}
                </button>
              </li>
            </ul>
          </nav>
          <Link href="/admin/login" onClick={() => setMenu(false)} className="mt-3 inline-flex min-h-11 items-center gap-1.5 rounded-full px-4 text-xs font-semibold text-plum-soft hover:bg-pink-soft">
            <LockIcon size={14} /> Admin login
          </Link>
        </div>
      </Modal>

      {/* search overlay (mobile / tablet) */}
      <Modal open={searchOpen} onClose={() => setSearchOpen(false)} variant="sheet" label="Search" className="h-[85dvh] w-full">
        <div className="card-frame safe-bottom h-full rounded-t-[2rem] p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-3xl">Find something sweet</h2>
            <CloseButton onClick={() => setSearchOpen(false)} />
          </div>
          <SearchBox autoFocus onPicked={() => setSearchOpen(false)} />
        </div>
      </Modal>
    </>
  );
}
