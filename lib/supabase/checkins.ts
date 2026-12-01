import type { SupabaseClient } from "@supabase/supabase-js";
import type { Checkin } from "@/lib/checkin";

// Check-ins des 120 derniers jours : « aujourd’hui » est choisi sur
// l’appareil, et toutes les humeurs servent au pourcentage de paix.
export async function loadCheckins(supabase: SupabaseClient) {
  const since = new Date(Date.now() - 120 * 864e5).toISOString().slice(0, 10);
  const { data, error } = await supabase
    .from("daily_checkins")
    .select("day, sleep, mood_morning, mood_evening, hard_day")
    .gte("day", since)
    .order("day", { ascending: false })
    .limit(200);

  const checkins: Checkin[] = (data ?? []).map((row) => ({
    day: row.day,
    sleep: row.sleep,
    moodMorning: row.mood_morning,
    moodEvening: row.mood_evening,
    hardDay: row.hard_day,
  }));

  return { checkins, error: Boolean(error) };
}
