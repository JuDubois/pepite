"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { HARD_DAY_FORMATS } from "@/lib/checkin";
import { CHILD_FORMATS } from "@/lib/children";
import { FORMAT_NAMES } from "@/lib/period";
import { requireUser } from "@/lib/supabase/require-user";

export type CreatePepiteState = { error: string | null };

const MAX_LENGTH = 1000;
const CHILD_FORMAT_NAMES = new Set(CHILD_FORMATS.map((format) => format.name));
const MY_FORMAT_NAMES = new Set([...FORMAT_NAMES, ...HARD_DAY_FORMATS.map((format) => format.name)]);

export async function createPepite(
  _previous: CreatePepiteState,
  formData: FormData,
): Promise<CreatePepiteState> {
  const content = formData.get("content");
  const format = formData.get("format");

  if (typeof content !== "string" || !content.trim()) {
    return { error: "Écris au moins un mot pour créer ta pépite." };
  }

  if (content.trim().length > MAX_LENGTH) {
    return { error: `Ta pépite peut contenir jusqu’à ${MAX_LENGTH} caractères.` };
  }

  const childId = formData.get("child_id");
  const forChild = typeof childId === "string" && childId !== "";
  const knownFormat = forChild ? CHILD_FORMAT_NAMES : MY_FORMAT_NAMES;

  if (typeof format !== "string" || !knownFormat.has(format)) {
    return { error: "Ce format de pépite est inconnu. Recharge la page et réessaie." };
  }

  const { supabase } = await requireUser();
  // La clé étrangère (child_id, user_id) refuse un enfant d’un autre compte.
  const { error } = await supabase
    .from("pepites")
    .insert({ content: content.trim(), format, child_id: forChild ? childId : null });

  if (error) {
    return { error: "Ta pépite n’a pas pu être enregistrée. Réessaie dans un instant." };
  }

  redirect("/pepites?ajoutee=1");
}

export async function deletePepite(formData: FormData) {
  const id = formData.get("id");

  if (typeof id !== "string" || !id) return;

  const { supabase } = await requireUser();
  // Les règles RLS limitent la suppression aux pépites du compte connecté.
  const { error } = await supabase.from("pepites").delete().eq("id", id);

  if (error) redirect("/pepites?erreur=suppression");

  refresh();
}
