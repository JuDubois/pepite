"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function login(formData: FormData) {
  const email = formData.get("email");
  const password = formData.get("password");

  if (
    typeof email !== "string" ||
    typeof password !== "string" ||
    !email.trim() ||
    password.length === 0
  ) {
    redirect("/connexion?erreur=1");
  }

  let result;

  try {
    const supabase = await createClient();
    result = await supabase.auth.signInWithPassword({ email: email.trim(), password });
  } catch {
    redirect("/connexion?erreur=service");
  }

  if (result.error) {
    if (result.error.code === "email_not_confirmed") {
      redirect("/connexion?erreur=email-non-confirme");
    }

    if (result.error.status === 429) {
      redirect("/connexion?erreur=limite");
    }

    redirect("/connexion?erreur=1");
  }

  redirect("/");
}

export async function logout() {
  let result;

  try {
    const supabase = await createClient();
    // Déconnecter ce navigateur suffit ; les autres appareils gardent leur session.
    result = await supabase.auth.signOut({ scope: "local" });
  } catch {
    redirect("/connexion?erreur=service");
  }

  if (result.error) {
    redirect("/connexion?erreur=deconnexion");
  }

  redirect("/connexion?deconnexion=1");
}
