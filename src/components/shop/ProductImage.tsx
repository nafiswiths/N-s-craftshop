import { PlaceholderArt } from "../art/PlaceholderArt";
import type { Product } from "@/lib/types";

export function ProductImage({ product, index = 0, className = "", sizes }: { product: Pick<Product, "images" | "art" | "category" | "name">; index?: number; className?: string; sizes?: string }) {
  const src = product.images?.[index];
  if (src) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt={product.name} loading="lazy" decoding="async" sizes={sizes} className={`h-full w-full object-cover ${className}`} />;
  }
  return <PlaceholderArt art={product.art} category={product.category} label={product.name} className={`h-full w-full ${className}`} />;
}
