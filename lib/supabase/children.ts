import type { SupabaseClient } from "@supabase/supabase-js";
import { isWorldId, type Child } from "@/lib/children";

// Enfants du compte connecté (RLS) et nombre de pépites dédiées à chacun.
export async function loadChildren(supabase: SupabaseClient) {
  const [children, dedicated] = await Promise.all([
    supabase.from("children").select("id, name, world, color, birth_month, birth_day").order("created_at"),
    supabase.from("pepites").select("child_id").not("child_id", "is", null).limit(5000),
  ]);

  const list: Child[] = (children.data ?? []).map((row) => ({
    id: row.id,
    name: row.name,
    world: isWorldId(row.world) ? row.world : "foret",
    color: row.color,
    birthMonth: row.birth_month,
    birthDay: row.birth_day,
  }));

  const counts: Record<string, number> = {};
  for (const row of dedicated.data ?? []) {
    if (row.child_id) counts[row.child_id] = (counts[row.child_id] ?? 0) + 1;
  }

  return { children: list, counts, error: Boolean(children.error || dedicated.error) };
}
