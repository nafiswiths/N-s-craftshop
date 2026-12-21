"use client";

import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from "react";
import { Modal } from "./Modal";

interface Opts { title: string; message?: string; confirmText?: string; danger?: boolean }
const Ctx = createContext<(o: Opts) => Promise<boolean>>(async () => false);

export function useConfirm() {
  return useContext(Ctx);
}

export function ConfirmProvider({ children }: { children: ReactNode }) {
  const [opts, setOpts] = useState<Opts | null>(null);
  const resolver = useRef<(v: boolean) => void>(() => {});
  const confirm = useCallback(
    (o: Opts) =>
      new Promise<boolean>((res) => {
        resolver.current = res;
        setOpts(o);
      }),
    [],
  );
  const done = (v: boolean) => {
    resolver.current(v);
    setOpts(null);
  };
  return (
    <Ctx.Provider value={confirm}>
      {children}
      <Modal open={!!opts} onClose={() => done(false)} labelledBy="confirm-title" className="w-full sm:max-w-sm">
        <div className="card-frame rounded-t-[2rem] p-6 text-center sm:rounded-[2rem]">
          <div className="mx-auto mb-2 text-3xl" aria-hidden="true">🎀</div>
          <h2 id="confirm-title" className="text-2xl">{opts?.title}</h2>
          {opts?.message && <p className="mt-2 text-sm text-plum-soft">{opts.message}</p>}
          <div className="mt-6 flex gap-3">
            <button type="button" data-autofocus onClick={() => done(false)} className="min-h-11 flex-1 rounded-full bg-white px-4 font-semibold ring-1 ring-pink hover:bg-pink-soft">
              Cancel
            </button>
            <button
              type="button"
              onClick={() => done(true)}
              className={`min-h-11 flex-1 rounded-full px-4 font-semibold ${opts?.danger ? "bg-danger text-white hover:brightness-110" : "btn-primary"}`}
            >
              {opts?.confirmText ?? "Yes"}
            </button>
          </div>
        </div>
      </Modal>
    </Ctx.Provider>
  );
}
