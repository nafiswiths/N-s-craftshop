import type { Product } from "@/lib/types";

export function Badges({ p, className = "" }: { p: Product; className?: string }) {
  const tags: { text: string; cls: string }[] = [];
  if (p.stock <= 0) tags.push({ text: "Sold out", cls: "bg-plum text-pink-soft" });
  else {
    if (p.badge === "new") tags.push({ text: "New", cls: "bg-mint text-plum ring-1 ring-mint-deep" });
    if (p.badge === "bestseller") tags.push({ text: "Bestseller", cls: "bg-peach text-plum ring-1 ring-[#f3b892]" });
    if (p.stock <= 3) tags.push({ text: `Only ${p.stock} left`, cls: "bg-white text-rose ring-1 ring-pink-deep" });
  }
  if (!tags.length) return null;
  return (
    <div className={`flex flex-wrap gap-1 ${className}`}>
      {tags.map((t) => (
        <span key={t.text} className={`rounded-full px-2.5 py-1 text-[11px] font-bold leading-none shadow-sm ${t.cls}`}>{t.text}</span>
      ))}
    </div>
  );
}
