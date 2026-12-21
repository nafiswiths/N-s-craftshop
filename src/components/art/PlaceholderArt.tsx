/* Cute placeholder product art, shown until real photos are uploaded. Original SVG. */
import { useId, type ReactNode } from "react";

const P = "#4A2340";
const sw = { stroke: P, strokeWidth: 3, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

const BG: Record<string, [string, string]> = {
  crochet: ["#FDE7EF", "#F7C6D9"],
  paintings: ["#F1EAFD", "#DCCFF5"],
  accessories: ["#E9F8F2", "#CFEFE3"],
  "gift-sets": ["#FFF0E6", "#FFD9C2"],
};

function Easel({ children }: { children: ReactNode }) {
  return (
    <g>
      <path d="M150 210 L112 268 M150 210 L188 268 M150 200 L150 262" {...sw} stroke="#B88A5C" strokeWidth="6" />
      <rect x="90" y="70" width="120" height="120" rx="6" fill="#fff" {...sw} />
      <rect x="98" y="78" width="104" height="104" rx="3" fill="#FAE6E7" />
      {children}
      <rect x="82" y="188" width="136" height="10" rx="5" fill="#E7D3AC" {...sw} strokeWidth="2.5" />
    </g>
  );
}

function Motif({ art }: { art: string }) {
  switch (art) {
    case "plush-cat":
      return (
        <g>
          <ellipse cx="150" cy="222" rx="62" ry="48" fill="#fff" {...sw} />
          <path d="M100 128 L96 70 L132 96 Q150 90 168 96 L204 70 L200 128 Q212 168 150 176 Q88 168 100 128Z" fill="#fff" {...sw} />
          <path d="M103 82 L124 98 L106 110Z M197 82 L176 98 L194 110Z" fill="#F7C6D9" />
          <path d="M122 134 q6 -7 12 0 M166 134 q6 -7 12 0" fill="none" {...sw} />
          <ellipse cx="114" cy="150" rx="9" ry="5" fill="#F7C6D9" />
          <ellipse cx="186" cy="150" rx="9" ry="5" fill="#F7C6D9" />
          <path d="M145 146 h10 l-5 5z" fill="#E98FB3" />
          <path d="M126 116 q-14 -8 -20 4 q4 12 20 -4z M126 116 q4 -16 16 -8 q2 12 -16 8z" fill="#E98FB3" {...sw} strokeWidth="2" />
          <path d="M112 236 v10 M124 240 v10 M176 240 v10 M188 236 v10" {...sw} strokeWidth="2" opacity=".5" />
          {/* crochet stitch texture */}
          <path d="M108 210 q6 -4 12 0 q6 -4 12 0 q6 -4 12 0 q6 -4 12 0 q6 -4 12 0 q6 -4 12 0 q6 -4 12 0" fill="none" stroke="#F7C6D9" strokeWidth="2" />
          <path d="M100 226 q6 -4 12 0 q6 -4 12 0 q6 -4 12 0 q6 -4 12 0 q6 -4 12 0 q6 -4 12 0 q6 -4 12 0 q6 -4 12 0" fill="none" stroke="#F7C6D9" strokeWidth="2" />
        </g>
      );
    case "bouquet-tulip": {
      const tulip = (x: number, y: number, c: string, r = 0) => (
        <g transform={`rotate(${r} ${x} ${y + 60})`}>
          <path d={`M${x} ${y + 30} L${x} ${y + 110}`} stroke="#8FD3B9" strokeWidth="5" strokeLinecap="round" />
          <path d={`M${x - 18} ${y} Q${x - 22} ${y + 34} ${x} ${y + 36} Q${x + 22} ${y + 34} ${x + 18} ${y} L${x + 9} ${y + 12} L${x} ${y - 4} L${x - 9} ${y + 12}Z`} fill={c} {...sw} strokeWidth="2.5" />
        </g>
      );
      return (
        <g>
          {tulip(150, 60, "#F7C6D9")}
          {tulip(114, 80, "#DCCFF5", -14)}
          {tulip(186, 80, "#FAE6E7", 14)}
          {tulip(132, 96, "#FFD9C2", -6)}
          {tulip(170, 96, "#E98FB3", 6)}
          <path d="M92 150 L150 268 L208 150 Q150 172 92 150Z" fill="#fff" {...sw} />
          <path d="M108 170 l42 86 M192 170 l-42 86" stroke="#F7C6D9" strokeWidth="2" />
          <path d="M150 200 q-30 -22 -36 0 q6 18 36 0z M150 200 q30 -22 36 0 q-6 18 -36 0z" fill="#E98FB3" {...sw} strokeWidth="2.5" />
          <circle cx="150" cy="200" r="6" fill="#F7C6D9" {...sw} strokeWidth="2.5" />
        </g>
      );
    }
    case "bag-strawberry":
      return (
        <g>
          <path d="M96 130 Q150 20 204 130" fill="none" stroke="#E7D3AC" strokeWidth="7" strokeLinecap="round" />
          <path d="M96 130 Q150 20 204 130" fill="none" stroke={P} strokeWidth="2" strokeDasharray="2 6" />
          <path d="M80 140 Q76 118 110 116 L190 116 Q224 118 220 140 Q216 230 150 262 Q84 230 80 140Z" fill="#F49AB8" {...sw} />
          {[[110, 150], [150, 146], [190, 150], [126, 182], [174, 182], [150, 214], [112, 210], [188, 208], [150, 240]].map(([x, y], i) => (
            <ellipse key={i} cx={x} cy={y} rx="3.5" ry="5" fill="#FAE6E7" />
          ))}
          <path d="M100 118 l14 -20 l14 16 l12 -22 l12 22 l12 -16 l14 20 l12 -20 l10 22Z" fill="#8FD3B9" {...sw} strokeWidth="2.5" />
          <circle cx="150" cy="132" r="7" fill="#fff" stroke="#C9A66B" strokeWidth="2" />
        </g>
      );
    case "canvas-garden":
      return (
        <g>
          <rect x="70" y="50" width="160" height="200" rx="4" fill="#E7D3AC" {...sw} />
          <rect x="82" y="62" width="136" height="176" fill="#FDE7EF" />
          <rect x="82" y="62" width="136" height="90" fill="#FFD9C2" opacity=".7" />
          <circle cx="182" cy="104" r="18" fill="#FAE6E7" opacity=".9" />
          <path d="M82 170 Q120 140 150 166 Q182 140 218 168 L218 238 L82 238Z" fill="#CFEFE3" />
          {[[104, 190, "#F7C6D9"], [130, 206, "#E98FB3"], [160, 188, "#FAE6E7"], [188, 206, "#F7C6D9"], [116, 224, "#DCCFF5"], [176, 226, "#FFD9C2"], [204, 186, "#E98FB3"]].map(([x, y, c], i) => (
            <g key={i}>
              <circle cx={x as number} cy={y as number} r="11" fill={c as string} stroke={P} strokeWidth="1.8" />
              <path d={`M${(x as number) - 4} ${y} q4 -6 8 0 q-4 4 -8 0`} fill="none" stroke={P} strokeWidth="1.4" />
            </g>
          ))}
          <path d="M70 50 h160 v200 h-160z" fill="none" stroke="#C9A66B" strokeWidth="2" strokeDasharray="1 5" />
        </g>
      );
    case "mini-moon":
      return (
        <Easel>
          <rect x="98" y="78" width="104" height="104" fill="#B9A4E6" opacity=".55" />
          <circle cx="170" cy="106" r="16" fill="#FAE6E7" />
          <circle cx="178" cy="100" r="14" fill="#C8B6EC" />
          <path d="M112 182 L112 156 Q112 140 126 140 L150 140 L150 182Z" fill={P} opacity=".85" />
          <path d="M116 146 L114 132 L124 140Z M146 146 L148 132 L138 140Z" fill={P} opacity=".85" />
          <path d="M150 176 q14 0 14 -14" fill="none" stroke={P} strokeWidth="5" strokeLinecap="round" opacity=".85" />
          <circle cx="110" cy="96" r="2" fill="#fff" />
          <circle cx="140" cy="90" r="1.5" fill="#fff" />
          <circle cx="190" cy="140" r="5" fill="#F7C6D9" />
          <circle cx="182" cy="160" r="6" fill="#FFD9C2" />
        </Easel>
      );
    case "mini-cake":
      return (
        <Easel>
          <rect x="98" y="78" width="104" height="104" fill="#FDE7EF" />
          <path d="M112 162 L150 118 L190 162Z" fill="#FAE6E7" {...sw} strokeWidth="2.2" />
          <path d="M112 162 L190 162 L190 172 L112 172Z" fill="#FFD9C2" {...sw} strokeWidth="2.2" />
          <path d="M118 155 L184 155" stroke="#F49AB8" strokeWidth="5" />
          <path d="M142 118 q-6 -14 6 -18 q12 2 6 18z" fill="#F49AB8" {...sw} strokeWidth="2" />
          <path d="M146 101 l-4 -6 l8 2z" fill="#8FD3B9" />
        </Easel>
      );
    case "keychain-paw":
      return (
        <g>
          <circle cx="150" cy="70" r="24" fill="none" stroke="#C9A66B" strokeWidth="6" />
          <path d="M150 94 v34" stroke="#C9A66B" strokeWidth="5" strokeDasharray="6 4" />
          <circle cx="150" cy="134" r="8" fill="#fff" stroke="#C9A66B" strokeWidth="2" />
          <ellipse cx="150" cy="206" rx="40" ry="34" fill="#F7C6D9" {...sw} />
          {[[100, 166], [126, 142], [174, 142], [200, 166]].map(([x, y], i) => (
            <ellipse key={i} cx={x} cy={y} rx="16" ry="20" fill="#F7C6D9" {...sw} />
          ))}
          <ellipse cx="150" cy="212" rx="22" ry="17" fill="#E98FB3" opacity=".6" />
        </g>
      );
    case "bow-pearl":
      return (
        <g>
          <path d="M150 140 Q70 60 50 110 Q36 170 150 150Z" fill="#F7C6D9" {...sw} />
          <path d="M150 140 Q230 60 250 110 Q264 170 150 150Z" fill="#F7C6D9" {...sw} />
          <path d="M138 152 L104 240 L124 230 L132 254Z M162 152 L196 240 L176 230 L168 254Z" fill="#FDE7EF" {...sw} />
          <path d="M150 140 Q70 60 50 110 Q36 170 150 150 M150 140 Q230 60 250 110 Q264 170 150 150" fill="none" stroke="#fff" strokeWidth="9" strokeDasharray="0 14" strokeLinecap="round" />
          <ellipse cx="150" cy="146" rx="18" ry="16" fill="#E98FB3" {...sw} />
          <circle cx="150" cy="146" r="6" fill="#fff" stroke="#C9A66B" strokeWidth="1.5" />
        </g>
      );
    case "bow-gingham": {
      const id = "gg";
      return (
        <g>
          <defs>
            <pattern id={id} width="16" height="16" patternUnits="userSpaceOnUse">
              <rect width="16" height="16" fill="#fff" />
              <rect width="8" height="16" fill="#DCCFF5" opacity=".7" />
              <rect width="16" height="8" fill="#DCCFF5" opacity=".7" />
            </pattern>
          </defs>
          <ellipse cx="150" cy="182" rx="88" ry="62" fill={`url(#${id})`} {...sw} />
          <ellipse cx="150" cy="182" rx="40" ry="24" fill="#F1EAFD" {...sw} />
          <path d="M150 120 Q100 70 92 104 Q90 134 150 128Z M150 120 Q200 70 208 104 Q210 134 150 128Z" fill={`url(#${id})`} {...sw} />
          <circle cx="150" cy="124" r="10" fill="#B9A4E6" {...sw} strokeWidth="2.5" />
        </g>
      );
    }
    case "gift-box":
      return (
        <g>
          <rect x="76" y="140" width="148" height="112" rx="6" fill="#F7C6D9" {...sw} />
          <rect x="66" y="118" width="168" height="30" rx="6" fill="#FDE7EF" {...sw} />
          <rect x="140" y="118" width="20" height="134" fill="#DCCFF5" {...sw} strokeWidth="2.5" />
          <path d="M150 118 Q104 70 96 96 Q94 120 150 118Z M150 118 Q196 70 204 96 Q206 120 150 118Z" fill="#DCCFF5" {...sw} />
          <circle cx="150" cy="116" r="9" fill="#B9A4E6" {...sw} strokeWidth="2.5" />
          <path d="M92 210 h30 M178 210 h30" stroke="#fff" strokeWidth="8" strokeDasharray="0 12" strokeLinecap="round" />
          <path d="M174 176 q8 -10 16 0 q8 -10 16 0 q0 12 -16 22 q-16 -10 -16 -22z" fill="#fff" opacity=".85" />
        </g>
      );
    case "gift-basket":
      return (
        <g>
          {[[112, 112, "#F7C6D9"], [150, 96, "#E98FB3"], [188, 112, "#FFD9C2"], [132, 128, "#DCCFF5"], [170, 128, "#FAE6E7"]].map(([x, y, c], i) => (
            <g key={i}>
              <circle cx={x as number} cy={y as number} r="20" fill={c as string} stroke={P} strokeWidth="2.5" />
              <path d={`M${(x as number) - 8} ${y} q8 -12 16 0 q-8 8 -16 0`} fill="none" stroke={P} strokeWidth="2" />
            </g>
          ))}
          <path d="M94 140 Q84 118 108 132 M206 140 Q216 118 192 132" fill="#8FD3B9" {...sw} strokeWidth="2.5" />
          <path d="M70 146 h160 l-14 108 h-132z" fill="#FAE6E7" {...sw} />
          <path d="M70 146 h160" stroke="#C9A66B" strokeWidth="4" />
          <path d="M80 170 h140 M78 196 h144 M84 222 h132" stroke="#F7C6D9" strokeWidth="3" strokeDasharray="10 6" />
          <path d="M150 168 q-24 -16 -28 2 q4 14 28 -2z M150 168 q24 -16 28 2 q-4 14 -28 -2z" fill="#E98FB3" {...sw} strokeWidth="2.2" />
        </g>
      );
    case "gift-mini":
      return (
        <g>
          <path d="M120 110 Q120 70 150 70 Q180 70 180 110" fill="none" {...sw} strokeWidth="5" stroke="#C9A66B" />
          <path d="M88 110 h124 l-10 148 h-104z" fill="#CFEFE3" {...sw} />
          <path d="M150 210 s-34 -20 -34 -42 a17 17 0 0 1 34 -6 a17 17 0 0 1 34 6 c0 22 -34 42 -34 42z" fill="#F7C6D9" {...sw} />
          <path d="M96 128 h108" stroke="#fff" strokeWidth="8" strokeDasharray="0 13" strokeLinecap="round" />
        </g>
      );
    default:
      return (
        <g>
          <path d="M100 128 L96 70 L132 96 Q150 90 168 96 L204 70 L200 128 Q212 200 150 206 Q88 200 100 128Z" fill="#fff" {...sw} />
          <path d="M124 140 q6 -7 12 0 M164 140 q6 -7 12 0" fill="none" {...sw} />
          <path d="M145 158 h10 l-5 5z" fill="#E98FB3" />
        </g>
      );
  }
}

/** `bare` drops the painted background so a CSS background (e.g. polka) shows through. */
export function PlaceholderArt({ art, category, className = "", label, bare = false }: { art: string | null; category: string; className?: string; label?: string; bare?: boolean }) {
  const id = useId().replace(/:/g, "");
  const [a, b] = BG[category] ?? BG.crochet;
  return (
    <svg viewBox="0 0 300 300" className={className} role="img" aria-label={label ?? "Illustration"} preserveAspectRatio="xMidYMid slice">
      <defs>
        <radialGradient id={`g${id}`} cx="50%" cy="35%" r="75%">
          <stop offset="0" stopColor={a} />
          <stop offset="1" stopColor={b} />
        </radialGradient>
        <pattern id={`d${id}`} width="24" height="24" patternUnits="userSpaceOnUse">
          <circle cx="12" cy="12" r="1.8" fill="#fff" opacity=".7" />
        </pattern>
      </defs>
      {!bare && <rect width="300" height="300" fill={`url(#g${id})`} />}
      {!bare && <rect width="300" height="300" fill={`url(#d${id})`} />}
      <ellipse cx="150" cy="276" rx="96" ry="10" fill={P} opacity=".07" />
      <Motif art={art ?? ""} />
    </svg>
  );
}
