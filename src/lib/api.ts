/* One data interface for the whole app. Uses Supabase when configured, otherwise the localStorage demo backend. */
import { demo } from "./demo";
import { SEED_SETTINGS } from "./seed";
import { isDemo, sb } from "./supabase";
import type { User } from "@supabase/supabase-js";
import type { CartLine, CustomRequest, Customer, CustomerInput, Order, Product, ProductInput, Settings, TrackResult } from "./types";

export { isDemo };

function check<T>(res: { data: T; error: { message: string } | null }): T {
  if (res.error) throw new Error(res.error.message);
  return res.data;
}

function mergeSettings(data: Partial<Settings> | null | undefined): Settings {
  const d = data ?? {};
  return {
    ...SEED_SETTINGS,
    ...d,
    delivery: { ...SEED_SETTINGS.delivery, ...(d.delivery ?? {}) },
    contact: { ...SEED_SETTINGS.contact, ...(d.contact ?? {}) },
    faq: Array.isArray(d.faq) ? d.faq : SEED_SETTINGS.faq,
  };
}

function toCustomer(u: User | null | undefined): Customer | null {
  if (!u) return null;
  const m = (u.user_metadata ?? {}) as Record<string, unknown>;
  const str = (v: unknown) => (typeof v === "string" ? v : "");
  return {
    id: u.id,
    email: u.email ?? "",
    name: str(m.full_name) || str(m.name) || (u.email ?? "").split("@")[0],
    avatar: str(m.avatar_url) || str(m.picture),
  };
}

export const api = {
  async getProducts(): Promise<Product[]> {
    if (isDemo) return demo.getProducts();
    return check(await sb().from("products").select("*").eq("visible", true).order("sort").order("created_at", { ascending: false })) as Product[];
  },
  async getSettings(): Promise<Settings> {
    if (isDemo) return demo.getSettings();
    const row = check(await sb().from("settings").select("data").eq("id", 1).maybeSingle()) as { data: Settings } | null;
    return mergeSettings(row?.data);
  },
  async placeOrder(customer: CustomerInput, items: CartLine[]): Promise<{ code: string; total: number }> {
    if (isDemo) return demo.placeOrder(customer, items);
    return check(await sb().rpc("place_order", { customer, items })) as { code: string; total: number };
  },
  async trackOrder(code: string, phone: string): Promise<TrackResult | null> {
    if (isDemo) return demo.trackOrder(code, phone);
    return check(await sb().rpc("track_order", { code: code.trim().toUpperCase(), phone })) as TrackResult | null;
  },
  async addRequest(r: { name: string; phone: string; idea: string; budget: string }) {
    if (isDemo) return demo.addRequest(r);
    check(await sb().from("requests").insert(r));
  },

  // ---------------- customers (Google sign-in) ----------------
  async getCustomer(): Promise<Customer | null> {
    if (isDemo) return demo.getCustomer();
    const { data } = await sb().auth.getSession();
    return toCustomer(data.session?.user);
  },
  /** Subscribe to sign-in / sign-out. Returns an unsubscribe function. */
  onCustomerChange(cb: (c: Customer | null) => void): () => void {
    if (isDemo) return demo.onCustomerChange(cb);
    const { data } = sb().auth.onAuthStateChange((_event, session) => cb(toCustomer(session?.user)));
    return () => data.subscription.unsubscribe();
  },
  /** Redirects to Google, then back to the current page. */
  async signInWithGoogle() {
    if (isDemo) return demo.signInWithGoogle();
    const { error } = await sb().auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}${window.location.pathname}`, queryParams: { prompt: "select_account" } },
    });
    if (error) throw new Error(error.message);
  },
  async signOutCustomer() {
    if (isDemo) return demo.signOutCustomer();
    await sb().auth.signOut();
  },
  async myOrders(): Promise<Order[]> {
    if (isDemo) return demo.myOrders();
    const { data } = await sb().auth.getSession();
    const id = data.session?.user.id;
    if (!id) return [];
    // filter explicitly: an admin can read every order, but "my orders" means mine
    return check(await sb().from("orders").select("*").eq("user_id", id).order("created_at", { ascending: false }).limit(50)) as Order[];
  },

  // ---------------- admin ----------------
  async signIn(email: string, password: string) {
    if (isDemo) return demo.signIn(email, password);
    const { error } = await sb().auth.signInWithPassword({ email, password });
    if (error) throw new Error(error.message === "Invalid login credentials" ? "Wrong email or password." : error.message);
    const admin = await api.getAdmin();
    if (!admin) {
      await sb().auth.signOut();
      throw new Error("This account is not an admin.");
    }
  },
  async signOut() {
    if (isDemo) return demo.signOut();
    await sb().auth.signOut();
  },
  async getAdmin(): Promise<{ email: string } | null> {
    if (isDemo) return demo.getAdmin();
    const { data } = await sb().auth.getSession();
    const user = data.session?.user;
    if (!user) return null;
    const { data: row } = await sb().from("admins").select("user_id").eq("user_id", user.id).maybeSingle();
    return row ? { email: user.email ?? "" } : null;
  },
  async adminProducts(): Promise<Product[]> {
    if (isDemo) return demo.getProducts(true);
    return check(await sb().from("products").select("*").order("sort").order("created_at", { ascending: false })) as Product[];
  },
  async listOrders(): Promise<Order[]> {
    if (isDemo) return demo.listOrders();
    return check(await sb().from("orders").select("*").order("created_at", { ascending: false }).limit(1000)) as Order[];
  },
  async updateOrderStatus(id: string, status: Order["status"]) {
    if (isDemo) return demo.updateOrderStatus(id, status);
    check(await sb().from("orders").update({ status }).eq("id", id));
  },
  async deleteOrder(id: string) {
    if (isDemo) return demo.deleteOrder(id);
    check(await sb().from("orders").delete().eq("id", id));
  },
  async listRequests(): Promise<CustomRequest[]> {
    if (isDemo) return demo.listRequests();
    return check(await sb().from("requests").select("*").order("created_at", { ascending: false }).limit(500)) as CustomRequest[];
  },
  async setRequestDone(id: string, done: boolean) {
    if (isDemo) return demo.setRequestDone(id, done);
    check(await sb().from("requests").update({ done }).eq("id", id));
  },
  async deleteRequest(id: string) {
    if (isDemo) return demo.deleteRequest(id);
    check(await sb().from("requests").delete().eq("id", id));
  },
  async saveProduct(input: ProductInput, id?: string): Promise<Product> {
    if (isDemo) return demo.saveProduct(input, id);
    // never send `sold` from the browser on edit; it is maintained by place_order
    const { sold: _sold, ...payload } = input;
    void _sold;
    if (id) return check(await sb().from("products").update(payload).eq("id", id).select().single()) as Product;
    return check(await sb().from("products").insert(payload).select().single()) as Product;
  },
  async deleteProduct(id: string) {
    if (isDemo) return demo.deleteProduct(id);
    check(await sb().from("products").delete().eq("id", id));
  },
  async uploadImage(blob: Blob): Promise<string> {
    if (isDemo) return demo.uploadImage(blob);
    const path = `${new Date().getFullYear()}/${crypto.randomUUID()}.jpg`;
    const { error } = await sb().storage.from("product-images").upload(path, blob, { contentType: "image/jpeg", cacheControl: "31536000" });
    if (error) throw new Error(error.message);
    return sb().storage.from("product-images").getPublicUrl(path).data.publicUrl;
  },
  async saveSettings(s: Settings) {
    if (isDemo) return demo.saveSettings(s);
    check(await sb().from("settings").update({ data: s }).eq("id", 1));
  },
};
