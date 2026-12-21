import { AccountModal } from "@/components/auth/AccountModal";
import { LoginModal } from "@/components/auth/LoginModal";
import { Checkout } from "@/components/cart/Checkout";
import { Drawer } from "@/components/cart/Drawer";
import { Ambient } from "@/components/fx/Ambient";
import { AnnouncementBar } from "@/components/layout/AnnouncementBar";
import { BottomNav } from "@/components/layout/BottomNav";
import { DemoBanner } from "@/components/layout/DemoBanner";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { QuickView } from "@/components/shop/QuickView";
import { ShopProvider } from "@/lib/store";

export default function ShopLayout({ children }: { children: React.ReactNode }) {
  return (
    <ShopProvider>
      <a href="#main" className="sr-only z-[100] rounded-full bg-white px-4 py-2 font-bold focus:not-sr-only focus:fixed focus:left-3 focus:top-3">
        Skip to content
      </a>
      <Ambient />
      <DemoBanner />
      <AnnouncementBar />
      <Header />
      <main id="main" className="relative">{children}</main>
      <Footer />
      <BottomNav />
      <QuickView />
      <Drawer />
      <Checkout />
      <LoginModal />
      <AccountModal />
    </ShopProvider>
  );
}
