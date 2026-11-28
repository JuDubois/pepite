"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getAuthCallbackUrl } from "@/lib/supabase/site-url";

export async function signup(formData: FormData) {
  const email = formData.get("email");
  const password = formData.get("password");

  // La validation HTML aide l’utilisateur ; le serveur vérifie aussi les champs.
  if (
    typeof email !== "string" ||
    email.trim().length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
  ) {
    redirect("/inscription?erreur=email");
  }

  if (typeof password !== "string" || password.length < 8) {
    redirect("/inscription?erreur=mot-de-passe");
  }

  let result;

  try {
    const supabase = await createClient();

    result = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: { emailRedirectTo: getAuthCallbackUrl() },
    });
  } catch {
    redirect("/inscription?erreur=service");
  }

  const { data, error } = result;

  // Les redirections restent hors du try : Next les réalise avec une exception.
  if (error) {
    if (error.status === 429) {
      redirect("/inscription?erreur=limite");
    }

    if (error.code === "weak_password") {
      redirect("/inscription?erreur=mot-de-passe");
    }

    if (error.code === "email_address_not_authorized") {
      redirect("/inscription?erreur=envoi-email");
    }

    redirect("/inscription?erreur=1");
  }

  // Certains projets ouvrent immédiatement une session si la confirmation est désactivée.
  if (data.session) {
    redirect("/?inscription=1");
  }

  redirect("/inscription?confirmation=1");
}
