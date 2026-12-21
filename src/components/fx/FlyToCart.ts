/** Animate a little pink bubble (with a copy of the product image) from `from` to the visible cart icon. */
export function flyToCart(from: HTMLElement) {
  if (typeof window === "undefined") return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const targets = Array.from(document.querySelectorAll<HTMLElement>("[data-cart-target]"));
  const target = targets.find((t) => t.getClientRects().length > 0 && getComputedStyle(t).visibility !== "hidden");
  if (!target) return;

  const a = from.getBoundingClientRect();
  const b = target.getBoundingClientRect();
  const size = 56;
  const dot = document.createElement("div");
  const img = from.querySelector("img, svg");
  dot.setAttribute("aria-hidden", "true");
  Object.assign(dot.style, {
    position: "fixed",
    left: `${a.left + a.width / 2 - size / 2}px`,
    top: `${a.top + a.height / 2 - size / 2}px`,
    width: `${size}px`,
    height: `${size}px`,
    borderRadius: "9999px",
    overflow: "hidden",
    zIndex: "200",
    pointerEvents: "none",
    background: "#F7C6D9",
    boxShadow: "0 0 0 3px #fff, 0 10px 24px -6px rgb(74 35 64 / .45)",
  } as CSSStyleDeclaration);
  if (img) {
    const clone = img.cloneNode(true) as HTMLElement;
    Object.assign(clone.style, { width: "100%", height: "100%", objectFit: "cover", display: "block" });
    clone.removeAttribute("id");
    dot.appendChild(clone);
  }
  document.body.appendChild(dot);

  const dx = b.left + b.width / 2 - (a.left + a.width / 2);
  const dy = b.top + b.height / 2 - (a.top + a.height / 2);
  const anim = dot.animate(
    [
      { transform: "translate(0,0) scale(1)", opacity: 1 },
      { transform: `translate(${dx * 0.35}px, ${dy * 0.35 - 80}px) scale(0.9)`, opacity: 1, offset: 0.4 },
      { transform: `translate(${dx}px, ${dy}px) scale(0.25)`, opacity: 0.6 },
    ],
    { duration: 650, easing: "cubic-bezier(.5,-0.1,.6,1)" },
  );
  anim.onfinish = () => dot.remove();
  anim.oncancel = () => dot.remove();
}
