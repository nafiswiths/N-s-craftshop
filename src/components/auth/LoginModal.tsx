"use client";

import Link from "next/link";
import { useState } from "react";
import { useShop } from "@/lib/store";
import { isDemo } from "@/lib/api";
import { Bow, Sparkle } from "../art/Ornaments";
import { GoogleIcon, LockIcon } from "../ui/Icons";
import { CloseButton, Modal } from "../ui/Modal";

/** "Sign in to order" — browsing never needs this, only placing an order does. */
export function LoginModal() {
  const { loginOpen, setLoginOpen, signInWithGoogle } = useShop();
  const [busy, setBusy] = useState(false);

  const go = async () => {
    setBusy(true);
    await signInWithGoogle(); // real mode leaves the page for Google; demo mode signs in instantly
    setBusy(false);
  };

  return (
    <Modal open={loginOpen} onClose={() => setLoginOpen(false)} labelledBy="login-title" className="w-full sm:max-w-md">
      <div className="card-frame relative overflow-hidden rounded-t-[2rem] p-6 text-center sm:rounded-[2rem] sm:p-8">
        <div className="absolute right-3 top-3"><CloseButton onClick={() => setLoginOpen(false)} /></div>
        <div className="relative mx-auto mb-1 w-fit">
          <Bow size={56} />
          <Sparkle className="anim-twinkle absolute -left-5 top-1" size={14} />
          <Sparkle className="anim-twinkle absolute -right-4 top-4" size={11} style={{ animationDelay: "-1.2s" }} />
        </div>
        <p className="font-script text-3xl text-rose">almost there</p>
        <h2 id="login-title" className="text-4xl">Sign in to order</h2>
        <p className="mx-auto mt-2 max-w-xs text-sm text-plum-soft">
          Browsing is open to everyone. To place an order, please sign in so you can see and track all your orders in one place.
        </p>

        <button
          type="button"
          onClick={go}
          disabled={busy}
          className="mt-6 inline-flex min-h-12 w-full items-center justify-center gap-3 rounded-full bg-white px-5 text-base font-semibold text-plum shadow-soft ring-1 ring-pink-deep transition hover:-translate-y-0.5 hover:bg-pink-soft disabled:opacity-70"
        >
          {busy ? <span className="h-5 w-5 animate-spin rounded-full border-2 border-plum border-t-transparent" /> : <GoogleIcon />}
          Continue with Google
        </button>
        {isDemo && <p className="mt-2 text-xs text-plum-soft">Demo mode: this signs you in as a pretend shopper.</p>}
        <p className="mt-3 text-xs text-plum-soft">Your bag is saved, so nothing gets lost while you sign in.</p>

        <div className="gold-rule my-5" />
        <Link href="/admin/login" onClick={() => setLoginOpen(false)} className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 text-xs font-semibold text-plum-soft hover:bg-pink-soft hover:text-plum">
          <LockIcon size={14} /> Shop owner? Admin login
        </Link>
      </div>
    </Modal>
  );
}
