/* Rococo-ish ornaments: cameo frame, bows, roses, sparkles. All original SVG. */
import { useId, type ReactNode } from "react";

const PLUM = "#4A2340";
const GOLD = "#C9A66B";

export function Bow({ size = 48, color = "#E98FB3", className = "" }: { size?: number; color?: string; className?: string }) {
  return (
    <svg viewBox="0 0 80 56" width={size} height={(size * 56) / 80} className={className} aria-hidden="true">
      <path d="M40 22 Q14 -2 6 14 Q0 30 40 26Z" fill={color} stroke={PLUM} strokeWidth="2" strokeLinejoin="round" />
      <path d="M40 22 Q66 -2 74 14 Q80 30 40 26Z" fill={color} stroke={PLUM} strokeWidth="2" strokeLinejoin="round" />
      <path d="M36 26 L24 52 L32 48 L36 55Z M44 26 L56 52 L48 48 L44 55Z" fill="#F7C6D9" stroke={PLUM} strokeWidth="1.8" strokeLinejoin="round" />
      <ellipse cx="40" cy="24" rx="7" ry="6" fill="#F7C6D9" stroke={PLUM} strokeWidth="2" />
      <path d="M16 12 q6 2 10 8 M64 12 q-6 2 -10 8" stroke="#fff" strokeWidth="2" fill="none" strokeLinecap="round" opacity=".8" />
    </svg>
  );
}

export function Rose({ size = 40, color = "#F7C6D9", className = "" }: { size?: number; color?: string; className?: string }) {
  return (
    <svg viewBox="0 0 60 60" width={size} height={size} className={className} aria-hidden="true">
      <path d="M8 44 Q16 30 30 36 Q20 50 8 44Z" fill="#CFEFE3" stroke={PLUM} strokeWidth="1.5" />
      <path d="M52 44 Q44 30 30 36 Q40 50 52 44Z" fill="#CFEFE3" stroke={PLUM} strokeWidth="1.5" />
      <circle cx="30" cy="28" r="18" fill={color} stroke={PLUM} strokeWidth="1.8" />
      <path d="M30 14 q12 4 10 14 q-2 10 -12 8 q-8 -2 -6 -10 q2 -6 8 -4 q4 2 2 6" fill="none" stroke={PLUM} strokeWidth="1.6" strokeLinecap="round" />
      <path d="M14 26 q2 12 16 14 M46 26 q-2 12 -16 14" fill="none" stroke={PLUM} strokeWidth="1.4" strokeLinecap="round" opacity=".6" />
    </svg>
  );
}

export function Sparkle({ size = 16, color = GOLD, className = "", style }: { size?: number; color?: string; className?: string; style?: React.CSSProperties }) {
  return (
    <svg viewBox="0 0 20 20" width={size} height={size} className={className} style={style} aria-hidden="true">
      <path d="M10 0 Q11 9 20 10 Q11 11 10 20 Q9 11 0 10 Q9 9 10 0Z" fill={color} />
    </svg>
  );
}

/** Oval cameo with a gold hairline, a ring of pearls, a bow on top and roses at the base. */
export function Cameo({ children, className = "" }: { children: ReactNode; className?: string }) {
  const id = useId().replace(/:/g, "");
  return (
    <div className={`relative aspect-[4/5] ${className}`}>
      <svg viewBox="0 0 400 500" className="absolute inset-0 h-full w-full" aria-hidden="true">
        <defs>
          <radialGradient id={`bg${id}`} cx="50%" cy="40%" r="65%">
            <stop offset="0" stopColor="#FAE6E7" />
            <stop offset=".7" stopColor="#FDE7EF" />
            <stop offset="1" stopColor="#F7C6D9" />
          </radialGradient>
          <pattern id={`lace${id}`} width="22" height="22" patternUnits="userSpaceOnUse">
            <circle cx="11" cy="11" r="2" fill="#fff" opacity=".8" />
            <circle cx="0" cy="0" r="1.4" fill="#fff" opacity=".6" />
            <circle cx="22" cy="22" r="1.4" fill="#fff" opacity=".6" />
          </pattern>
          <filter id={`pearl${id}`} x="-10%" y="-10%" width="120%" height="120%">
            <feDropShadow dx="0" dy="1.5" stdDeviation="1" floodColor={GOLD} floodOpacity=".7" />
          </filter>
        </defs>
        {/* outer scalloped lace */}
        <ellipse cx="200" cy="250" rx="196" ry="246" fill="none" stroke="#FDE7EF" strokeWidth="14" strokeDasharray="0.1 18" strokeLinecap="round" />
        <ellipse cx="200" cy="250" rx="188" ry="238" fill={`url(#bg${id})`} stroke={GOLD} strokeWidth="1.4" />
        <ellipse cx="200" cy="250" rx="188" ry="238" fill={`url(#lace${id})`} />
        <ellipse cx="200" cy="250" rx="176" ry="226" fill="none" stroke="#fff" strokeWidth="11" strokeDasharray="0 15.5" strokeLinecap="round" filter={`url(#pearl${id})`} />
        <ellipse cx="200" cy="250" rx="164" ry="214" fill="none" stroke={GOLD} strokeWidth="1" opacity=".8" />
        <ellipse cx="200" cy="250" rx="160" ry="210" fill="none" stroke={GOLD} strokeWidth=".6" opacity=".5" />
      </svg>
      <div className="absolute inset-[11%_10%_9%_10%] flex items-end justify-center overflow-hidden rounded-[50%]">{children}</div>
      <Bow size={86} className="absolute left-1/2 top-[-4%] -translate-x-1/2 drop-shadow-sm" />
      <div className="absolute bottom-[-2%] left-1/2 flex -translate-x-1/2 items-end">
        <Rose size={44} color="#F7C6D9" className="-mr-3 rotate-[-12deg]" />
        <Rose size={58} color="#FFD9C2" />
        <Rose size={44} color="#DCCFF5" className="-ml-3 rotate-12" />
      </div>
    </div>
  );
}

/** A thin gold divider with a little heart in the middle. */
export function GoldDivider({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center justify-center gap-3 ${className}`} aria-hidden="true">
      <span className="h-px w-16 bg-gradient-to-r from-transparent to-gold sm:w-24" />
      <svg viewBox="0 0 24 24" width="16" height="16"><path d="M12 21s-7-4.6-9.3-9A5 5 0 0 1 12 6a5 5 0 0 1 9.3 6c-2.3 4.4-9.3 9-9.3 9z" fill="#F7C6D9" stroke={GOLD} strokeWidth="1.5" /></svg>
      <span className="h-px w-16 bg-gradient-to-l from-transparent to-gold sm:w-24" />
    </div>
  );
}
