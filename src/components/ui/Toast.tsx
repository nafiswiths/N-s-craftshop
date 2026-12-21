"use client";

import { AnimatePresence, motion } from "framer-motion";
import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from "react";

type Kind = "success" | "error" | "info";
interface ToastItem { id: number; text: string; kind: Kind }

const Ctx = createContext<(text: string, kind?: Kind) => void>(() => {});

export function useToast() {
  return useContext(Ctx);
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const n = useRef(0);
  const push = useCallback((text: string, kind: Kind = "success") => {
    const id = ++n.current;
    setItems((l) => [...l.slice(-2), { id, text, kind }]);
    window.setTimeout(() => setItems((l) => l.filter((t) => t.id !== id)), kind === "error" ? 5200 : 3000);
  }, []);

  return (
    <Ctx.Provider value={push}>
      {children}
      <div
        className="pointer-events-none fixed inset-x-0 bottom-24 z-[120] flex flex-col items-center gap-2 px-4 md:bottom-6"
        role="status"
        aria-live="polite"
      >
        <AnimatePresence>
          {items.map((t) => (
            <motion.div
              key={t.id}
              layout
              initial={{ opacity: 0, y: 20, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.95 }}
              className={`pointer-events-auto flex max-w-md items-center gap-2 rounded-full px-5 py-3 text-sm font-semibold shadow-[var(--shadow-lift)] ring-1 ${
                t.kind === "error"
                  ? "bg-[#ffe6ec] text-danger ring-[#f3b5c6]"
                  : t.kind === "info"
                    ? "bg-lavender text-plum ring-lavender-deep/50"
                    : "bg-white text-plum ring-pink"
              }`}
            >
              <span aria-hidden="true">{t.kind === "error" ? "⚠︎" : t.kind === "info" ? "✿" : "♡"}</span>
              {t.text}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </Ctx.Provider>
  );
}
