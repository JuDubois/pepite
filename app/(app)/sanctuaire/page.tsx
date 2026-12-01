import SanctuaryView from "@/components/SanctuaryView";
import { loadChildren } from "@/lib/supabase/children";
import { requireUser } from "@/lib/supabase/require-user";

export default async function Sanctuaire() {
  const { supabase } = await requireUser();

  const [{ data, error }, family] = await Promise.all([
    supabase
      .from("pepites")
      .select("id, content, format, created_at, child_id")
      .order("created_at", { ascending: false })
      .limit(1000),
    loadChildren(supabase),
  ]);

  return <SanctuaryView pepites={data ?? []} kids={family.children} loadFailed={Boolean(error || family.error)} />;
}
