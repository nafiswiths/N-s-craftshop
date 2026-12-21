"use client";

import { motion, useReducedMotion } from "framer-motion";
import { CatHero, PawPrint } from "../art/Cats";
import { Cameo, Sparkle } from "../art/Ornaments";

export function Hero() {
  const reduce = useReducedMotion();
  const rise = (d: number) => (reduce ? {} : { initial: { opacity: 0, y: 24 }, animate: { opacity: 1, y: 0 }, transition: { delay: d, duration: 0.7, ease: [0.22, 1, 0.36, 1] as const } });
  return (
    <section aria-labelledby="hero-title" className="relative z-10 mx-auto grid max-w-6xl items-center gap-8 px-5 pb-6 pt-6 md:grid-cols-[1.1fr_1fr] md:pt-12">
      {/* soft polka layer behind the text and the cameo, full width, fading out at the edges */}
      <div
        aria-hidden="true"
        className="polka polka-soft pointer-events-none absolute inset-y-0 left-1/2 -z-10 w-screen -translate-x-1/2 [mask-image:linear-gradient(to_bottom,transparent,#000_12%,#000_80%,transparent)]"
      />
      <div className="order-2 text-center md:order-1 md:text-left">
        <motion.p {...rise(0.05)} className="font-script text-3xl text-rose sm:text-4xl">handmade with love in Chattogram</motion.p>
        <motion.h1 {...rise(0.15)} id="hero-title" className="mt-1 text-5xl leading-[1.02] sm:text-6xl lg:text-7xl">
          Soft little things,<br />
          <span className="text-rose">stitched &amp; painted</span> for you
        </motion.h1>
        <motion.p {...rise(0.25)} className="mx-auto mt-4 max-w-md text-base text-plum-soft md:mx-0">
          Crochet plushies and forever bouquets, dreamy paintings, bows, keychains and gift sets. Every piece is one of a kind, made slowly at a tiny desk shared with a very nosy cat.
        </motion.p>
        <motion.div {...rise(0.35)} className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center md:justify-start">
          <a href="#shop" className="btn-primary inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-7 text-base font-bold transition hover:-translate-y-0.5">
            Shop the collection <PawPrint size={18} color="#4A2340" />
          </a>
          <a href="#custom" className="inline-flex min-h-12 items-center justify-center rounded-full bg-white px-7 text-base font-bold ring-2 ring-lavender-deep transition hover:-translate-y-0.5 hover:bg-lavender/50">
            Request a custom piece
          </a>
        </motion.div>
        <motion.ul {...rise(0.45)} className="mt-6 flex flex-wrap justify-center gap-x-5 gap-y-1 text-sm font-semibold text-plum-soft md:justify-start">
          <li>✿ Cash on delivery</li>
          <li>✿ Gift wrapping</li>
          <li>✿ Custom colours</li>
        </motion.ul>
      </div>
      <motion.div
        className="relative order-1 mx-auto w-[min(78vw,22rem)] md:order-2 md:w-full md:max-w-md"
        initial={reduce ? undefined : { opacity: 0, scale: 0.92, rotate: -2 }}
        animate={reduce ? undefined : { opacity: 1, scale: 1, rotate: 0 }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
      >
        <Cameo>
          <CatHero className="h-[92%] w-[92%] translate-y-[2%]" />
        </Cameo>
        <Sparkle className="anim-twinkle absolute -left-2 top-[18%]" size={22} />
        <Sparkle className="anim-twinkle absolute right-0 top-[8%]" size={16} color="#fff" style={{ animationDelay: "-1.2s" }} />
        <Sparkle className="anim-twinkle absolute -right-3 bottom-[28%]" size={20} style={{ animationDelay: "-2s" }} />
      </motion.div>
    </section>
  );
}
