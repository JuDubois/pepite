"use client";

import { isDuration, isRhythmId } from "./breathing";
import { HARD_DAY_FORMATS, type CheckinChange } from "./checkin";
import { CHILD_COLORS, CHILD_FORMATS, WORLD_IDS, isWorldId, type WorldId } from "./children";
import { FORMAT_NAMES } from "./period";
import { getSupabase } from "./supabase/client";
import { loadCheckins } from "./supabase/checkins";
import { loadChildren } from "./supabase/children";
import { isValidBirthday } from "./zodiac";

// Toutes les lectures et écritures passent par le navigateur. Les règles RLS
// de Supabase limitent chaque compte à ses propres lignes.

const DAY_MS = 24 * 60 * 60 * 1000;
const PEPITE_COLUMNS = "id, content, format, created_at, child_id";

function daysAgo(days: number) {
  return new Date(Date.now() - days * DAY_MS).toISOString();
}

export type Result = { ok: true } | { ok: false; error: string };

const RETRY = "Réessaie dans un instant.";

// ---------- Lectures ----------

export async function loadHome() {
  const supabase = getSupabase();
  const [recent, pepiteDays, breathDays, family, checkins] = await Promise.all([
    supabase.from("pepites").select(PEPITE_COLUMNS).gte("created_at", daysAgo(2)).order("created_at", { ascending: false }).limit(50),
    supabase.from("pepites").select("created_at").gte("created_at", daysAgo(120)).order("created_at", { ascending: false }).limit(1000),
    supabase.from("breathing_sessions").select("created_at").gte("created_at", daysAgo(120)).order("created_at", { ascending: false }).limit(1000),
    loadChildren(supabase),
    loadCheckins(supabase),
  ]);

  return {
    loadFailed: Boolean(recent.error || pepiteDays.error || breathDays.error || family.error || checkins.error),
    recentPepites: recent.data ?? [],
    pepiteTimes: (pepiteDays.data ?? []).map((row) => row.created_at as string),
    breathTimes: (breathDays.data ?? []).map((row) => row.created_at as string),
    kids: family.children,
    kidCounts: family.counts,
    checkins: checkins.checkins,
  };
}

export async function loadPepites(limit: number) {
  const supabase = getSupabase();
  const [pepites, family] = await Promise.all([
    supabase.from("pepites").select(PEPITE_COLUMNS).order("created_at", { ascending: false }).limit(limit),
    loadChildren(supabase),
  ]);
  return { pepites: pepites.data ?? [], kids: family.children, loadFailed: Boolean(pepites.error || family.error) };
}

export async function loadJournal() {
  const supabase = getSupabase();
  const [family, checkins] = await Promise.all([loadChildren(supabase), loadCheckins(supabase)]);
  return {
    kids: family.children,
    hardDays: checkins.checkins.filter((checkin) => checkin.hardDay).map((checkin) => checkin.day),
  };
}

export async function loadFamily() {
  return loadChildren(getSupabase());
}

// ---------- Pépites ----------

const MAX_LENGTH = 1000;
const CHILD_FORMAT_NAMES = new Set(CHILD_FORMATS.map((format) => format.name));
const MY_FORMAT_NAMES = new Set([...FORMAT_NAMES, ...HARD_DAY_FORMATS.map((format) => format.name)]);

export async function createPepite(input: { content: string; format: string; childId: string | null }): Promise<Result> {
  const content = input.content.trim();
  if (!content) return { ok: false, error: "Écris au moins un mot pour créer ta pépite." };
  if (content.length > MAX_LENGTH) return { ok: false, error: `Ta pépite peut contenir jusqu’à ${MAX_LENGTH} caractères.` };

  const known = input.childId ? CHILD_FORMAT_NAMES : MY_FORMAT_NAMES;
  if (!known.has(input.format)) return { ok: false, error: "Ce format de pépite est inconnu. Recharge la page et réessaie." };

  // La clé étrangère (child_id, user_id) refuse un enfant d’un autre compte.
  const { error } = await getSupabase()
    .from("pepites")
    .insert({ content, format: input.format, child_id: input.childId });
  return error ? { ok: false, error: `Ta pépite n’a pas pu être enregistrée. ${RETRY}` } : { ok: true };
}

export async function deletePepite(id: string): Promise<Result> {
  const { error } = await getSupabase().from("pepites").delete().eq("id", id);
  return error ? { ok: false, error: `La pépite n’a pas pu être supprimée. ${RETRY}` } : { ok: true };
}

// ---------- Respiration ----------

export async function recordBreathing(duration: number, rhythm: string): Promise<Result> {
  if (!isDuration(duration) || !isRhythmId(rhythm)) return { ok: false, error: "Séance invalide." };
  const { error } = await getSupabase().from("breathing_sessions").insert({ duration_minutes: duration, rhythm });
  return error ? { ok: false, error: "La séance n’a pas pu être enregistrée." } : { ok: true };
}

// ---------- Check-in ----------

export async function saveCheckin(day: string, change: CheckinChange): Promise<Result> {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return { ok: false, error: "Date invalide." };
  const supabase = getSupabase();
  const { data } = await supabase.auth.getSession();
  const userId = data.session?.user.id;
  if (!userId) return { ok: false, error: "Ta session a expiré. Reconnecte-toi." };

  const { error } = await supabase
    .from("daily_checkins")
    .upsert(
      { user_id: userId, day, [change.field]: change.value, updated_at: new Date().toISOString() },
      { onConflict: "user_id,day" },
    );
  return error ? { ok: false, error: `Ta réponse n’a pas pu être enregistrée. ${RETRY}` } : { ok: true };
}

// ---------- Famille ----------

function birthdayOf(day: string, month: string) {
  if (!day && !month) return { ok: true as const, birth_day: null, birth_month: null };
  const dayNumber = Number(day);
  const monthNumber = Number(month);
  if (!isValidBirthday(monthNumber, dayNumber)) return { ok: false as const };
  return { ok: true as const, birth_day: dayNumber, birth_month: monthNumber };
}

const BAD_BIRTHDAY = "Cette date d’anniversaire n’existe pas. Choisis un jour et un mois, ou laisse les deux vides.";

export async function addChild(input: { name: string; world: string; day: string; month: string; count: number }): Promise<Result> {
  const name = input.name.trim();
  if (!name || name.length > 20) return { ok: false, error: "Indique un prénom ou un surnom de 20 caractères au plus." };
  if (!isWorldId(input.world)) return { ok: false, error: "Choisis un monde pour ton enfant." };
  const birthday = birthdayOf(input.day, input.month);
  if (!birthday.ok) return { ok: false, error: BAD_BIRTHDAY };

  const { error } = await getSupabase().from("children").insert({
    name,
    world: input.world,
    color: CHILD_COLORS[input.count % CHILD_COLORS.length],
    birth_day: birthday.birth_day,
    birth_month: birthday.birth_month,
  });
  return error ? { ok: false, error: `L’enfant n’a pas pu être ajouté. ${RETRY}` } : { ok: true };
}

export async function changeWorld(id: string, current: WorldId): Promise<Result> {
  const next = WORLD_IDS[(WORLD_IDS.indexOf(current) + 1) % WORLD_IDS.length];
  const { error } = await getSupabase().from("children").update({ world: next }).eq("id", id);
  return error ? { ok: false, error: `Le monde n’a pas pu être changé. ${RETRY}` } : { ok: true };
}

export async function setBirthday(id: string, day: string, month: string): Promise<Result> {
  const birthday = birthdayOf(day, month);
  if (!birthday.ok) return { ok: false, error: BAD_BIRTHDAY };
  const { error } = await getSupabase()
    .from("children")
    .update({ birth_day: birthday.birth_day, birth_month: birthday.birth_month })
    .eq("id", id);
  return error ? { ok: false, error: `L’anniversaire n’a pas pu être enregistré. ${RETRY}` } : { ok: true };
}

export async function removeChild(id: string): Promise<Result> {
  // Ses pépites sont supprimées avec lui (clé étrangère en cascade).
  const { error } = await getSupabase().from("children").delete().eq("id", id);
  return error ? { ok: false, error: `L’enfant n’a pas pu être retiré. ${RETRY}` } : { ok: true };
}
