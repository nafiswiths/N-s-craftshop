import type { Product, Settings } from "./types";

/** Same seed data as supabase/schema.sql — used in demo mode. */
export const SEED_SETTINGS: Settings = {
  announcement: "Free gift wrapping on every order this month 🎀 Cash on delivery all over Bangladesh",
  delivery: {
    inside: 70,
    outside: 130,
    inside_label: "Inside Chattogram",
    outside_label: "Outside Chattogram",
    free_above: 0,
  },
  contact: {
    phone: "01700000000",
    whatsapp: "01700000000",
    email: "hello@example.com",
    instagram: "https://instagram.com/",
    facebook: "https://facebook.com/",
  },
  about:
    "Hi, I'm the hands behind nspace_. Every plushie, bouquet, painting and bow here is made slowly, one at a time, at my little desk in Chattogram (usually with a cat sitting on the yarn). I love soft colours, tiny details and making gifts that feel like a hug.\n\nIf you have something special in mind, a pet portrait, a bouquet in your favourite colours or a gift set for someone you love, send me a custom request and we'll make it together.",
  faq: [
    { q: "How do I pay?", a: "Cash on delivery only. You pay the delivery person when your parcel arrives." },
    { q: "How long does delivery take?", a: "Ready-made pieces ship in 2–4 days. Inside Chattogram usually arrives in 1–2 days after shipping, outside Chattogram in 2–4 days." },
    { q: "Can I order something custom?", a: "Yes! Use the custom order form with your idea and budget and I'll reply on WhatsApp. Custom pieces usually take 5–14 days depending on size." },
    { q: "How do I track my order?", a: "Open Track order and enter the order code (like NSP-4F7A2C) and the phone number you used at checkout." },
    { q: "Can I return or exchange?", a: "Because every piece is handmade, returns aren't possible, but if something arrives damaged please message me within 24 hours with a photo and I'll make it right." },
    { q: "How do I care for crochet pieces?", a: "Gently hand wash in cool water with mild soap, press out the water with a towel and let it dry flat. No machine washing please!" },
  ],
};

type Row = [slug: string, name: string, category: string, price: number, old: number | null, stock: number, sold: number, badge: Product["badge"], featured: boolean, description: string, details: string, art: string];

const rows: Row[] = [
  ["mochi-cat-plushie", "Mochi the Cat Plushie", "crochet", 1450, 1650, 6, 24, "bestseller", true,
    "A squishy little crochet cat with a pink bow and tiny embroidered whiskers. Perfect desk buddy or bedtime friend.",
    "Size: about 18 cm tall\nYarn: soft milk-cotton\nSafety eyes, stuffed with hypoallergenic fibre\nHand wash only", "plush-cat"],
  ["forever-tulip-bouquet", "Forever Tulip Bouquet", "crochet", 1850, null, 4, 15, "bestseller", true,
    "Seven crochet tulips in blush, lavender and cream, wrapped in pearl paper with a satin ribbon. They never wilt.",
    "7 stems, about 35 cm tall\nWrapped in pearl-finish paper\nColours can be customised on request", "bouquet-tulip"],
  ["strawberry-shoulder-bag", "Strawberry Shoulder Bag", "crochet", 1250, null, 3, 9, "new", true,
    "A sweet strawberry-shaped bag with a chain-stitch strap. Fits a phone, lip balm and a few secrets.",
    "Size: 16 × 15 cm\nLined inside, magnetic button\nStrap length: 110 cm", "bag-strawberry"],
  ["rose-garden-canvas", "Rose Garden Canvas", "paintings", 2400, 2800, 2, 5, null, true,
    "An acrylic painting of a dreamy rose garden at golden hour, finished with tiny gold leaf highlights.",
    "Size: 12 × 16 inch stretched canvas\nAcrylic and gold leaf\nReady to hang, signed on the back", "canvas-garden"],
  ["moonlit-cat-mini-canvas", "Moonlit Cat Mini Canvas", "paintings", 650, null, 8, 12, "new", false,
    "A tiny painting of a sleepy cat watching the moon from a window full of flowers. Comes with a little easel.",
    "Size: 4 × 4 inch mini canvas\nWooden mini easel included\nAcrylic, varnished", "mini-moon"],
  ["strawberry-cake-mini-canvas", "Strawberry Cake Mini Canvas", "paintings", 600, null, 1, 7, null, false,
    "A sweet slice of strawberry cake painted on a mini canvas. Lovely on a bookshelf or a vanity.",
    "Size: 4 × 4 inch mini canvas\nWooden mini easel included", "mini-cake"],
  ["paw-print-keychain", "Paw Print Keychain", "accessories", 350, null, 15, 31, "bestseller", false,
    "A tiny crochet paw with a pearl charm. Clip it to your keys, bag or pencil case.",
    "Size: about 5 cm\nGold-tone clasp with pearl bead", "keychain-paw"],
  ["pearl-ribbon-hair-bow", "Pearl Ribbon Hair Bow", "accessories", 420, 480, 10, 18, null, true,
    "A soft satin bow trimmed with tiny pearls, on a sturdy alligator clip.",
    "Width: about 11 cm\nSatin ribbon, faux pearls\nAlligator clip", "bow-pearl"],
  ["gingham-scrunchie-bow", "Gingham Bow Scrunchie", "accessories", 300, null, 0, 22, null, false,
    "A pastel gingham scrunchie with a floppy bow. Gentle on hair, very cute in photos.",
    "One size\nCotton gingham, elastic inside", "bow-gingham"],
  ["little-love-gift-box", "Little Love Gift Box", "gift-sets", 1600, 1850, 5, 11, null, true,
    "A ready-to-give box with a mini crochet cat, a pearl hair bow, a paw keychain and a handwritten note.",
    "Includes: mini cat plush, pearl bow, paw keychain, note card\nGift-wrapped with ribbon", "gift-box"],
  ["rose-tea-party-set", "Rose Tea Party Set", "gift-sets", 2600, null, 3, 4, "new", false,
    "A crochet rose bouquet, a mini canvas of your choice and a lace pouch, packed in a keepsake box.",
    "Includes: 3-stem crochet roses, 1 mini canvas, lace pouch\nKeepsake box with satin ribbon", "gift-basket"],
  ["tiny-treats-bundle", "Tiny Treats Bundle", "gift-sets", 850, null, 7, 6, null, false,
    "A small bundle of happiness: a keychain, a scrunchie and a sticker sheet. Lovely for birthdays and best friends.",
    "Includes: 1 keychain, 1 scrunchie, 1 sticker sheet", "gift-mini"],
];

export function seedProducts(): Product[] {
  const now = Date.now();
  return rows.map((r, i) => ({
    id: `00000000-0000-4000-8000-${String(i + 1).padStart(12, "0")}`,
    slug: r[0],
    name: r[1],
    category: r[2],
    price: r[3],
    old_price: r[4],
    stock: r[5],
    sold: r[6],
    badge: r[7],
    featured: r[8],
    visible: true,
    description: r[9],
    details: r[10],
    images: [],
    art: r[11],
    sort: i + 1,
    // stagger creation dates so "newest" sorting is meaningful
    created_at: new Date(now - (rows.length - i) * 86400000).toISOString(),
  }));
}
