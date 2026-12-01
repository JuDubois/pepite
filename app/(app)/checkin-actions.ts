"use server";

import { refresh } from "next/cache";
import { requireUser } from "@/lib/supabase/require-user";

export type CheckinChange =
  | { field: "sleep"; value: 1 | 2 | 3 }
  | { field: "mood_morning" | "mood_evening"; value: 1 | 2 | 3 | 4 | 5 }
  | { field: "hard_day"; value: boolean };

// Le jour vient de l’appareil (fuseau de la personne) : on accepte une date
// à au plus 2 jours de la date du serveur, pour couvrir tous les fuseaux.
function isPlausibleDay(day: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return false;
  const time = Date.parse(`${day}T12:00:00Z`);
  return !Number.isNaN(time) && Math.abs(time - Date.now()) < 2 * 864e5;
}

function isValidChange(change: CheckinChange) {
  switch (change.field) {
    case "sleep":
      return [1, 2, 3].includes(change.value);
    case "mood_morning":
    case "mood_evening":
      return [1, 2, 3, 4, 5].includes(change.value);
    case "hard_day":
      return typeof change.value === "boolean";
    default:
      return false;
  }
}

export async function saveCheckin(day: string, change: CheckinChange): Promise<{ ok: boolean }> {
  if (typeof day !== "string" || !isPlausibleDay(day) || !change || !isValidChange(change)) {
    return { ok: false };
  }

  const { supabase, userId } = await requireUser();
  // Insère la ligne du jour ou met à jour ce seul champ (RLS : uniquement la sienne).
  const { error } = await supabase
    .from("daily_checkins")
    .upsert(
      { user_id: userId, day, [change.field]: change.value, updated_at: new Date().toISOString() },
      { onConflict: "user_id,day" },
    );

  if (error) return { ok: false };
  refresh();
  return { ok: true };
}
