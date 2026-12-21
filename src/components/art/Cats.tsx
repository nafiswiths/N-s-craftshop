/* Original cat illustrations for nspxce_. All hand-written SVG. */
import { useId } from "react";

const PLUM = "#4A2340";

export function CatLogo({ size = 34, className = "" }: { size?: number; className?: string }) {
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} className={className} aria-hidden="true">
      <path d="M12 28 L10 8 L26 18 Q32 16 38 18 L54 8 L52 28 Q56 36 52 44 Q44 56 32 56 Q20 56 12 44 Q8 36 12 28Z" fill="#fff" stroke={PLUM} strokeWidth="2.6" strokeLinejoin="round" />
      <path d="M14 14 L22 19 L15 24Z" fill="#F7C6D9" />
      <path d="M50 14 L42 19 L49 24Z" fill="#F7C6D9" />
      <path d="M21 34 q3 -4 6 0" stroke={PLUM} strokeWidth="2.4" fill="none" strokeLinecap="round" />
      <path d="M37 34 q3 -4 6 0" stroke={PLUM} strokeWidth="2.4" fill="none" strokeLinecap="round" />
      <ellipse cx="18" cy="41" rx="4" ry="2.6" fill="#F7C6D9" />
      <ellipse cx="46" cy="41" rx="4" ry="2.6" fill="#F7C6D9" />
      <path d="M30 39 h4 l-2 2.4z" fill="#E98FB3" />
      <path d="M28 44 q2 2 4 0 q2 2 4 0" stroke={PLUM} strokeWidth="1.8" fill="none" strokeLinecap="round" />
      {/* tiny bow */}
      <path d="M44 12 l-6 -5 v10z M44 12 l6 -5 v10z" fill="#E98FB3" stroke={PLUM} strokeWidth="1.4" strokeLinejoin="round" />
      <circle cx="44" cy="12" r="2" fill="#F7C6D9" stroke={PLUM} strokeWidth="1.2" />
    </svg>
  );
}

/** Small simple cat face used for floating background decorations. */
export function CatFace({ size = 40, color = "#F7C6D9", className = "", style }: { size?: number; color?: string; className?: string; style?: React.CSSProperties }) {
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} className={className} style={style} aria-hidden="true">
      <path d="M12 28 L10 8 L26 18 Q32 16 38 18 L54 8 L52 28 Q56 36 52 44 Q44 56 32 56 Q20 56 12 44 Q8 36 12 28Z" fill={color} />
      <circle cx="24" cy="34" r="2.6" fill={PLUM} opacity=".55" />
      <circle cx="40" cy="34" r="2.6" fill={PLUM} opacity=".55" />
      <path d="M29 41 q3 3 6 0" stroke={PLUM} strokeWidth="2" fill="none" opacity=".55" strokeLinecap="round" />
    </svg>
  );
}

export function PawPrint({ size = 28, color = "#DCCFF5", className = "", style }: { size?: number; color?: string; className?: string; style?: React.CSSProperties }) {
  return (
    <svg viewBox="0 0 40 40" width={size} height={size} className={className} style={style} aria-hidden="true">
      <ellipse cx="20" cy="27" rx="9" ry="7.5" fill={color} />
      <ellipse cx="9" cy="17" rx="4" ry="5" fill={color} />
      <ellipse cx="16" cy="10" rx="4" ry="5" fill={color} />
      <ellipse cx="24" cy="10" rx="4" ry="5" fill={color} />
      <ellipse cx="31" cy="17" rx="4" ry="5" fill={color} />
    </svg>
  );
}

/** Big hero cat playing with a ball of yarn. */
export function CatHero({ className = "" }: { className?: string }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 400 420" className={className} role="img" aria-label="A fluffy cream cat with a pink bow playing with a ball of pink yarn">
      <defs>
        <radialGradient id={`fur${id}`} cx="45%" cy="35%" r="75%">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="1" stopColor="#FCEFE6" />
        </radialGradient>
        <radialGradient id={`yarn${id}`} cx="35%" cy="30%" r="80%">
          <stop offset="0" stopColor="#FBD5E4" />
          <stop offset="1" stopColor="#E98FB3" />
        </radialGradient>
      </defs>

      {/* shadow */}
      <ellipse cx="205" cy="392" rx="150" ry="14" fill="#E98FB3" opacity=".18" />

      {/* tail (behind body) */}
      <g className="anim-tail">
        <path d="M280 350 Q360 350 352 280 Q348 240 318 236" fill="none" stroke={PLUM} strokeWidth="30" strokeLinecap="round" />
        <path d="M280 350 Q360 350 352 280 Q348 240 318 236" fill="none" stroke={`url(#fur${id})`} strokeWidth="25" strokeLinecap="round" />
        <path d="M333 248 Q344 262 348 280" fill="none" stroke="#FFD9C2" strokeWidth="12" strokeLinecap="round" />
      </g>

      {/* body */}
      <path d="M118 380 Q102 300 150 262 Q205 228 260 262 Q306 296 292 380 Z" fill={`url(#fur${id})`} stroke={PLUM} strokeWidth="3" strokeLinejoin="round" />
      {/* chest fluff */}
      <path d="M176 270 q12 18 28 4 q14 16 30 -2" fill="none" stroke="#F3D9CC" strokeWidth="4" strokeLinecap="round" />
      {/* feet */}
      <ellipse cx="170" cy="382" rx="26" ry="14" fill="#fff" stroke={PLUM} strokeWidth="3" />
      <ellipse cx="248" cy="382" rx="26" ry="14" fill="#fff" stroke={PLUM} strokeWidth="3" />
      <path d="M162 378 v6 M172 378 v6 M240 378 v6 M250 378 v6" stroke={PLUM} strokeWidth="2" strokeLinecap="round" opacity=".6" />

      {/* head */}
      <g className="anim-breathe">
        <path d="M100 166 L92 66 L162 112 Q200 100 238 112 L308 66 L300 166 Q318 214 286 246 Q250 276 200 276 Q150 276 114 246 Q82 214 100 166Z" fill={`url(#fur${id})`} stroke={PLUM} strokeWidth="3.2" strokeLinejoin="round" />
        {/* peach patch */}
        <path d="M238 112 L308 66 L300 166 Q290 140 258 130 Q244 122 238 112Z" fill="#FFD9C2" opacity=".9" />
        {/* inner ears */}
        <path d="M106 90 L148 116 L112 138Z" fill="#F7C6D9" />
        <path d="M294 90 L252 116 L288 138Z" fill="#F7C6D9" />

        {/* eyes */}
        <g className="anim-blink">
          <ellipse cx="160" cy="186" rx="15" ry="18" fill={PLUM} />
          <ellipse cx="240" cy="186" rx="15" ry="18" fill={PLUM} />
          <circle cx="165" cy="179" r="5.5" fill="#fff" />
          <circle cx="245" cy="179" r="5.5" fill="#fff" />
          <circle cx="155" cy="193" r="2.5" fill="#fff" opacity=".8" />
          <circle cx="235" cy="193" r="2.5" fill="#fff" opacity=".8" />
        </g>
        {/* cheeks */}
        <ellipse cx="134" cy="222" rx="20" ry="11" fill="#F7C6D9" opacity=".85" />
        <ellipse cx="266" cy="222" rx="20" ry="11" fill="#F7C6D9" opacity=".85" />
        {/* nose + mouth */}
        <path d="M192 210 h16 l-8 8z" fill="#E98FB3" stroke={PLUM} strokeWidth="2" strokeLinejoin="round" />
        <path d="M200 218 v6 M186 226 q7 8 14 -2 q7 10 14 2" fill="none" stroke={PLUM} strokeWidth="2.6" strokeLinecap="round" />
        {/* whiskers */}
        <path d="M110 206 l-34 -6 M110 216 l-34 4 M290 206 l34 -6 M290 216 l34 4" stroke={PLUM} strokeWidth="2" strokeLinecap="round" opacity=".7" />

        {/* bow on ear */}
        <g transform="translate(116 84) rotate(-18)">
          <path d="M0 0 q-34 -26 -36 4 q2 26 36 -4z" fill="#E98FB3" stroke={PLUM} strokeWidth="2.6" strokeLinejoin="round" />
          <path d="M0 0 q34 -26 36 4 q-2 26 -36 -4z" fill="#E98FB3" stroke={PLUM} strokeWidth="2.6" strokeLinejoin="round" />
          <path d="M-4 4 l-10 26 l8 -4 l4 8z M4 4 l10 26 l-8 -4 l-4 8z" fill="#F7C6D9" stroke={PLUM} strokeWidth="2" strokeLinejoin="round" />
          <circle r="7" fill="#F7C6D9" stroke={PLUM} strokeWidth="2.4" />
          <circle cx="-18" cy="-2" r="2" fill="#fff" />
          <circle cx="18" cy="-2" r="2" fill="#fff" />
        </g>
        {/* pearl collar */}
        <path d="M136 262 Q200 296 264 262" fill="none" stroke="#fff" strokeWidth="10" strokeDasharray="0 13" strokeLinecap="round" />
        <path d="M136 262 Q200 296 264 262" fill="none" stroke="#C9A66B" strokeWidth="1" opacity=".6" />
        <circle cx="200" cy="284" r="7" fill="#fff" stroke="#C9A66B" strokeWidth="1.5" />
      </g>

      {/* yarn trail */}
      <path d="M126 312 Q110 340 86 332 Q60 324 66 352" fill="none" stroke="#E98FB3" strokeWidth="3" strokeLinecap="round" />
      {/* yarn ball */}
      <g className="anim-yarn">
        <circle cx="70" cy="358" r="34" fill={`url(#yarn${id})`} stroke={PLUM} strokeWidth="3" />
        <path d="M44 342 q26 -10 52 8 M40 360 q30 -14 62 6 M48 378 q22 -12 46 2 M60 326 q-10 30 4 64 M82 326 q14 30 2 62" fill="none" stroke="#D9668F" strokeWidth="2" strokeLinecap="round" opacity=".7" />
        <path d="M100 360 q16 4 18 18" fill="none" stroke="#E98FB3" strokeWidth="3" strokeLinecap="round" />
      </g>

      {/* raised paw batting yarn */}
      <g className="anim-paw">
        <path d="M150 290 Q126 296 118 316" fill="none" stroke={PLUM} strokeWidth="27" strokeLinecap="round" />
        <path d="M150 290 Q126 296 118 316" fill="none" stroke="#fff" strokeWidth="22" strokeLinecap="round" />
        <ellipse cx="116" cy="320" rx="15" ry="13" fill="#fff" stroke={PLUM} strokeWidth="3" />
        <circle cx="111" cy="323" r="3" fill="#F7C6D9" />
        <circle cx="120" cy="326" r="3" fill="#F7C6D9" />
      </g>
    </svg>
  );
}

/** Sleepy cat curled up — used in empty states. */
export function SleepingCat({ className = "", size = 160 }: { className?: string; size?: number }) {
  return (
    <svg viewBox="0 0 220 140" width={size} height={(size * 140) / 220} className={className} aria-hidden="true">
      <ellipse cx="112" cy="126" rx="92" ry="9" fill="#E98FB3" opacity=".15" />
      {/* cushion */}
      <path d="M22 118 Q20 98 50 96 L172 96 Q202 98 198 118 Q196 128 176 128 L44 128 Q24 128 22 118Z" fill="#DCCFF5" stroke={PLUM} strokeWidth="2.4" />
      <path d="M40 112 h140" stroke="#fff" strokeWidth="3" strokeDasharray="0 10" strokeLinecap="round" />
      {/* body */}
      <g className="anim-breathe">
        <path d="M54 102 Q48 60 100 54 Q160 48 172 84 Q178 104 160 106 L70 106 Q56 106 54 102Z" fill="#fff" stroke={PLUM} strokeWidth="2.6" strokeLinejoin="round" />
        <path d="M120 56 Q156 52 168 80" fill="none" stroke="#FFD9C2" strokeWidth="10" strokeLinecap="round" opacity=".9" />
        {/* tail wrapping */}
        <path d="M160 104 Q180 100 172 86 M70 106 Q60 92 78 88" fill="none" stroke={PLUM} strokeWidth="2.4" strokeLinecap="round" />
        {/* head */}
        <path d="M44 84 L40 56 L60 68 Q72 64 84 68 L102 56 L100 84 Q104 104 72 106 Q40 104 44 84Z" fill="#fff" stroke={PLUM} strokeWidth="2.6" strokeLinejoin="round" />
        <path d="M44 62 L56 70 L46 74Z M98 62 L88 70 L96 74Z" fill="#F7C6D9" />
        <path d="M56 86 q5 4 10 0 M78 86 q5 4 10 0" fill="none" stroke={PLUM} strokeWidth="2.2" strokeLinecap="round" />
        <ellipse cx="54" cy="94" rx="6" ry="3.5" fill="#F7C6D9" />
        <ellipse cx="90" cy="94" rx="6" ry="3.5" fill="#F7C6D9" />
        <path d="M70 93 h4 l-2 2z" fill="#E98FB3" />
      </g>
      {/* z z z */}
      <g fill={PLUM} fontFamily="var(--font-display), serif" fontStyle="italic" opacity=".7">
        <text x="110" y="40" fontSize="16">z</text>
        <text x="124" y="28" fontSize="20">z</text>
        <text x="142" y="16" fontSize="24">z</text>
      </g>
    </svg>
  );
}

/** Two cat ears that peek out above a product card on hover. */
export function CatEars({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 160 40" className={className} aria-hidden="true">
      <path d="M18 40 L28 4 L60 40Z" fill="#fff" stroke="#C9A66B" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M28 14 L34 34 L48 38Z" fill="#F7C6D9" />
      <path d="M142 40 L132 4 L100 40Z" fill="#fff" stroke="#C9A66B" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M132 14 L126 34 L112 38Z" fill="#F7C6D9" />
    </svg>
  );
}
