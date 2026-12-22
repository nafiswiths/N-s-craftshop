/* Demo backend: everything lives in this browser's localStorage.
   Mirrors the rules of place_order / track_order in supabase/schema.sql. */
import { normalizePhone } from "./format";
import { SEED_SETTINGS, seedProducts } from "./seed";
import type { CartLine, CustomRequest, Customer, CustomerInput, Order, OrderItem, Product, ProductInput, Settings, TrackResult } from "./types";

const K = {
  products: "nsp_demo_products",
  orders: "nsp_demo_orders",
  requests: "nsp_demo_requests",
  settings: "nsp_demo_settings",
  admin: "nsp_demo_admin",
  customer: "nsp_demo_customer",
};

/* Demo "Sign in with Google": a pretend shopper kept in localStorage. */
const authListeners = new Set<(c: Customer | null) => void>();
function demoCustomer(): Customer | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(K.customer);
    return raw ? (JSON.parse(raw) as Customer) : null;
  } catch {
    return null;
  }
}

const wait = (ms = 250) => new Promise((r) => setTimeout(r, ms));

function read<T>(key: string, fallback: () => T): T {
  if (typeof window === "undefined") return fallback();
  try {
    const raw = localStorage.getItem(key);
    if (raw) return JSON.parse(raw) as T;
  } catch {}
  const v = fallback();
  write(key, v);
  return v;
}
function write(key: string, v: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(v));
  } catch {
    throw new Error("Your browser storage is full. In demo mode photos are stored in the browser — try a smaller photo.");
  }
}
const uid = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : "xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx".replace(/x/g, () => ((Math.random() * 16) | 0).toString(16));

export const demo = {
  async getProducts(includeHidden = false): Promise<Product[]> {
    await wait(350);
    const all = read(K.products, seedProducts);
    return includeHidden ? all : all.filter((p) => p.visible);
  },
  async getSettings(): Promise<Settings> {
    await wait(100);
    return { ...SEED_SETTINGS, ...read(K.settings, () => SEED_SETTINGS) };
  },

  async placeOrder(c: CustomerInput, items: CartLine[]): Promise<{ code: string; total: number }> {
    await wait(700);
    const me = demoCustomer();
    if (!me) throw new Error("LOGIN_REQUIRED");
    const name = c.name.trim();
    const phone = normalizePhone(c.phone);
    if (name.length < 2 || name.length > 80) throw new Error("INVALID_NAME");
    if (!phone) throw new Error("INVALID_PHONE");
    if (c.address.trim().length < 8 || c.address.length > 400) throw new Error("INVALID_ADDRESS");
    if (c.area.length > 80) throw new Error("INVALID_AREA");
    if (c.note.length > 500) throw new Error("INVALID_NOTE");
    if (c.zone !== "inside" && c.zone !== "outside") throw new Error("INVALID_ZONE");
    if (!items.length) throw new Error("EMPTY_CART");
    if (items.length > 30) throw new Error("TOO_MANY_ITEMS");

    const merged = new Map<string, number>();
    for (const l of items) {
      if (!Number.isInteger(l.qty) || l.qty < 0) throw new Error("INVALID_ITEMS");
      merged.set(l.id, (merged.get(l.id) ?? 0) + l.qty);
    }
    const products = read(K.products, seedProducts);
    const lines: OrderItem[] = [];
    let subtotal = 0;
    for (const [id, qty] of merged) {
      const p = products.find((x) => x.id === id);
      if (!p || !p.visible) throw new Error("PRODUCT_UNAVAILABLE");
      if (qty < 1 || qty > 20) throw new Error("INVALID_QTY");
      if (p.stock < qty) throw new Error(`OUT_OF_STOCK:${p.name}`);
    }
    for (const [id, qty] of merged) {
      const p = products.find((x) => x.id === id)!;
      p.stock -= qty;
      p.sold += qty;
      subtotal += p.price * qty;
      lines.push({ product_id: p.id, name: p.name, price: p.price, qty, image: p.images[0] ?? "", art: p.art ?? "" });
    }
    const s = await demo.getSettings();
    let delivery = c.zone === "inside" ? s.delivery.inside : s.delivery.outside;
    if (s.delivery.free_above > 0 && subtotal >= s.delivery.free_above) delivery = 0;

    const orders = read<Order[]>(K.orders, () => []);
    let code = "";
    do code = "NSP-" + uid().replace(/-/g, "").slice(0, 6).toUpperCase();
    while (orders.some((o) => o.code === code));

    const now = new Date().toISOString();
    orders.unshift({
      id: uid(), code, user_id: me.id, customer_name: name, phone, address: c.address.trim(), area: c.area.trim(), note: c.note.trim(),
      zone: c.zone, items: lines, subtotal, delivery, total: subtotal + delivery, status: "placed", created_at: now, updated_at: now,
    });
    write(K.products, products);
    write(K.orders, orders);
    return { code, total: subtotal + delivery };
  },

  async trackOrder(code: string, phone: string): Promise<TrackResult | null> {
    await wait(500);
    const p = normalizePhone(phone);
    const o = read<Order[]>(K.orders, () => []).find((x) => x.code === code.trim().toUpperCase() && x.phone === p);
    if (!o) return null;
    return { status: o.status, created_at: o.created_at, updated_at: o.updated_at, items: o.items.map((i) => ({ name: i.name, qty: i.qty })) };
  },

  async addRequest(r: { name: string; phone: string; idea: string; budget: string }) {
    await wait(500);
    const list = read<CustomRequest[]>(K.requests, () => []);
    list.unshift({ id: uid(), ...r, done: false, created_at: new Date().toISOString() });
    write(K.requests, list);
  },

  // ---------- customers ----------
  async getCustomer(): Promise<Customer | null> {
    return demoCustomer();
  },
  onCustomerChange(cb: (c: Customer | null) => void) {
    authListeners.add(cb);
    return () => {
      authListeners.delete(cb);
    };
  },
  async signInWithGoogle() {
    await wait(500);
    const c: Customer = { id: "00000000-0000-4000-9000-000000000001", email: "shopper@example.com", name: "Demo Shopper", avatar: "" };
    localStorage.setItem(K.customer, JSON.stringify(c));
    authListeners.forEach((f) => f(c));
  },
  async signOutCustomer() {
    localStorage.removeItem(K.customer);
    authListeners.forEach((f) => f(null));
  },
  async myOrders(): Promise<Order[]> {
    await wait(250);
    const me = demoCustomer();
    if (!me) return [];
    return read<Order[]>(K.orders, () => []).filter((o) => o.user_id === me.id);
  },

  // ---------- admin ----------
  async signIn(email: string, password: string) {
    await wait(400);
    if (password !== "demo") throw new Error("Demo mode: use any email with the password “demo”.");
    localStorage.setItem(K.admin, email || "demo@nspace");
  },
  async signOut() {
    localStorage.removeItem(K.admin);
  },
  async getAdmin(): Promise<{ email: string } | null> {
    if (typeof window === "undefined") return null;
    const e = localStorage.getItem(K.admin);
    return e ? { email: e } : null;
  },
  async listOrders(): Promise<Order[]> {
    await wait(200);
    return read<Order[]>(K.orders, () => []);
  },
  async updateOrderStatus(id: string, status: Order["status"]) {
    const list = read<Order[]>(K.orders, () => []);
    const o = list.find((x) => x.id === id);
    if (o) {
      o.status = status;
      o.updated_at = new Date().toISOString();
    }
    write(K.orders, list);
  },
  async deleteOrder(id: string) {
    write(K.orders, read<Order[]>(K.orders, () => []).filter((x) => x.id !== id));
  },
  async listRequests(): Promise<CustomRequest[]> {
    await wait(200);
    return read<CustomRequest[]>(K.requests, () => []);
  },
  async setRequestDone(id: string, done: boolean) {
    const list = read<CustomRequest[]>(K.requests, () => []);
    const r = list.find((x) => x.id === id);
    if (r) r.done = done;
    write(K.requests, list);
  },
  async deleteRequest(id: string) {
    write(K.requests, read<CustomRequest[]>(K.requests, () => []).filter((x) => x.id !== id));
  },
  async saveProduct(input: ProductInput, id?: string): Promise<Product> {
    await wait(300);
    const list = read(K.products, seedProducts);
    if (list.some((p) => p.slug === input.slug && p.id !== id)) throw new Error("duplicate key value violates unique constraint (slug)");
    let saved: Product;
    if (id) {
      const i = list.findIndex((p) => p.id === id);
      saved = { ...list[i], ...input, updated_at: new Date().toISOString() };
      list[i] = saved;
    } else {
      saved = { ...input, id: uid(), sold: input.sold ?? 0, created_at: new Date().toISOString() };
      list.push(saved);
    }
    write(K.products, list);
    return saved;
  },
  async deleteProduct(id: string) {
    write(K.products, read(K.products, seedProducts).filter((p) => p.id !== id));
  },
  async uploadImage(blob: Blob): Promise<string> {
    return await new Promise((res, rej) => {
      const r = new FileReader();
      r.onload = () => res(String(r.result));
      r.onerror = () => rej(r.error);
      r.readAsDataURL(blob);
    });
  },
  async saveSettings(s: Settings) {
    await wait(300);
    write(K.settings, s);
  },
  reset() {
    Object.values(K).forEach((k) => localStorage.removeItem(k));
  },
};
