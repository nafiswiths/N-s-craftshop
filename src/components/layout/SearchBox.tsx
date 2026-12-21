"use client";

import { useId, useMemo, useState } from "react";
import { useShop } from "@/lib/store";
import { categoryLabel, taka } from "@/lib/format";
import { ProductImage } from "../shop/ProductImage";
import { SearchIcon } from "../ui/Icons";

export function SearchBox({ autoFocus = false, onPicked, className = "" }: { autoFocus?: boolean; onPicked?: () => void; className?: string }) {
  const { products, setQuickView } = useShop();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const id = useId();

  const results = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (!t || !products) return [];
    const words = t.split(/\s+/);
    return products
      .map((p) => {
        const hay = `${p.name} ${categoryLabel(p.category)} ${p.description}`.toLowerCase();
        if (!words.every((w) => hay.includes(w))) return null;
        const score = p.name.toLowerCase().startsWith(t) ? 0 : p.name.toLowerCase().includes(t) ? 1 : 2;
        return { p, score };
      })
      .filter(Boolean)
      .sort((a, b) => a!.score - b!.score)
      .slice(0, 6)
      .map((r) => r!.p);
  }, [q, products]);

  const pick = (i: number) => {
    const p = results[i];
    if (!p) return;
    setQuickView(p);
    setOpen(false);
    setQ("");
    onPicked?.();
  };

  const show = open && q.trim().length > 0;

  return (
    <div className={`relative ${className}`}>
      <label htmlFor={`${id}-q`} className="sr-only">Search products</label>
      <div className="flex items-center gap-2 rounded-full bg-white/90 px-4 ring-1 ring-pink-deep/40 focus-within:ring-2 focus-within:ring-rose">
        <SearchIcon size={18} className="shrink-0 text-plum-soft" />
        <input
          id={`${id}-q`}
          type="search"
          role="combobox"
          aria-expanded={show}
          aria-controls={`${id}-list`}
          aria-autocomplete="list"
          aria-activedescendant={show && results[active] ? `${id}-opt-${active}` : undefined}
          autoComplete="off"
          autoFocus={autoFocus}
          data-autofocus={autoFocus ? "" : undefined}
          placeholder="Search plushies, bows, paintings…"
          className="min-h-11 w-full bg-transparent text-sm text-plum placeholder:text-plum-soft/70 focus:outline-none"
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setActive(0);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => window.setTimeout(() => setOpen(false), 150)}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") {
              e.preventDefault();
              setActive((a) => Math.min(a + 1, results.length - 1));
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              setActive((a) => Math.max(a - 1, 0));
            } else if (e.key === "Enter") {
              e.preventDefault();
              pick(active);
            } else if (e.key === "Escape" && q) {
              e.stopPropagation();
              setQ("");
            }
          }}
        />
      </div>
      {show && (
        <ul
          id={`${id}-list`}
          role="listbox"
          aria-label="Search suggestions"
          className="absolute left-0 right-0 top-full z-50 mt-2 max-h-[60vh] overflow-auto rounded-3xl bg-white p-2 shadow-[var(--shadow-lift)] ring-1 ring-pink"
        >
          {results.length === 0 ? (
            <li className="px-4 py-3 text-sm text-plum-soft">No matches for “{q}” — try “cat” or “bow” ✿</li>
          ) : (
            results.map((p, i) => (
              <li
                key={p.id}
                id={`${id}-opt-${i}`}
                role="option"
                aria-selected={i === active}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => pick(i)}
                onMouseEnter={() => setActive(i)}
                className={`flex min-h-14 cursor-pointer items-center gap-3 rounded-2xl p-2 ${i === active ? "bg-pink-soft" : ""}`}
              >
                <span className="h-12 w-12 shrink-0 overflow-hidden rounded-xl ring-1 ring-pink">
                  <ProductImage product={p} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-bold">{p.name}</span>
                  <span className="block text-xs text-plum-soft">{categoryLabel(p.category)}</span>
                </span>
                <span className="text-sm font-bold">{taka(p.price)}</span>
              </li>
            ))
          )}
        </ul>
      )}
    </div>
  );
}
