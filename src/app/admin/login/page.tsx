"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Wordmark } from "@/components/layout/Header";
import { Cameo } from "@/components/art/Ornaments";
import { Field } from "@/components/ui/Field";
import { api, isDemo } from "@/lib/api";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr("");
    setBusy(true);
    try {
      await api.signIn(email.trim(), password);
      router.replace("/admin");
    } catch (e2) {
      setErr(e2 instanceof Error ? e2.message : "Could not sign in.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="flex min-h-dvh items-center justify-center bg-cream p-4">
      <div className="w-full max-w-sm">
        <Cameo className="relative z-10 mx-auto mb-[-3rem] w-40">
          <div className="flex h-full w-full items-center justify-center"><Wordmark className="text-3xl" /></div>
        </Cameo>
        <form onSubmit={submit} className="card-frame grid gap-3 rounded-[2rem] p-6 pt-14">
          <h1 className="text-center text-4xl">Welcome back</h1>
          <p className="text-center text-sm text-plum-soft">Sign in to manage nspxce_</p>
          {isDemo && <p className="rounded-2xl bg-lavender p-3 text-xs font-semibold">Demo mode: use any email with the password <b>demo</b>.</p>}
          <Field label="Email" type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} />
          <Field label="Password" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
          {err && <p role="alert" className="text-sm font-semibold text-danger">{err}</p>}
          <button type="submit" disabled={busy} className="btn-primary min-h-12 rounded-full font-bold disabled:opacity-70">{busy ? "Signing in…" : "Sign in"}</button>
        </form>
      </div>
    </main>
  );
}
