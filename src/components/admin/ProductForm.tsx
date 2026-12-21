"use client";

import { useEffect, useRef, useState } from "react";
import { api } from "@/lib/api";
import { categoryLabel, friendlyError, slugify } from "@/lib/format";
import { resizeImage } from "@/lib/image";
import type { Product, ProductInput } from "@/lib/types";
import { PlaceholderArt } from "../art/PlaceholderArt";
import { Field, inputClass } from "../ui/Field";
import { TrashIcon } from "../ui/Icons";
import { CloseButton, Modal } from "../ui/Modal";
import { useToast } from "../ui/Toast";

const DEFAULT_CATS = ["crochet", "paintings", "accessories", "gift-sets"];

const empty = (): ProductInput => ({
  slug: "", name: "", category: "crochet", price: 0, old_price: null, stock: 1, badge: null,
  featured: false, visible: true, description: "", details: "", images: [], art: null, sort: 100,
});

export function ProductForm({ open, product, categories, onClose, onSaved }: {
  open: boolean; product: Product | null; categories: string[]; onClose: () => void; onSaved: (p: Product) => void;
}) {
  const toast = useToast();
  const [f, setF] = useState<ProductInput>(empty());
  const [err, setErr] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(0);
  const [newCat, setNewCat] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setErr({});
    setNewCat("");
    if (product) {
      const { id: _i, created_at: _c, updated_at: _u, ...rest } = product;
      void _i; void _c; void _u;
      setF(rest);
    } else setF(empty());
  }, [open, product]);

  const set = <K extends keyof ProductInput>(k: K, v: ProductInput[K]) => setF((x) => ({ ...x, [k]: v }));
  const cats = [...new Set([...DEFAULT_CATS, ...categories])];

  const onFiles = async (files: FileList | null) => {
    if (!files?.length) return;
    const list = Array.from(files).slice(0, 10);
    setUploading(list.length);
    for (const file of list) {
      try {
        const blob = await resizeImage(file, 1400, 0.85);
        const url = await api.uploadImage(blob);
        setF((x) => ({ ...x, images: [...x.images, url] }));
      } catch (e) {
        toast(e instanceof Error ? e.message : "Upload failed", "error");
      } finally {
        setUploading((n) => n - 1);
      }
    }
    if (fileRef.current) fileRef.current.value = "";
  };

  const move = (i: number, dir: -1 | 1) =>
    setF((x) => {
      const imgs = [...x.images];
      const j = i + dir;
      if (j < 0 || j >= imgs.length) return x;
      [imgs[i], imgs[j]] = [imgs[j], imgs[i]];
      return { ...x, images: imgs };
    });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const category = f.category === "__new" ? slugify(newCat) : f.category;
    const x: Record<string, string> = {};
    if (!f.name.trim()) x.name = "Name is required.";
    if (!(f.price > 0)) x.price = "Price must be more than 0.";
    if (f.old_price !== null && f.old_price <= f.price) x.old_price = "Old price should be higher than the price (or leave empty).";
    if (f.stock < 0 || !Number.isInteger(f.stock)) x.stock = "Stock must be 0 or more.";
    if (f.category === "__new" && category.length < 2) x.category = "Type a category name.";
    setErr(x);
    if (Object.keys(x).length) return;
    setBusy(true);
    try {
      const payload: ProductInput = { ...f, category, name: f.name.trim(), slug: f.slug || `${slugify(f.name)}-${Math.random().toString(36).slice(2, 6)}` };
      const saved = await api.saveProduct(payload, product?.id);
      onSaved(saved);
      toast(product ? "Product updated" : "Product added");
      onClose();
    } catch (e2) {
      const m = e2 instanceof Error ? e2.message : "";
      toast(m.includes("slug") ? "Another product already uses that link name." : friendlyError(e2), "error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} labelledBy="pf-title" className="w-full sm:max-w-2xl">
      <form onSubmit={submit} noValidate className="card-frame max-h-[94dvh] overflow-y-auto rounded-t-[2rem] p-5 sm:rounded-[2rem] sm:p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 id="pf-title" className="text-3xl">{product ? "Edit product" : "New product"}</h2>
          <CloseButton onClick={onClose} />
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="sm:col-span-2"><Field label="Name" required value={f.name} onChange={(e) => set("name", e.target.value)} error={err.name} maxLength={120} /></div>
          <div>
            <label htmlFor="pf-cat" className="mb-1 block text-sm font-bold">Category</label>
            <select id="pf-cat" value={f.category} onChange={(e) => set("category", e.target.value)} className={inputClass}>
              {cats.map((c) => <option key={c} value={c}>{categoryLabel(c)}</option>)}
              <option value="__new">+ New category…</option>
            </select>
            {f.category === "__new" && <div className="mt-2"><Field label="New category name" value={newCat} onChange={(e) => setNewCat(e.target.value)} error={err.category} maxLength={40} /></div>}
          </div>
          <div>
            <label htmlFor="pf-badge" className="mb-1 block text-sm font-bold">Badge</label>
            <select id="pf-badge" value={f.badge ?? ""} onChange={(e) => set("badge", (e.target.value || null) as ProductInput["badge"])} className={inputClass}>
              <option value="">None</option>
              <option value="new">New</option>
              <option value="bestseller">Bestseller</option>
            </select>
          </div>
          <Field label="Price (৳)" required type="number" inputMode="numeric" min={1} value={f.price || ""} onChange={(e) => set("price", Math.round(Number(e.target.value)))} error={err.price} />
          <Field label="Old price (৳)" type="number" inputMode="numeric" min={1} hint="Shown crossed out. Leave empty for none." value={f.old_price ?? ""} onChange={(e) => set("old_price", e.target.value ? Math.round(Number(e.target.value)) : null)} error={err.old_price} />
          <Field label="Stock" required type="number" inputMode="numeric" min={0} value={f.stock} onChange={(e) => set("stock", Math.max(0, Math.round(Number(e.target.value))))} error={err.stock} />
          <Field label="Sort order" type="number" inputMode="numeric" hint="Lower numbers show first in Featured." value={f.sort} onChange={(e) => set("sort", Math.round(Number(e.target.value)))} />
          <div className="flex flex-wrap gap-4 sm:col-span-2">
            {(["featured", "visible"] as const).map((k) => (
              <label key={k} className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full bg-white px-4 text-sm font-bold ring-1 ring-pink">
                <input type="checkbox" checked={f[k]} onChange={(e) => set(k, e.target.checked)} className="h-5 w-5 accent-[#D9668F]" />
                {k === "featured" ? "Featured" : "Visible in shop"}
              </label>
            ))}
          </div>
          <div className="sm:col-span-2"><Field label="Description" textarea rows={3} value={f.description} onChange={(e) => set("description", e.target.value)} maxLength={4000} /></div>
          <div className="sm:col-span-2"><Field label="Details" textarea rows={3} hint="One detail per line (size, materials, care…)." value={f.details} onChange={(e) => set("details", e.target.value)} maxLength={4000} /></div>
        </div>

        <fieldset className="mt-4">
          <legend className="text-sm font-bold">Photos <span className="font-normal text-plum-soft">· first photo is the cover</span></legend>
          <ul className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-4">
            {f.images.map((src, i) => (
              <li key={src + i} className="relative overflow-hidden rounded-2xl ring-1 ring-pink">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt={`Photo ${i + 1}`} className="aspect-square w-full object-cover" />
                {i === 0 && <span className="absolute left-1 top-1 rounded-full bg-white px-2 py-0.5 text-[10px] font-bold">Cover</span>}
                <div className="absolute inset-x-0 bottom-0 flex justify-between bg-white/85 p-0.5">
                  <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label={`Move photo ${i + 1} left`} className="h-11 w-9 font-bold disabled:opacity-30">‹</button>
                  <button type="button" onClick={() => set("images", f.images.filter((_, j) => j !== i))} aria-label={`Remove photo ${i + 1}`} className="flex h-11 w-9 items-center justify-center text-danger"><TrashIcon size={16} /></button>
                  <button type="button" onClick={() => move(i, 1)} disabled={i === f.images.length - 1} aria-label={`Move photo ${i + 1} right`} className="h-11 w-9 font-bold disabled:opacity-30">›</button>
                </div>
              </li>
            ))}
            {Array.from({ length: Math.max(0, uploading) }).map((_, i) => <li key={`u${i}`} className="skeleton aspect-square rounded-2xl" aria-label="Uploading" />)}
            <li>
              <label className="flex aspect-square cursor-pointer flex-col items-center justify-center gap-1 rounded-2xl border-2 border-dashed border-pink-deep bg-pink-soft/50 text-center text-xs font-bold hover:bg-pink-soft focus-within:ring-2 focus-within:ring-rose">
                <span className="text-2xl" aria-hidden="true">+</span> Add photos
                <input ref={fileRef} type="file" accept="image/*" multiple className="sr-only" onChange={(e) => onFiles(e.target.files)} />
              </label>
            </li>
          </ul>
          {f.images.length === 0 && f.art && (
            <div className="mt-2 flex items-center gap-2 text-xs text-plum-soft">
              <span className="h-10 w-10 overflow-hidden rounded-xl"><PlaceholderArt art={f.art} category={f.category} /></span>
              Showing the placeholder drawing until you add a photo.
            </div>
          )}
          <p className="mt-1 text-xs text-plum-soft">Photos are resized to about 1400px before uploading.</p>
        </fieldset>

        <button type="submit" disabled={busy || uploading > 0} className="btn-primary mt-5 min-h-12 w-full rounded-full font-bold disabled:opacity-70">
          {busy ? "Saving…" : uploading > 0 ? "Uploading photos…" : product ? "Save changes" : "Add product"}
        </button>
      </form>
    </Modal>
  );
}
