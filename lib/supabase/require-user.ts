import { redirect } from "next/navigation";
import { createClient } from "./server";

// Client Supabase et compte connecté, ou redirection vers la connexion.
// Les règles RLS restent la vraie protection des données.
export async function requireUser() {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();
  const userId = !error ? data?.claims.sub : undefined;

  if (!userId) redirect("/connexion");

  const email = typeof data?.claims.email === "string" ? data.claims.email : null;

  return { supabase, userId, email };
}
