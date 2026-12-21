import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const isDemo = !url || !key;

let client: SupabaseClient | null = null;

export function sb(): SupabaseClient {
  if (isDemo) throw new Error("Supabase is not configured (demo mode)");
  if (!client) {
    client = createClient(url!, key!, {
      auth: { persistSession: typeof window !== "undefined", autoRefreshToken: true, detectSessionInUrl: true, flowType: "pkce", storageKey: "nsp-auth" },
    });
  }
  return client;
}
