import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";

let client: SupabaseClient | null = null;

// Client Supabase du navigateur (l’app est un site statique, sans serveur).
// La clé publique suffit : les règles RLS limitent chaque compte à ses données.
export function getSupabase(): SupabaseClient {
  if (client) return client;

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!supabaseUrl || !supabaseKey) {
    throw new Error("La configuration Supabase est manquante.");
  }

  client = createBrowserClient(supabaseUrl, supabaseKey);
  return client;
}
