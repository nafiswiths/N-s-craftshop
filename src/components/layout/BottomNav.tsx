"use client";

import Link from "next/link";
import { useShop } from "@/lib/store";
import { BagIcon, HeartIcon, HomeIcon, SearchIcon, ShopIcon } from "../ui/Icons";
import { CountBadge } from "./Header";

export function BottomNav() {
  const { cartCount, wishlist, openDrawer, setSearchOpen, bump } = useShop();
  const item = "relative flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 text-[11px] font-semibold text-plum";
  return (
    <nav aria-label="Quick" className="safe-bottom fixed inset-x-0 bottom-0 z-40 border-t border-gold/30 bg-cream/95 backdrop-blur-md md:hidden">
      <ul className="flex">
        <li className="flex flex-1"><Link href="/" className={item}><HomeIcon />Home</Link></li>
        <li className="flex flex-1"><Link href="/#shop" className={item}><ShopIcon />Shop</Link></li>
        <li className="flex flex-1"><button type="button" className={item} onClick={() => setSearchOpen(true)}><SearchIcon />Search</button></li>
        <li className="flex flex-1">
          <button type="button" className={item} onClick={() => openDrawer("wishlist")} aria-label={`Wishlist, ${wishlist.length} items`}>
            <span className="relative"><HeartIcon /><CountBadge n={wishlist.length} /></span>Wishlist
          </button>
        </li>
        <li className="flex flex-1">
          <button type="button" className={item} onClick={() => openDrawer("bag")} data-cart-target aria-label={`Bag, ${cartCount} items`}>
            <span className="relative"><BagIcon /><CountBadge n={cartCount} bump={bump} /></span>Bag
          </button>
        </li>
      </ul>
    </nav>
  );
}
