import { Shop } from "@/components/shop/Shop";
import { About, Faq } from "@/components/sections/AboutFaq";
import { CustomOrderForm } from "@/components/sections/CustomOrderForm";
import { Hero } from "@/components/sections/Hero";

export default function Home() {
  return (
    <>
      <Hero />
      <Shop />
      <CustomOrderForm />
      <About />
      <Faq />
    </>
  );
}
