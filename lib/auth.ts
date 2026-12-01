"use client";

import { BASE_PATH } from "./base-path";
import { getSupabase } from "./supabase/client";

// Codes d’erreur affichés dans l’adresse : jamais le message brut de Supabase.
export const LOGIN_ERRORS: Record<string, string> = {
  "1": "La connexion a échoué. Vérifie ton e-mail et ton mot de passe.",
  confirmation:
    "Ce lien n’a pas permis d’ouvrir ta session : il peut avoir expiré, avoir déjà été utilisé ou avoir été ouvert dans un autre navigateur. Si ton adresse est confirmée, connecte-toi ci-dessous. Sinon, recommence l’inscription.",
  "email-non-confirme": "Confirme ton adresse avec le lien reçu par e-mail avant de te connecter.",
  limite: "Trop de tentatives de connexion. Patiente avant de réessayer.",
  service: "Le service de connexion est indisponible pour le moment. Réessaie un peu plus tard.",
  deconnexion: "La déconnexion n’a pas abouti. Réessaie depuis ton profil.",
};

export const SIGNUP_ERRORS: Record<string, string> = {
  "1": "Impossible de finaliser l’inscription. Réessaie ou connecte-toi si tu as déjà un compte.",
  email: "Saisis une adresse e-mail valide.",
  "mot-de-passe": "Choisis un mot de passe d’au moins 8 caractères, suffisamment difficile à deviner.",
  limite: "Trop de demandes ont été envoyées. Patiente avant de réessayer.",
  "envoi-email": "L’envoi de l’e-mail n’est pas autorisé pour cette adresse. Contacte la personne qui gère Pépite.",
  service: "Le service d’inscription est indisponible pour le moment. Réessaie un peu plus tard.",
};

export function errorMessage(messages: Record<string, string>, code: string | null) {
  if (!code) return null;
  return Object.hasOwn(messages, code) ? messages[code] : messages["1"];
}

export async function signIn(email: string, password: string): Promise<{ error: string | null }> {
  if (!email.trim() || !password) return { error: "1" };
  try {
    const { error } = await getSupabase().auth.signInWithPassword({ email: email.trim(), password });
    if (!error) return { error: null };
    if (error.code === "email_not_confirmed") return { error: "email-non-confirme" };
    if (error.status === 429) return { error: "limite" };
    return { error: "1" };
  } catch {
    return { error: "service" };
  }
}

export async function signUp(email: string, password: string): Promise<{ error: string | null; session: boolean }> {
  const address = email.trim();
  if (address.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)) return { error: "email", session: false };
  if (password.length < 8) return { error: "mot-de-passe", session: false };

  try {
    const { data, error } = await getSupabase().auth.signUp({
      email: address,
      password,
      // Le lien de confirmation ramène sur ce site, quel que soit son domaine.
      options: { emailRedirectTo: new URL(`${BASE_PATH}/auth/callback/`, window.location.origin).toString() },
    });
    if (error) {
      if (error.status === 429) return { error: "limite", session: false };
      if (error.code === "weak_password") return { error: "mot-de-passe", session: false };
      if (error.code === "email_address_not_authorized") return { error: "envoi-email", session: false };
      return { error: "1", session: false };
    }
    // Certains projets ouvrent immédiatement une session si la confirmation est désactivée.
    return { error: null, session: Boolean(data.session) };
  } catch {
    return { error: "service", session: false };
  }
}

export async function signOut(): Promise<boolean> {
  try {
    // Déconnecter ce navigateur suffit ; les autres appareils gardent leur session.
    const { error } = await getSupabase().auth.signOut({ scope: "local" });
    return !error;
  } catch {
    return false;
  }
}

// Échange le code à usage unique du lien de confirmation contre une session.
export async function exchangeCode(code: string): Promise<boolean> {
  try {
    const { data, error } = await getSupabase().auth.exchangeCodeForSession(code);
    return !error && Boolean(data.session);
  } catch {
    return false;
  }
}
