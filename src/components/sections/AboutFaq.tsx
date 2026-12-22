"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { useShop } from "@/lib/store";
import { Yarn } from "../mochi/MochiArt";
import { Bow, GoldDivider, Rose } from "../art/Ornaments";
import { FadeUp } from "../fx/FadeUp";

export function About() {
  const { settings } = useShop();
  return (
    <section id="about" aria-labelledby="about-title" className="relative z-10 mx-auto max-w-4xl scroll-mt-24 px-5 py-14">
      <FadeUp className="card-frame relative rounded-[2.5rem] px-6 pb-8 pt-12 text-center sm:px-12">
        <Bow size={70} className="absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/2" />
        <p className="font-script text-3xl text-rose">hello, lovely</p>
        <h2 id="about-title" className="text-4xl sm:text-5xl">About nspace_</h2>
        <GoldDivider className="mt-2" />
        <div className="mx-auto mt-5 max-w-2xl space-y-3 text-left leading-relaxed sm:text-center">
          {settings.about.split(/\n+/).filter(Boolean).map((para, i) => <p key={i}>{para}</p>)}
        </div>
        <div className="mt-6 flex items-end justify-center gap-2" aria-hidden="true">
          <Rose size={34} />
          <svg viewBox="0 0 40 36" width={70} height={63} overflow="visible"><Yarn x={20} y={18} r={11} /></svg>
          <Rose size={34} color="#DCCFF5" />
        </div>
      </FadeUp>
    </section>
  );
}

export function Faq() {
  const { settings } = useShop();
  const [open, setOpen] = useState<number | null>(0);
  if (!settings.faq.length) return null;
  return (
    <section id="faq" aria-labelledby="faq-title" className="relative z-10 mx-auto max-w-3xl scroll-mt-24 px-5 py-14">
      <FadeUp className="text-center">
        <p className="font-script text-3xl text-rose">good to know</p>
        <h2 id="faq-title" className="text-4xl sm:text-5xl">Questions &amp; answers</h2>
        <GoldDivider className="mt-2" />
      </FadeUp>
      <ul className="mt-8 space-y-3">
        {settings.faq.map((f, i) => {
          const on = open === i;
          return (
            <FadeUp as="li" key={i} delay={i * 0.04}>
              <div className={`overflow-hidden rounded-3xl bg-white ring-1 transition ${on ? "ring-pink-deep shadow-[var(--shadow-soft)]" : "ring-pink"}`}>
                <h3 className="font-sans not-italic">
                  <button
                    type="button"
                    id={`faq-q-${i}`}
                    aria-expanded={on}
                    aria-controls={`faq-a-${i}`}
                    onClick={() => setOpen(on ? null : i)}
                    className="flex min-h-14 w-full items-center justify-between gap-3 px-5 py-3 text-left font-bold"
                  >
                    {f.q}
                    <motion.span animate={{ rotate: on ? 45 : 0 }} className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-pink-soft text-xl leading-none" aria-hidden="true">+</motion.span>
                  </button>
                </h3>
                <AnimatePresence initial={false}>
                  {on && (
                    <motion.div
                      id={`faq-a-${i}`}
                      role="region"
                      aria-labelledby={`faq-q-${i}`}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25 }}
                    >
                      <p className="px-5 pb-4 text-sm leading-relaxed text-plum-soft">{f.a}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </FadeUp>
          );
        })}
      </ul>
    </section>
  );
}
