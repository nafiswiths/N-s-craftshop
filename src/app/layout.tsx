import type { Metadata, Viewport } from "next";
import { Playfair_Display, Pinyon_Script, Manrope, Quicksand } from "next/font/google";
import "./globals.css";
import { Providers } from "./Providers";

const playfair = Playfair_Display({ subsets: ["latin"], weight: ["400", "500", "600"], style: ["normal", "italic"], variable: "--font-playfair", display: "swap" });
const pinyon = Pinyon_Script({ subsets: ["latin"], weight: "400", variable: "--font-pinyon", display: "swap" });
const quicksand = Quicksand({ subsets: ["latin"], weight: "700", variable: "--font-quicksand", display: "swap" });
const manrope = Manrope({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-manrope", display: "swap" });

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");
const description = "Handmade crochet plushies and bouquets, dreamy paintings, hair bows, keychains and gift sets from Chattogram. Cash on delivery across Bangladesh.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "nspace_ · handmade crochet, paintings & gifts", template: "%s · nspace_" },
  description,
  keywords: ["crochet", "handmade", "Bangladesh", "Chattogram", "plushie", "crochet bouquet", "paintings", "mini canvas", "hair bow", "gift set"],
  openGraph: {
    type: "website",
    siteName: "nspace_",
    title: "nspace_ · handmade crochet, paintings & gifts",
    description,
    locale: "en_BD",
  },
  twitter: { card: "summary_large_image", title: "nspace_", description },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#F7C6D9",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${playfair.variable} ${pinyon.variable} ${manrope.variable} ${quicksand.variable}`}>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
