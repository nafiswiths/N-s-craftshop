"use client";

import { motion, useAnimationControls, useInView, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState, type RefObject } from "react";
import { PawPrint } from "../art/Cats";
import { Cameo, Sparkle } from "../art/Ornaments";
import { MochiCat } from "../mochi/MochiCat";
import type { MochiPose } from "../mochi/MochiArt";
import { HeroSlideshow } from "./HeroSlideshow";

/** The hero cat: plays with its yarn by the cameo, can be picked up (stays inside the hero),
    and every 30–45 s rolls the yarn a few steps and lies down again. */
function HeroMochi({ area }: { area: RefObject<HTMLElement | null> }) {
  const reduce = useReducedMotion();
  const box = useRef<HTMLDivElement>(null);
  const inView = useInView(box);
  const walk = useAnimationControls();
  const [pose, setPose] = useState<MochiPose>("play");
  const x = useRef(0);
  const later = useRef<number | undefined>(undefined);

  const restThenPlay = (ms: number) => {
    window.clearTimeout(later.current);
    later.current = window.setTimeout(() => setPose("play"), ms);
  };

  useEffect(() => {
    if (reduce || !inView) return;
    let t: number;
    const schedule = () => {
      t = window.setTimeout(async () => {
        if (document.visibilityState === "visible") {
          const dir = x.current > 10 ? -1 : x.current < -10 ? 1 : Math.random() < 0.5 ? -1 : 1;
          x.current = Math.max(-28, Math.min(28, x.current + dir * (16 + Math.random() * 12)));
          setPose("stretch");
          await walk.start({ x: x.current, transition: { duration: 1.4, ease: "easeInOut" } });
          setPose("loaf");
          restThenPlay(7000);
        }
        schedule();
      }, 30000 + Math.random() * 15000);
    };
    schedule();
    return () => window.clearTimeout(t);
  }, [reduce, inView, walk]);

  useEffect(() => () => window.clearTimeout(later.current), []);

  return (
    <motion.div ref={box} animate={walk} className="absolute -bottom-1 -left-4 z-20 sm:-left-8">
      <MochiCat
        pose={pose}
        size={92}
        draggable
        constrain={area}
        onLand={() => {
          setPose("loaf");
          restThenPlay(8000);
        }}
        label="Mochi the cat, playing with a yarn ball. You can pick her up."
      />
    </motion.div>
  );
}

export function Hero() {
  const reduce = useReducedMotion();
  const section = useRef<HTMLElement>(null);
  const rise = (d: number) => (reduce ? {} : { initial: { opacity: 0, y: 24 }, animate: { opacity: 1, y: 0 }, transition: { delay: d, duration: 0.7, ease: [0.22, 1, 0.36, 1] as const } });
  return (
    <section ref={section} aria-labelledby="hero-title" className="relative z-10 mx-auto grid max-w-6xl items-center gap-8 px-5 pb-6 pt-6 md:grid-cols-[1.1fr_1fr] md:pt-12">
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
        {/* white-on-pink dots around the cameo only, never behind the text */}
        <div
          aria-hidden="true"
          className="polka polka-white pointer-events-none absolute -inset-[14%] -z-10 rounded-full [mask-image:radial-gradient(closest-side,#000_60%,transparent)]"
        />
        <Cameo>
          <HeroSlideshow />
        </Cameo>
        <HeroMochi area={section} />
        <Sparkle className="anim-twinkle absolute -left-2 top-[18%]" size={22} />
        <Sparkle className="anim-twinkle absolute right-0 top-[8%]" size={16} color="#fff" style={{ animationDelay: "-1.2s" }} />
        <Sparkle className="anim-twinkle absolute -right-3 bottom-[28%]" size={20} style={{ animationDelay: "-2s" }} />
      </motion.div>
    </section>
  );
}
