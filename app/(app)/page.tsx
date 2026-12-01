import HomeView from "@/components/HomeView";
import { loadCheckins } from "@/lib/supabase/checkins";
import { loadChildren } from "@/lib/supabase/children";
import { requireUser } from "@/lib/supabase/require-user";

const DAY_MS = 24 * 60 * 60 * 1000;

function daysAgo(days: number) {
  return new Date(Date.now() - days * DAY_MS).toISOString();
}

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ inscription?: string | string[] }>;
}) {
  const { inscription } = await searchParams;
  const { supabase } = await requireUser();

  // Les 48 dernières heures couvrent « aujourd’hui » quel que soit le fuseau.
  const recentSince = daysAgo(2);
  // 120 jours d’activité suffisent pour calculer la série en cours.
  const activitySince = daysAgo(120);

  const [recent, pepiteDays, breathDays, family, checkins] = await Promise.all([
    supabase
      .from("pepites")
      .select("id, content, format, created_at, child_id")
      .gte("created_at", recentSince)
      .order("created_at", { ascending: false })
      .limit(50),
    supabase
      .from("pepites")
      .select("created_at")
      .gte("created_at", activitySince)
      .order("created_at", { ascending: false })
      .limit(1000),
    supabase
      .from("breathing_sessions")
      .select("created_at")
      .gte("created_at", activitySince)
      .order("created_at", { ascending: false })
      .limit(1000),
    loadChildren(supabase),
    loadCheckins(supabase),
  ]);

  const loadFailed = Boolean(recent.error || pepiteDays.error || breathDays.error || family.error || checkins.error);

  return (
    <HomeView
      welcome={inscription === "1"}
      loadFailed={loadFailed}
      recentPepites={recent.data ?? []}
      pepiteTimes={(pepiteDays.data ?? []).map((row) => row.created_at)}
      breathTimes={(breathDays.data ?? []).map((row) => row.created_at)}
      kids={family.children}
      kidCounts={family.counts}
      checkins={checkins.checkins}
    />
  );
}
