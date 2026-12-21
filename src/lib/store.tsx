"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { api } from "./api";
import { SEED_SETTINGS } from "./seed";
import type { CartLine, Customer, Product, Settings } from "./types";
import { flyToCart } from "@/components/fx/FlyToCart";
import { useToast } from "@/components/ui/Toast";

type DrawerTab = "bag" | "wishlist";

interface ShopState {
  products: Product[] | null;
  productsError: string | null;
  reloadProducts: () => void;
  settings: Settings;
  byId: Map<string, Product>;

  cart: CartLine[];
  cartCount: number;
  subtotal: number;
  addToCart: (p: Product, qty?: number, from?: HTMLElement | null) => boolean;
  setQty: (id: string, qty: number) => void;
  removeFromCart: (id: string) => void;
  clearCart: () => void;

  wishlist: string[];
  toggleWish: (id: string) => boolean;

  drawer: DrawerTab | null;
  openDrawer: (tab: DrawerTab) => void;
  closeDrawer: () => void;

  quickView: Product | null;
  setQuickView: (p: Product | null) => void;
  checkoutOpen: boolean;
  setCheckoutOpen: (v: boolean) => void;
  searchOpen: boolean;
  setSearchOpen: (v: boolean) => void;

  bump: number;

  /** signed-in shopper, null when signed out; authReady is false until we know */
  customer: Customer | null;
  authReady: boolean;
  loginOpen: boolean;
  setLoginOpen: (v: boolean) => void;
  accountOpen: boolean;
  setAccountOpen: (v: boolean) => void;
  /** Opens checkout, or asks the shopper to sign in first and continues afterwards. */
  startCheckout: () => void;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
}

const Ctx = createContext<ShopState | null>(null);

export function useShop() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useShop outside ShopProvider");
  return c;
}

const AFTER_LOGIN_KEY = "nsp_after_login";
const CART_KEY = "nsp_cart";
const WISH_KEY = "nsp_wishlist";

function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function ShopProvider({ children }: { children: ReactNode }) {
  const toast = useToast();
  const [products, setProducts] = useState<Product[] | null>(null);
  const [productsError, setProductsError] = useState<string | null>(null);
  const [settings, setSettings] = useState<Settings>(SEED_SETTINGS);
  const [cart, setCart] = useState<CartLine[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [drawer, setDrawer] = useState<DrawerTab | null>(null);
  const [quickView, setQuickView] = useState<Product | null>(null);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [bump, setBump] = useState(0);
  const [reloadKey, setReloadKey] = useState(0);
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);

  // who is signed in (also picks up the session when Google redirects back)
  useEffect(() => {
    let alive = true;
    const resume = (c: Customer | null) => {
      if (!c) return;
      let intent: string | null = null;
      try {
        intent = sessionStorage.getItem(AFTER_LOGIN_KEY);
        sessionStorage.removeItem(AFTER_LOGIN_KEY);
      } catch {}
      setLoginOpen(false);
      if (intent === "checkout") window.setTimeout(() => setCheckoutOpen(true), 150);
    };
    api
      .getCustomer()
      .then((c) => {
        if (!alive) return;
        setCustomer(c);
        setAuthReady(true);
        resume(c);
      })
      .catch(() => alive && setAuthReady(true));
    const off = api.onCustomerChange((c) => {
      if (!alive) return;
      setCustomer(c);
      setAuthReady(true);
      resume(c);
    });
    return () => {
      alive = false;
      off();
    };
  }, []);

  const startCheckout = useCallback(() => {
    if (customer) {
      setCheckoutOpen(true);
      return;
    }
    try {
      sessionStorage.setItem(AFTER_LOGIN_KEY, "checkout");
    } catch {}
    setLoginOpen(true);
  }, [customer]);

  const signInWithGoogle = useCallback(async () => {
    try {
      await api.signInWithGoogle();
    } catch {
      toast("Google sign-in isn't available right now. Please try again.", "error");
    }
  }, [toast]);

  const signOut = useCallback(async () => {
    await api.signOutCustomer();
    setAccountOpen(false);
    setCheckoutOpen(false);
    toast("You're signed out", "info");
  }, [toast]);

  useEffect(() => {
    const c = load<CartLine[]>(CART_KEY, []);
    const w = load<string[]>(WISH_KEY, []);
    setCart(Array.isArray(c) ? c.filter((l) => l && typeof l.id === "string" && l.qty > 0) : []);
    setWishlist(Array.isArray(w) ? w.filter((x) => typeof x === "string") : []);
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) localStorage.setItem(CART_KEY, JSON.stringify(cart));
  }, [cart, hydrated]);
  useEffect(() => {
    if (hydrated) localStorage.setItem(WISH_KEY, JSON.stringify(wishlist));
  }, [wishlist, hydrated]);

  // keep tabs in sync
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === CART_KEY) setCart(load(CART_KEY, []));
      if (e.key === WISH_KEY) setWishlist(load(WISH_KEY, []));
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  useEffect(() => {
    let alive = true;
    setProductsError(null);
    api
      .getProducts()
      .then((p) => alive && setProducts(p))
      .catch(() => alive && setProductsError("We couldn't load the shop right now."));
    api
      .getSettings()
      .then((s) => alive && setSettings(s))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [reloadKey]);

  const byId = useMemo(() => new Map((products ?? []).map((p) => [p.id, p])), [products]);

  // drop lines for products that no longer exist, clamp to stock
  useEffect(() => {
    if (!products) return;
    setCart((c) => {
      const next = c
        .filter((l) => byId.has(l.id) && byId.get(l.id)!.stock > 0)
        .map((l) => ({ ...l, qty: Math.min(l.qty, byId.get(l.id)!.stock, 20) }));
      return JSON.stringify(next) === JSON.stringify(c) ? c : next;
    });
  }, [products, byId]);

  const addToCart = useCallback(
    (p: Product, qty = 1, from?: HTMLElement | null) => {
      const existing = cart.find((l) => l.id === p.id)?.qty ?? 0;
      const max = Math.min(p.stock, 20);
      if (p.stock <= 0) {
        toast("Sorry, this one is sold out", "error");
        return false;
      }
      if (existing + qty > max) {
        toast(`Only ${p.stock} available`, "info");
        if (existing >= max) return false;
        qty = max - existing;
      }
      setCart((c) => {
        const i = c.findIndex((l) => l.id === p.id);
        if (i < 0) return [...c, { id: p.id, qty }];
        const n = [...c];
        n[i] = { ...n[i], qty: n[i].qty + qty };
        return n;
      });
      if (from) flyToCart(from);
      window.setTimeout(() => setBump((b) => b + 1), from ? 600 : 0);
      toast(`Added ${p.name} to your bag`);
      return true;
    },
    [cart, toast],
  );

  const setQty = useCallback(
    (id: string, qty: number) => {
      const max = Math.min(byId.get(id)?.stock ?? 20, 20);
      setCart((c) => c.map((l) => (l.id === id ? { ...l, qty: Math.max(1, Math.min(qty, max)) } : l)));
    },
    [byId],
  );
  const removeFromCart = useCallback((id: string) => setCart((c) => c.filter((l) => l.id !== id)), []);
  const clearCart = useCallback(() => setCart([]), []);

  const toggleWish = useCallback(
    (id: string) => {
      const has = wishlist.includes(id);
      setWishlist((w) => (has ? w.filter((x) => x !== id) : [...w, id]));
      toast(has ? "Removed from wishlist" : "Saved to your wishlist", has ? "info" : "success");
      return !has;
    },
    [wishlist, toast],
  );

  const cartCount = cart.reduce((s, l) => s + l.qty, 0);
  const subtotal = cart.reduce((s, l) => s + (byId.get(l.id)?.price ?? 0) * l.qty, 0);

  const value: ShopState = {
    products,
    productsError,
    reloadProducts: () => setReloadKey((k) => k + 1),
    settings,
    byId,
    cart,
    cartCount,
    subtotal,
    addToCart,
    setQty,
    removeFromCart,
    clearCart,
    wishlist,
    toggleWish,
    drawer,
    openDrawer: (t) => setDrawer(t),
    closeDrawer: () => setDrawer(null),
    quickView,
    setQuickView,
    checkoutOpen,
    setCheckoutOpen,
    searchOpen,
    setSearchOpen,
    bump,
    customer,
    authReady,
    loginOpen,
    setLoginOpen: (v) => {
      setLoginOpen(v);
      if (!v) {
        try {
          sessionStorage.removeItem(AFTER_LOGIN_KEY);
        } catch {}
      }
    },
    accountOpen,
    setAccountOpen,
    startCheckout,
    signInWithGoogle,
    signOut,
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
