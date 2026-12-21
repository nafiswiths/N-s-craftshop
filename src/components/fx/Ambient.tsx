"use client";

import { useEffect, useState } from "react";
import { CatFace, PawPrint } from "../art/Cats";
import { Sparkle } from "../art/Ornaments";

// deterministic pseudo-random so server and client agree
function rand(seed: number) {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return x - Math.floor(x);
}

const PETAL_COLORS = ["#F7C6D9", "#FFD9C2", "#DCCFF5", "#FDE7EF", "#E98FB3"];

function Petal({ color }: { color: string }) {
  return (
    <svg viewBox="0 0 20 24" width="100%" height="100%" aria-hidden="true">
      <path d="M10 0 C18 6 20 16 10 24 C0 16 2 6 10 0Z" fill={color} />
      <path d="M10 3 C11 10 11 16 10 21" stroke="#fff" strokeWidth="1" opacity=".6" fill="none" />
    </svg>
  );
}

/** Fixed, non-interactive background: falling petals, twinkling sparkles, drifting cat faces and paws. */
export function Ambient() {
  const [on, setOn] = useState(false);
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setOn(!mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  if (!mounted) return null;
  const small = typeof window !== "undefined" && window.innerWidth < 640;
  const petals = small ? 9 : 16;

  return (
    <div className="fx-layer pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
      {/* drifting cats & paws (static when reduced motion) */}
      {Array.from({ length: 10 }).map((_, i) => {
        const left = rand(i + 1) * 96;
        const top = rand(i + 21) * 92;
        const size = 26 + rand(i + 41) * 30;
        const style = { left: `${left}%`, top: `${top}%`, opacity: 0.13, ["--dur" as string]: `${18 + rand(i + 61) * 16}s`, animationDelay: `-${rand(i + 81) * 20}s` };
        return i % 2 === 0 ? (
          <CatFace key={`c${i}`} size={size} color={i % 4 === 0 ? "#E98FB3" : "#B9A4E6"} className={on ? "anim-drift absolute" : "absolute"} style={style} />
        ) : (
          <PawPrint key={`p${i}`} size={size * 0.8} color={i % 3 === 0 ? "#8FD3B9" : "#E98FB3"} className={on ? "anim-drift absolute" : "absolute"} style={{ ...style, transform: `rotate(${rand(i) * 60 - 30}deg)` }} />
        );
      })}

      {on &&
        Array.from({ length: petals }).map((_, i) => {
          const size = 10 + rand(i + 101) * 12;
          return (
            <div
              key={`pt${i}`}
              className="anim-fall absolute top-0"
              style={{
                left: `${rand(i + 121) * 100}%`,
                width: size,
                height: size * 1.2,
                ["--dur" as string]: `${12 + rand(i + 141) * 14}s`,
                ["--sway" as string]: `${(rand(i + 161) - 0.5) * 160}px`,
                ["--spin" as string]: `${180 + rand(i + 181) * 360}deg`,
                animationDelay: `-${rand(i + 201) * 26}s`,
              }}
            >
              <Petal color={PETAL_COLORS[i % PETAL_COLORS.length]} />
            </div>
          );
        })}

      {on &&
        Array.from({ length: small ? 8 : 14 }).map((_, i) => (
          <Sparkle
            key={`s${i}`}
            size={8 + rand(i + 301) * 12}
            color={i % 3 === 0 ? "#fff" : "#C9A66B"}
            className="anim-twinkle absolute"
            style={{
              left: `${rand(i + 321) * 98}%`,
              top: `${rand(i + 341) * 96}%`,
              ["--dur" as string]: `${2.4 + rand(i + 361) * 3}s`,
              animationDelay: `-${rand(i + 381) * 4}s`,
            }}
          />
        ))}
    </div>
  );
}
