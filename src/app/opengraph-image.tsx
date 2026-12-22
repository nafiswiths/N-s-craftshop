import { ImageResponse } from "next/og";

export const alt = "nspace_ · handmade crochet, paintings and gifts";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OG() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "linear-gradient(135deg,#FDE7EF,#F7C6D9 55%,#DCCFF5)", fontFamily: "serif" }}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", padding: "60px 90px", borderRadius: 300, background: "#FAE6E7", border: "4px solid #C9A66B", boxShadow: "0 0 0 14px #fff" }}>
          <svg width="150" height="150" viewBox="0 0 64 64">
            <path d="M12 28 L10 8 L26 18 Q32 16 38 18 L54 8 L52 28 Q56 36 52 44 Q44 56 32 56 Q20 56 12 44 Q8 36 12 28Z" fill="#fff" stroke="#4A2340" strokeWidth="2.6" />
            <path d="M14 14 L22 19 L15 24Z M50 14 L42 19 L49 24Z" fill="#F7C6D9" />
            <path d="M21 34 q3 -4 6 0 M37 34 q3 -4 6 0" stroke="#4A2340" strokeWidth="2.4" fill="none" />
            <ellipse cx="18" cy="41" rx="4" ry="2.6" fill="#F7C6D9" />
            <ellipse cx="46" cy="41" rx="4" ry="2.6" fill="#F7C6D9" />
          </svg>
          <div style={{ fontSize: 110, fontStyle: "italic", color: "#4A2340", marginTop: 10 }}>nspace_</div>
          <div style={{ fontSize: 36, color: "#7A4F6C" }}>handmade crochet · paintings · gifts</div>
        </div>
      </div>
    ),
    size,
  );
}
