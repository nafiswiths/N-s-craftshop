export type Badge = "new" | "bestseller" | null;

export interface Product {
  id: string;
  slug: string;
  name: string;
  category: string;
  price: number;
  old_price: number | null;
  stock: number;
  sold: number;
  badge: Badge;
  featured: boolean;
  visible: boolean;
  description: string;
  details: string;
  images: string[];
  art: string | null;
  sort: number;
  created_at: string;
  updated_at?: string;
}

export type OrderStatus = "placed" | "confirmed" | "making" | "shipping" | "delivered" | "cancelled";
export type Zone = "inside" | "outside";

export interface OrderItem {
  product_id: string;
  name: string;
  price: number;
  qty: number;
  image: string;
  art?: string;
}

export interface Order {
  id: string;
  code: string;
  user_id?: string | null;
  customer_name: string;
  phone: string;
  address: string;
  area: string;
  note: string;
  zone: Zone;
  items: OrderItem[];
  subtotal: number;
  delivery: number;
  total: number;
  status: OrderStatus;
  created_at: string;
  updated_at: string;
}

export interface CustomRequest {
  id: string;
  name: string;
  phone: string;
  idea: string;
  budget: string;
  done: boolean;
  created_at: string;
}

export interface FaqItem {
  q: string;
  a: string;
}

export interface Settings {
  announcement: string;
  delivery: {
    inside: number;
    outside: number;
    inside_label: string;
    outside_label: string;
    free_above: number;
  };
  contact: {
    phone: string;
    whatsapp: string;
    email: string;
    instagram: string;
    facebook: string;
  };
  about: string;
  faq: FaqItem[];
}

export interface CustomerInput {
  name: string;
  phone: string;
  address: string;
  area: string;
  note: string;
  zone: Zone;
}

export interface CartLine {
  id: string;
  qty: number;
}

export interface TrackResult {
  status: OrderStatus;
  created_at: string;
  updated_at: string;
  items: { name: string; qty: number }[];
}

export type ProductInput = Omit<Product, "id" | "created_at" | "updated_at" | "sold"> & { sold?: number };

/** A signed-in shopper (Google account). */
export interface Customer {
  id: string;
  email: string;
  name: string;
  avatar: string;
}
