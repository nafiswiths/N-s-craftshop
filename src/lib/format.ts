const nf = new Intl.NumberFormat("en-IN");

/** ৳1,450 style price formatting (en-IN grouping). */
export function taka(n: number): string {
  return `৳${nf.format(Math.round(n || 0))}`;
}

export function num(n: number): string {
  return nf.format(n || 0);
}

/** Normalise a Bangladeshi mobile number to 01XXXXXXXXX, or null if invalid. Mirrors normalize_bd_phone() in SQL. */
export function normalizePhone(input: string): string | null {
  let d = (input || "").replace(/[^0-9+]/g, "");
  if (d.startsWith("+880")) d = "0" + d.slice(4);
  else if (d.startsWith("880") && d.length === 13) d = "0" + d.slice(3);
  return /^01[3-9]\d{8}$/.test(d) ? d : null;
}

/** 01XXXXXXXXX → 8801XXXXXXXXX for wa.me links */
export function waNumber(phone: string): string {
  const p = normalizePhone(phone);
  if (p) return "88" + p;
  return (phone || "").replace(/\D/g, "");
}

export function waLink(phone: string, text?: string): string {
  const base = `https://wa.me/${waNumber(phone)}`;
  return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}

export function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleString("en-GB", {
      day: "numeric",
      month: "short",
      hour: "numeric",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}

export function slugify(s: string): string {
  return (
    s
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 70) || "item"
  );
}

const CATEGORY_LABELS: Record<string, string> = {
  crochet: "Crochet",
  paintings: "Paintings",
  accessories: "Accessories",
  "gift-sets": "Gift sets",
};
const CATEGORY_ORDER = ["crochet", "paintings", "accessories", "gift-sets"];

export function categoryLabel(slug: string): string {
  return (
    CATEGORY_LABELS[slug] ??
    slug.replace(/-/g, " ").replace(/^\w/, (c) => c.toUpperCase())
  );
}

export function sortCategories(slugs: string[]): string[] {
  return [...new Set(slugs)].sort((a, b) => {
    const ia = CATEGORY_ORDER.indexOf(a);
    const ib = CATEGORY_ORDER.indexOf(b);
    return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib) || a.localeCompare(b);
  });
}

export const STATUS_STEPS = ["placed", "confirmed", "making", "shipping", "delivered"] as const;
export const STATUS_LABELS: Record<string, string> = {
  placed: "Order placed",
  confirmed: "Confirmed",
  making: "Being made",
  shipping: "On the way",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

/** Map a database/RPC error to a friendly sentence. */
export function friendlyError(e: unknown): string {
  const msg = e instanceof Error ? e.message : typeof e === "object" && e && "message" in e ? String((e as { message: unknown }).message) : String(e);
  if (msg.startsWith("OUT_OF_STOCK:")) return `Sorry, we don't have enough “${msg.slice(13).trim()}” left. Please lower the quantity.`;
  const map: Record<string, string> = {
    LOGIN_REQUIRED: "Please sign in to place your order.",
    INVALID_NAME: "Please enter your name.",
    INVALID_PHONE: "Please enter a valid Bangladeshi mobile number (01XXXXXXXXX).",
    INVALID_ADDRESS: "Please enter your full address so we can find you.",
    INVALID_AREA: "Area name is too long.",
    INVALID_NOTE: "Your note is a little too long (max 500 characters).",
    INVALID_ZONE: "Please choose a delivery zone.",
    EMPTY_CART: "Your bag is empty.",
    TOO_MANY_ITEMS: "That's a lot of items! Please message us for bulk orders.",
    INVALID_ITEMS: "Something in your bag looks off. Please refresh and try again.",
    INVALID_QTY: "You can order 1 to 20 of each item.",
    PRODUCT_UNAVAILABLE: "One of the items in your bag is no longer available. Please remove it and try again.",
    TOO_MANY_ORDERS: "You've placed several orders just now. Please wait a little or message us on WhatsApp.",
  };
  for (const k of Object.keys(map)) if (msg.includes(k)) return map[k];
  if (/fetch|network|Failed to/i.test(msg)) return "We couldn't reach the shop. Please check your connection and try again.";
  return "Something went wrong. Please try again in a moment.";
}
