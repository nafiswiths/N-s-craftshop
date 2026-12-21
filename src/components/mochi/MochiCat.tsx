"use client";

/* <MochiCat pose="..." size={...} /> — the shop's one cat character.
   Idle: breathing, random blink, tail swish, twinkling sparkles, floating z when asleep.
   Tap / hover: eyes open, ear twitch, tiny bounce, a pink heart floats up.
   Optional drag (hero only): dangles while held, lands softly, then lies down ("loaf").
   Animations pause off-screen; with prefers-reduced-motion the cat stays still. */
import { AnimatePresence, motion, useAnimationControls, useInView, useReducedMotion } from "framer-motion";
import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import { MochiArt, defaultMochiEyes, type MochiEyes, type MochiPose } from "./MochiArt";

export interface MochiCatProps {
  pose: MochiPose;
  /** width in px (height is 5/7 of it) */
  size?: number;
  yarn?: boolean;
  draggable?: boolean;
  constrain?: RefObject<HTMLElement | null>;
  onLand?: () => void;
  /** a few happy hops when it appears (order success) */
  hop?: boolean;
  className?: string;
  label?: string;
}

export function MochiCat({ pose, size = 120, yarn = false, draggable = false, constrain, onLand, hop = false, className = "", label = "Mochi the cat" }: MochiCatProps) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: "100px" });
  const reduce = useReducedMotion();
  const active = inView && !reduce;
  const bounce = useAnimationControls();

  const [held, setHeld] = useState(false);
  const [blink, setBlink] = useState(false);
  const [awake, setAwake] = useState(false); // short tap/hover reaction
  const [hearts, setHearts] = useState<number[]>([]);
  const busy = useRef(false);

  const current: MochiPose = held ? "dangle" : pose;

  // blink every 4–7 s (only when the eyes are open)
  const eyesOpen = defaultMochiEyes(current) === "open";
  useEffect(() => {
    if (!active || !eyesOpen) return;
    let t: number;
    const loop = () => {
      t = window.setTimeout(() => {
        setBlink(true);
        window.setTimeout(() => setBlink(false), 150);
        loop();
      }, 4000 + Math.random() * 3000);
    };
    loop();
    return () => window.clearTimeout(t);
  }, [active, eyesOpen]);

  // happy hop on arrival
  useEffect(() => {
    if (!hop || reduce) return;
    bounce.start({ y: [0, -12, 0, -7, 0], transition: { duration: 0.9, ease: "easeOut", delay: 0.25 } });
  }, [hop, reduce, bounce]);

  const react = useCallback(() => {
    if (busy.current) return;
    busy.current = true;
    setAwake(true);
    if (!reduce) {
      const id = Date.now();
      setHearts((h) => [...h, id]);
      window.setTimeout(() => setHearts((h) => h.filter((x) => x !== id)), 1000);
      bounce.start({ y: [0, -6, 0], transition: { duration: 0.32, ease: "easeOut" } });
    }
    window.setTimeout(() => {
      setAwake(false);
      busy.current = false;
    }, 1100);
  }, [reduce, bounce]);

  let eyes: MochiEyes = defaultMochiEyes(current);
  if (hop) eyes = "happy";
  if (awake && !held) eyes = "open";
  if (blink && eyes === "open" && !awake) eyes = "blink";

  const canDrag = draggable && !reduce;

  return (
    <motion.div
      ref={ref}
      className={`relative inline-block select-none ${className}`}
      style={{ width: size, cursor: canDrag ? (held ? "grabbing" : "grab") : "pointer", touchAction: canDrag ? "none" : "manipulation" }}
      drag={canDrag}
      dragConstraints={constrain}
      dragElastic={0.05}
      dragMomentum={false}
      onDragStart={() => setHeld(true)}
      onDragEnd={() => {
        setHeld(false);
        bounce.start({ scaleY: [0.85, 1.06, 1], scaleX: [1.1, 0.97, 1], transition: { duration: 0.45, ease: "easeOut" } });
        onLand?.();
      }}
      onTap={react}
      onHoverStart={(e) => {
        if ((e as PointerEvent).pointerType === "mouse") react();
      }}
      role="img"
      aria-label={label}
    >
      <motion.div animate={bounce} style={{ originY: 1 }}>
        <MochiArt pose={current} eyes={eyes} yarn={yarn} twitch={awake} className={`block h-auto w-full ${active ? "" : "kitty-paused"}`} />
      </motion.div>
      <AnimatePresence>
        {hearts.map((id) => (
          <motion.span
            key={id}
            aria-hidden="true"
            initial={{ opacity: 0, y: 0, scale: 0.5 }}
            animate={{ opacity: 1, y: -24, scale: 1 }}
            exit={{ opacity: 0, y: -34 }}
            transition={{ duration: 0.5 }}
            className="pointer-events-none absolute left-[38%] top-[6%] text-base leading-none text-rose"
          >
            ♥
          </motion.span>
        ))}
      </AnimatePresence>
    </motion.div>
  );
}
