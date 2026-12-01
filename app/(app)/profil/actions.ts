"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { CHILD_COLORS, WORLD_IDS, isWorldId } from "@/lib/children";
import { requireUser } from "@/lib/supabase/require-user";

export async function addChild(formData: FormData) {
  const name = formData.get("name");
  const world = formData.get("world");

  if (typeof name !== "string" || !name.trim() || name.trim().length > 20) {
    redirect("/profil?erreur=prenom");
  }
  if (!isWorldId(world)) redirect("/profil?erreur=monde");

  const { supabase } = await requireUser();
  const { count } = await supabase.from("children").select("id", { count: "exact", head: true });
  const color = CHILD_COLORS[(count ?? 0) % CHILD_COLORS.length];

  const { error } = await supabase.from("children").insert({ name: name.trim(), world, color });
  if (error) redirect("/profil?erreur=ajout");

  redirect("/profil?ajout=1");
}

export async function changeWorld(formData: FormData) {
  const id = formData.get("id");
  const current = formData.get("world");
  if (typeof id !== "string" || !id || !isWorldId(current)) return;

  const next = WORLD_IDS[(WORLD_IDS.indexOf(current) + 1) % WORLD_IDS.length];
  const { supabase } = await requireUser();
  // Les règles RLS limitent la modification aux enfants du compte connecté.
  const { error } = await supabase.from("children").update({ world: next }).eq("id", id);
  if (error) redirect("/profil?erreur=modification");

  refresh();
}

export async function removeChild(formData: FormData) {
  const id = formData.get("id");
  if (typeof id !== "string" || !id) return;

  const { supabase } = await requireUser();
  // Ses pépites sont supprimées avec lui (clé étrangère en cascade).
  const { error } = await supabase.from("children").delete().eq("id", id);
  if (error) redirect("/profil?erreur=suppression");

  refresh();
}
