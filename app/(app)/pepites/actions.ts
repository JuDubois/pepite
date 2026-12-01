"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { FORMAT_NAMES } from "@/lib/period";
import { requireUser } from "@/lib/supabase/require-user";

export type CreatePepiteState = { error: string | null };

const MAX_LENGTH = 1000;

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

  if (typeof format !== "string" || !FORMAT_NAMES.has(format)) {
    return { error: "Ce format de pépite est inconnu. Recharge la page et réessaie." };
  }

  const { supabase } = await requireUser();
  const { error } = await supabase.from("pepites").insert({ content: content.trim(), format });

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
