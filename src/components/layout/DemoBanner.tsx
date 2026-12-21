import { isDemo } from "@/lib/supabase";

export function DemoBanner() {
  if (!isDemo) return null;
  return (
    <div className="relative z-40 bg-lavender px-4 py-1.5 text-center text-xs font-semibold text-plum">
      Demo mode · orders are saved only in this browser. Add your Supabase keys to go live.
    </div>
  );
}
