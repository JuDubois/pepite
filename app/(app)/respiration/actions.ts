"use server";

import { isDuration, isRhythmId } from "@/lib/breathing";
import { requireUser } from "@/lib/supabase/require-user";

export async function recordBreathing(duration: number, rhythm: string): Promise<{ ok: boolean }> {
  if (!isDuration(duration) || !isRhythmId(rhythm)) return { ok: false };

  const { supabase } = await requireUser();
  const { error } = await supabase
    .from("breathing_sessions")
    .insert({ duration_minutes: duration, rhythm });

  return { ok: !error };
}
