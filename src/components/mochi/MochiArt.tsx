/* Original "mochi" cat artwork — one white loaf-shaped cat used across the shop.
   Pure SVG, flat colours only, soft brown outline. No state here; see MochiCat.tsx for behaviour. */
import { useId, type ReactNode } from "react";

export type MochiPose = "loaf" | "sleep" | "sit" | "peek" | "play" | "stretch" | "dangle";
export type MochiEyes = "open" | "closed" | "happy" | "blink";
export const MOCHI_POSES: MochiPose[] = ["loaf", "sleep", "sit", "peek", "play", "stretch"];

const LINE = "#8a6656";
const WHITE = "#ffffff";
const SHADE = "#eef0f2";
const EAR_PINK = "#f9b8cb";
const BLUSH = "#f9b9cc";
const NOSE = "#f48fb0";
const SHADOW = "#f7c3d3";
export const YARN = "#f9a8c1";

const OUT = { stroke: LINE, strokeWidth: 2.5, strokeLinejoin: "round", strokeLinecap: "round" } as const;

/* head drawn around (58, 61); poses move it with a transform */
const HEAD = "M30 63 C30 46 42 39 58 39 C74 39 86 46 86 63 C86 78 75 85 58 85 C41 85 30 78 30 63 Z";
const EAR = "M35.5 50 Q35 36 39.5 33.5 Q43 33 51.5 41 Z";
const EAR_IN = "M38.6 45.5 Q38.6 38.5 40.6 37 Q42.6 37 47 41.6 Z";

function headTf(dx = 0, dy = 0, s = 1, r = 0) {
  return `translate(${58 + dx} ${61 + dy}) rotate(${r}) scale(${s}) translate(-58 -61)`;
}

function Eyes({ eyes }: { eyes: MochiEyes }) {
  if (eyes === "open")
    return (
      <g fill={LINE}>
        <circle cx={48} cy={63} r={2.4} />
        <circle cx={68} cy={63} r={2.4} />
      </g>
    );
  const d =
    eyes === "blink"
      ? ["M45.5 63.5 h5", "M65.5 63.5 h5"]
      : eyes === "happy"
        ? ["M44.5 65 q3.5 -4 7 0", "M64.5 65 q3.5 -4 7 0"]
        : ["M44.5 63.5 q3.5 2.6 7 0", "M64.5 63.5 q3.5 2.6 7 0"];
  return (
    <g stroke={LINE} strokeWidth={2.2} fill="none" strokeLinecap="round">
      {d.map((x) => <path key={x} d={x} />)}
    </g>
  );
}

function Head({ tf, eyes, twitch }: { tf: string; eyes: MochiEyes; twitch: boolean }) {
  return (
    <g transform={tf}>
      <path d={EAR} fill={WHITE} {...OUT} />
      <path d={EAR_IN} fill={EAR_PINK} />
      <g transform="translate(116 0) scale(-1 1)">
        <g style={{ transformBox: "fill-box", transformOrigin: "60% 100%", transform: twitch ? "rotate(-18deg)" : "none", transition: "transform .15s ease-out" }}>
          <path d={EAR} fill={WHITE} {...OUT} />
          <path d={EAR_IN} fill={EAR_PINK} />
        </g>
      </g>
      <path d={HEAD} fill={WHITE} {...OUT} />
      <Eyes eyes={eyes} />
      <ellipse cx={42} cy={70.5} rx={4.6} ry={2.6} fill={BLUSH} />
      <ellipse cx={74} cy={70.5} rx={4.6} ry={2.6} fill={BLUSH} />
      <path d="M56.2 68.2 h3.6 l-1.8 2.1 z" fill={NOSE} stroke={NOSE} strokeWidth={0.8} strokeLinejoin="round" />
    </g>
  );
}

/** White body with a flat light-grey shading band along the bottom. */
function Body({ cx, cy, rx, ry }: { cx: number; cy: number; rx: number; ry: number }) {
  const id = useId().replace(/:/g, "");
  return (
    <g>
      <clipPath id={`b${id}`}>
        <ellipse cx={cx} cy={cy} rx={rx} ry={ry} />
      </clipPath>
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={WHITE} />
      <ellipse cx={cx} cy={cy + ry * 0.62} rx={rx * 0.95} ry={ry * 0.5} fill={SHADE} clipPath={`url(#b${id})`} />
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="none" {...OUT} />
    </g>
  );
}

function Tube({ d, w = 4.5 }: { d: string; w?: number }) {
  return (
    <>
      <path d={d} stroke={LINE} strokeWidth={w + 5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} stroke={WHITE} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </>
  );
}

function Tail({ d, ox, oy }: { d: string; ox: number; oy: number }) {
  return (
    <g className="mochi-swish" style={{ transformBox: "view-box", transformOrigin: `${ox}px ${oy}px` }}>
      <Tube d={d} />
    </g>
  );
}

function Paw({ x, y, rx = 5.5, ry = 3.5, toes = false, className }: { x: number; y: number; rx?: number; ry?: number; toes?: boolean; className?: string }) {
  return (
    <g className={className}>
      <ellipse cx={x} cy={y} rx={rx} ry={ry} fill={WHITE} {...OUT} />
      {toes && (
        <g stroke={LINE} strokeWidth={1.2} strokeLinecap="round">
          <path d={`M ${x - 2} ${y - 1.6} v 3`} />
          <path d={`M ${x + 2} ${y - 1.6} v 3`} />
        </g>
      )}
    </g>
  );
}

function Shadow({ x, y = 87, rx, ry = 3.4, opacity = 0.85 }: { x: number; y?: number; rx: number; ry?: number; opacity?: number }) {
  return <ellipse cx={x} cy={y} rx={rx} ry={ry} fill={SHADOW} opacity={opacity} />;
}

/** Tiny white sparkle (4-point star) with a faint pink edge so it shows on white too. */
function Spark({ x, y, s, delay = 0 }: { x: number; y: number; s: number; delay?: number }) {
  const k = s * 0.3;
  return (
    <path
      className="mochi-twinkle"
      style={{ animationDelay: `${delay}s` }}
      d={`M${x} ${y - s} L${x + k} ${y - k} L${x + s} ${y} L${x + k} ${y + k} L${x} ${y + s} L${x - k} ${y + k} L${x - s} ${y} L${x - k} ${y - k} Z`}
      fill={WHITE}
      stroke="#f3b6c9"
      strokeWidth={0.7}
      strokeLinejoin="round"
    />
  );
}

/** Pink yarn ball with brown wrap lines and a loose, swaying thread. */
export function Yarn({ x, y, r = 8, roll = true }: { x: number; y: number; r?: number; roll?: boolean }) {
  return (
    <g>
      <ellipse cx={x} cy={y + r + 0.6} rx={r * 0.95} ry={2.2} fill={SHADOW} opacity={0.85} />
      <g className={roll ? "mochi-yarn" : undefined}>
        <g className="kitty-thread" style={{ transformBox: "view-box", transformOrigin: `${x - r * 0.75}px ${y + r * 0.5}px` }}>
          <path d={`M ${x - r * 0.75} ${y + r * 0.5} q -5 1 -4.5 5 q 0.6 3.5 -4 4.2`} stroke={LINE} strokeWidth={1.3} fill="none" strokeLinecap="round" />
        </g>
        <circle cx={x} cy={y} r={r} fill={YARN} {...OUT} strokeWidth={2.2} />
        <g stroke={LINE} strokeWidth={1.1} fill="none" strokeLinecap="round" opacity={0.75}>
          <path d={`M ${x - r * 0.8} ${y - r * 0.3} q ${r * 0.8} ${-r * 0.55} ${r * 1.55} ${r * 0.2}`} />
          <path d={`M ${x - r * 0.88} ${y + r * 0.2} q ${r * 0.9} ${-r * 0.55} ${r * 1.72} ${r * 0.28}`} />
          <path d={`M ${x - r * 0.2} ${y - r * 0.88} q ${r * 0.62} ${r * 0.82} ${r * 0.22} ${r * 1.72}`} />
        </g>
      </g>
    </g>
  );
}

function Zzz({ x, y }: { x: number; y: number }) {
  return (
    <g fill={LINE} fontFamily="Georgia, serif" fontStyle="italic" opacity={0.8}>
      <text x={x} y={y} fontSize={8} className="kitty-z">z</text>
      <text x={x + 9} y={y - 10} fontSize={10} className="kitty-z" style={{ animationDelay: "-0.9s" }}>z</text>
      <text x={x + 19} y={y - 21} fontSize={12} className="kitty-z" style={{ animationDelay: "-1.8s" }}>z</text>
    </g>
  );
}

export interface MochiArtProps {
  pose: MochiPose;
  eyes?: MochiEyes;
  yarn?: boolean;
  twitch?: boolean;
  sparkles?: boolean;
  className?: string;
}

export function defaultMochiEyes(pose: MochiPose): MochiEyes {
  return pose === "loaf" || pose === "sleep" ? "closed" : "open";
}

export function MochiArt({ pose, eyes, yarn = false, twitch = false, sparkles = true, className = "" }: MochiArtProps) {
  const e = eyes ?? defaultMochiEyes(pose);
  let cat: ReactNode = null;
  let under: ReactNode = null; // shadow + yarn (not breathing)
  let over: ReactNode = null; // z's, sparkles
  let sparks: [number, number, number][] = [];

  switch (pose) {
    case "loaf":
      under = (
        <>
          <Shadow x={78} rx={47} />
          {yarn && <Yarn x={13} y={78} />}
        </>
      );
      cat = (
        <>
          <Tail d="M121 73 C130 72 132 63 126 60 C122.5 58.5 120.5 62 123.5 64" ox={121} oy={73} />
          <Body cx={95} cy={71} rx={28} ry={15.5} />
          <Head tf={headTf()} eyes={e} twitch={twitch} />
        </>
      );
      sparks = [[22, 44, 4.5], [112, 40, 3.5], [132, 50, 2.8]];
      break;
    case "play":
      under = (
        <>
          <Shadow x={78} rx={47} />
          <Yarn x={19} y={79} />
        </>
      );
      cat = (
        <>
          <Tail d="M121 73 C130 72 132 63 126 60 C122.5 58.5 120.5 62 123.5 64" ox={121} oy={73} />
          <Body cx={95} cy={71} rx={28} ry={15.5} />
          <Head tf={headTf()} eyes={e} twitch={twitch} />
          <Paw x={35} y={84} rx={5.4} ry={3.6} className="mochi-tap" />
        </>
      );
      sparks = [[20, 52, 4], [112, 40, 3.5], [8, 60, 2.6]];
      break;
    case "sleep":
      under = <Shadow x={76} rx={47} />;
      cat = (
        <>
          <Body cx={92} cy={72} rx={31} ry={15} />
          <Tube d="M120 77 C126 88 104 91 88 88" />
          <Head tf={headTf(0, 3, 1, -8)} eyes={e} twitch={twitch} />
        </>
      );
      over = e === "closed" ? <Zzz x={84} y={38} /> : null;
      sparks = [[20, 44, 4], [128, 52, 3]];
      break;
    case "sit":
      under = <Shadow x={70} y={89} rx={27} />;
      cat = (
        <>
          <Tail d="M89 80 C99 80 101 70 96 66 C93 64 91 67 93.5 69" ox={89} oy={80} />
          <Body cx={70} cy={75} rx={21} ry={14} />
          <Paw x={62} y={87} />
          <Paw x={78} y={87} />
          <Head tf={headTf(12, -20)} eyes={e} twitch={twitch} />
        </>
      );
      sparks = [[34, 30, 4.5], [108, 26, 3.5], [112, 64, 2.8]];
      break;
    case "peek":
      cat = (
        <>
          <Head tf={headTf(12, -4)} eyes={e} twitch={twitch} />
          <Paw x={55} y={84} rx={7} ry={4.6} toes />
          <Paw x={85} y={84} rx={7} ry={4.6} toes />
        </>
      );
      sparks = [[30, 40, 4], [112, 34, 3.4]];
      break;
    case "stretch":
      under = <Shadow x={74} y={89} rx={60} ry={3} />;
      cat = (
        <>
          <Tail d="M127 76 C135 74 137 66 132 63" ox={127} oy={76} />
          <Paw x={120} y={86} />
          <Body cx={90} cy={77} rx={38} ry={10.5} />
          <Head tf={headTf(-10, 5, 0.92)} eyes={e} twitch={twitch} />
          <Paw x={16} y={86} rx={6} ry={3.4} />
          <Paw x={28} y={87} rx={6} ry={3.4} />
        </>
      );
      sparks = [[14, 46, 3.6], [118, 52, 3.2]];
      break;
    case "dangle":
      under = <Shadow x={70} y={97} rx={14} ry={2} opacity={0.4} />;
      cat = (
        <>
          <Tube d="M70 79 C77 87 65 91 71 97" />
          <Paw x={64} y={83} rx={4.2} ry={3.6} />
          <Paw x={76} y={83} rx={4.2} ry={3.6} />
          <Body cx={70} cy={64} rx={14} ry={17} />
          <Paw x={58.5} y={66} rx={3.8} ry={4.6} />
          <Paw x={81.5} y={66} rx={3.8} ry={4.6} />
          <Head tf={headTf(12, -30)} eyes={e} twitch={twitch} />
        </>
      );
      break;
  }

  return (
    <svg viewBox="0 0 140 100" className={className} aria-hidden="true" overflow="visible">
      {under}
      <g className="mochi-breathe">{cat}</g>
      {over}
      {sparkles && sparks.map(([x, y, s], i) => <Spark key={i} x={x} y={y} s={s} delay={-i * 1.1} />)}
    </svg>
  );
}
