"use client";

import { useMemo, useState } from "react";
import { EmptyState, PageTitle, Panel } from "@/components/admin/AdminShell";
import { ProductForm } from "@/components/admin/ProductForm";
import { useAdminData } from "@/components/admin/useAdminData";
import { ProductImage } from "@/components/shop/ProductImage";
import { useConfirm } from "@/components/ui/ConfirmDialog";
import { inputClass } from "@/components/ui/Field";
import { TrashIcon } from "@/components/ui/Icons";
import { useToast } from "@/components/ui/Toast";
import { api } from "@/lib/api";
import { categoryLabel, friendlyError, taka } from "@/lib/format";
import type { Product } from "@/lib/types";

export default function ProductsPage() {
  const toast = useToast();
  const confirm = useConfirm();
  const { data, setData, error, loading } = useAdminData(api.adminProducts);
  const [editing, setEditing] = useState<Product | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [q, setQ] = useState("");

  const cats = useMemo(() => [...new Set((data ?? []).map((p) => p.category))], [data]);
  const list = (data ?? []).filter((p) => !q.trim() || `${p.name} ${p.category}`.toLowerCase().includes(q.trim().toLowerCase()));

  const remove = async (p: Product) => {
    if (!(await confirm({ title: `Delete “${p.name}”?`, message: "The product disappears from the shop. Past orders keep their copy. Tip: untick “Visible” to hide it instead.", confirmText: "Delete", danger: true }))) return;
    try {
      await api.deleteProduct(p.id);
      setData((l) => l?.filter((x) => x.id !== p.id) ?? l);
      toast("Product deleted", "info");
    } catch (e) {
      toast(friendlyError(e), "error");
    }
  };

  return (
    <>
      <PageTitle title="Products" sub="your little shelf">
        <button type="button" onClick={() => { setEditing(null); setFormOpen(true); }} className="btn-primary min-h-11 rounded-full px-5 font-bold">+ Add product</button>
      </PageTitle>
      <label className="mb-4 block">
        <span className="sr-only">Search products</span>
        <input type="search" placeholder="Search products" value={q} onChange={(e) => setQ(e.target.value)} className={`${inputClass} max-w-md`} />
      </label>
      {error && <p role="alert" className="mb-4 rounded-2xl bg-[#ffe6ec] p-3 text-sm font-semibold text-danger">{error}</p>}
      <Panel className="p-2 sm:p-3">
        {loading && !data ? (
          <div className="space-y-2 p-2">{Array.from({ length: 6 }).map((_, i) => <div key={i} className="skeleton h-16 rounded-2xl" />)}</div>
        ) : list.length === 0 ? (
          <EmptyState text="No products yet. Add your first one!" />
        ) : (
          <ul className="divide-y divide-pink/60">
            {list.map((p) => (
              <li key={p.id} className="flex items-center gap-3 px-2 py-2">
                <button type="button" onClick={() => { setEditing(p); setFormOpen(true); }} className="flex min-w-0 flex-1 items-center gap-3 rounded-2xl text-left hover:bg-pink-soft/60">
                  <span className="h-14 w-14 shrink-0 overflow-hidden rounded-2xl ring-1 ring-pink"><ProductImage product={p} /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-bold">{p.name}</span>
                    <span className="flex flex-wrap gap-x-2 text-xs text-plum-soft">
                      <span>{categoryLabel(p.category)}</span>
                      <span>· {taka(p.price)}</span>
                      <span className={p.stock === 0 ? "font-bold text-danger" : p.stock <= 3 ? "font-bold text-rose" : ""}>· {p.stock} in stock</span>
                      <span>· {p.sold} sold</span>
                      {!p.visible && <span className="font-bold">· Hidden</span>}
                      {p.featured && <span>· ★ Featured</span>}
                    </span>
                  </span>
                </button>
                <button type="button" onClick={() => remove(p)} aria-label={`Delete ${p.name}`} className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-danger hover:bg-[#ffe6ec]">
                  <TrashIcon />
                </button>
              </li>
            ))}
          </ul>
        )}
      </Panel>
      <ProductForm
        open={formOpen}
        product={editing}
        categories={cats}
        onClose={() => setFormOpen(false)}
        onSaved={(saved) => setData((l) => (l ? (l.some((x) => x.id === saved.id) ? l.map((x) => (x.id === saved.id ? saved : x)) : [...l, saved]) : [saved]))}
      />
    </>
  );
}
