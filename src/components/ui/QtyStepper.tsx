"use client";

export function QtyStepper({ value, onChange, min = 1, max = 20, label = "Quantity", size = "md" }: {
  value: number; onChange: (n: number) => void; min?: number; max?: number; label?: string; size?: "sm" | "md";
}) {
  const h = size === "sm" ? "h-11 w-10" : "h-11 w-11";
  return (
    <div role="group" aria-label={label} className="inline-flex items-center rounded-full bg-white ring-1 ring-pink">
      <button type="button" className={`${h} rounded-full text-lg font-bold disabled:opacity-35`} onClick={() => onChange(Math.max(min, value - 1))} disabled={value <= min} aria-label="Decrease quantity">−</button>
      <span className="min-w-7 text-center font-bold tabular-nums" aria-live="polite">{value}</span>
      <button type="button" className={`${h} rounded-full text-lg font-bold disabled:opacity-35`} onClick={() => onChange(Math.min(max, value + 1))} disabled={value >= max} aria-label="Increase quantity">+</button>
    </div>
  );
}
